/**
 * PackageImportPage - 管理端「点位包导入」页面
 *
 * 职责：
 * - 拖入 / 选择其他网站导出的点位包 ZIP，自动识别来源（内置适配器），识别失败时可人工映射或让 AI 给建议。
 * - 解析 → 预览 → 导入（上传图片、写库、失败回滚）；只有整包成功导入后才写「解析信息库」。
 * - 解析模式（规则 / AI / 混合）与 AI 接口配置保存在本浏览器 localStorage，不会上传到本站数据库。
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { adminSupabase } from '../../../supabaseClient';
import { getSystemSettings } from '../../../lib/systemSettings';
import { fetchLineupsApi } from '../../../services/lineups';
import type { ImageBedConfig } from '../../../types/imageBed';
import type { LineupJsonPayload } from '../../../lib/lineupImport';
import {
  ADAPTER_ACCEPT_SCORE,
  CANONICAL_FIELDS,
  IMAGE_SLOTS,
  appendImportHistory,
  applyMapping,
  detectAdapters,
  extractImages,
  flattenPaths,
  importPointPackage,
  loadAiConfig,
  loadImportHistory,
  readPackageZip,
  saveAiConfig,
  saveProfile,
  suggestMappingWithAI,
} from '../../../lib/packageImport';
import type { AiConfig, FieldMapping, ImageSlot, ImportHistoryRecord, ImportMode } from '../../../lib/packageImport';

const MODE_KEY = 'valpoint_package_import_mode_v1';

type PackageState = {
  fileName: string;
  fileSize: number;
  jsonName: string;
  raw: Record<string, unknown>;
  images: Partial<Record<ImageSlot, Uint8Array>>;
};

type DetectionView = { id: string; label: string; kind: string; score: number };

const errText = (error: unknown): string => {
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  try {
    return JSON.stringify(error);
  } catch {
    return String(error);
  }
};

const readMode = (): ImportMode => {
  try {
    const stored = localStorage.getItem(MODE_KEY);
    if (stored === 'rule' || stored === 'ai' || stored === 'hybrid') return stored;
  } catch {
    // ignore
  }
  return 'rule';
};

const SIDE_LABEL: Record<string, string> = { attack: '进攻', defense: '防守' };

const MODES: Array<{ id: ImportMode; label: string; hint: string }> = [
  { id: 'rule', label: '规则解析', hint: '只用内置适配器 / 已保存的人工规则；认不出就转人工映射' },
  { id: 'ai', label: 'AI 解析', hint: '把字段交给 AI 建议映射（需要先填 AI 接口配置）' },
  { id: 'hybrid', label: '混合模式', hint: '规则优先；规则认不出时自动让 AI 试一次，仍失败转人工映射' },
];

const PackageImportPage: React.FC = () => {
  const [mode, setMode] = useState<ImportMode>(readMode);
  const [aiConfig, setAiConfig] = useState<AiConfig>(() => loadAiConfig());
  const [aiSavedTip, setAiSavedTip] = useState('');
  const [pkg, setPkg] = useState<PackageState | null>(null);
  const [detections, setDetections] = useState<DetectionView[]>([]);
  const [adapterId, setAdapterId] = useState('');
  const [parsed, setParsed] = useState<LineupJsonPayload | null>(null);
  const [mapping, setMapping] = useState<FieldMapping>({});
  const [manualOpen, setManualOpen] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [busy, setBusy] = useState<'idle' | 'ai' | 'import'>('idle');
  const [progressText, setProgressText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [importResult, setImportResult] = useState<{ title: string; standId: string; landId: string; lineupId: string; uploadedImages: number } | null>(null);
  const [history, setHistory] = useState<ImportHistoryRecord[]>(() => loadImportHistory());
  const [imageBedConfig, setImageBedConfig] = useState<ImageBedConfig | null>(null);
  const [userId, setUserId] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [saveAsRule, setSaveAsRule] = useState(false);
  const [ruleName, setRuleName] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const loadConfig = async () => {
      const settings = await getSystemSettings();
      if (settings?.official_oss_config) {
        setImageBedConfig(settings.official_oss_config);
        return;
      }
      try {
        const multiConfigStr = localStorage.getItem('valpoint_imagebed_configs');
        if (multiConfigStr) {
          const multiConfigs = JSON.parse(multiConfigStr) as Record<string, ImageBedConfig>;
          const lastProvider = localStorage.getItem('valpoint_imagebed_last_provider');
          const localConfig = lastProvider ? multiConfigs[lastProvider] : null;
          if (localConfig) {
            setImageBedConfig(localConfig);
            return;
          }
        }
        const legacy = localStorage.getItem('valpoint_imagebed_config');
        if (legacy) setImageBedConfig(JSON.parse(legacy) as ImageBedConfig);
      } catch {
        // ignore
      }
    };
    void loadConfig();
    adminSupabase.auth
      .getUser()
      .then(({ data }) => {
        if (data.user?.id) setUserId(data.user.id);
      })
      .catch(() => undefined);
  }, []);

  const flatPaths = useMemo(() => (pkg ? flattenPaths(pkg.raw) : []), [pkg]);

  const clearResult = useCallback(() => {
    setImportError(null);
    setImportResult(null);
    setProgressText('');
  }, []);

  const applyDraft = useCallback((next: PackageState, draft: FieldMapping) => {
    setParseError(null);
    setParsed(null);
    try {
      setParsed(applyMapping(next.raw, draft));
    } catch (error) {
      setParseError(errText(error));
    }
  }, []);

  const runAi = useCallback(
    async (next: PackageState) => {
      setBusy('ai');
      setAiError(null);
      setParseError(null);
      try {
        const suggested = await suggestMappingWithAI(next.raw, loadAiConfig());
        setMapping(suggested);
        setAdapterId('');
        applyDraft(next, suggested);
      } catch (error) {
        setAiError(errText(error));
      } finally {
        setBusy('idle');
      }
    },
    [applyDraft],
  );

  const detectFor = useCallback(
    (next: PackageState, currentMode: ImportMode) => {
      const matches = detectAdapters(next.raw);
      setDetections(matches.map((m) => ({ id: m.adapter.id, label: m.adapter.label, kind: m.adapter.kind, score: m.score })));
      const best = matches.length && matches[0].score >= ADAPTER_ACCEPT_SCORE ? matches[0] : null;
      setRuleName(String(next.raw.title || next.raw.map_name || '').trim());

      if (currentMode === 'ai') {
        void runAi(next);
        return;
      }
      if (best) {
        try {
          setParsed(best.adapter.parse(next.raw));
          setAdapterId(best.adapter.id);
          setParseError(null);
          return;
        } catch (error) {
          setParseError(errText(error));
        }
      }
      if (currentMode === 'hybrid' && loadAiConfig().apiKey.trim()) {
        void runAi(next);
        return;
      }
      setManualOpen(true);
    },
    [runAi],
  );

  const handleFile = useCallback(
    async (file: File, currentMode: ImportMode = mode) => {
      clearResult();
      setPkg(null);
      setParsed(null);
      setDetections([]);
      setAdapterId('');
      setMapping({});
      setParseError(null);
      setAiError(null);
      setManualOpen(false);

      if (!file.name.toLowerCase().endsWith('.zip')) {
        setParseError('请选择 .zip 后缀的点位包文件');
        return;
      }
      if (file.size > 80 * 1024 * 1024) {
        setParseError('文件超过 80MB，疑似不是点位包');
        return;
      }
      let next: PackageState;
      try {
        const zip = readPackageZip(await file.arrayBuffer());
        const images = extractImages(zip.files);
        next = {
          fileName: file.name,
          fileSize: file.size,
          jsonName: zip.jsonName,
          raw: zip.raw as Record<string, unknown>,
          images,
        };
      } catch (error) {
        setParseError(errText(error));
        return;
      }
      setPkg(next);
      detectFor(next, currentMode);
    },
    [clearResult, mode, detectFor],
  );

  const switchMode = (next: ImportMode) => {
    setMode(next);
    try {
      localStorage.setItem(MODE_KEY, next);
    } catch {
      // ignore
    }
    if (pkg) {
      clearResult();
      setParsed(null);
      setAdapterId('');
      setMapping({});
      setAiError(null);
      setParseError(null);
      detectFor(pkg, next);
    }
  };

  const handleSaveAiConfig = () => {
    saveAiConfig(aiConfig);
    setAiConfig(loadAiConfig());
    setAiSavedTip('已保存到本浏览器（localStorage），不会上传到本站数据库');
    window.setTimeout(() => setAiSavedTip(''), 4000);
  };

  const handleApplyManual = () => {
    if (!pkg) return;
    setAdapterId('');
    applyDraft(pkg, mapping);
  };

  const handleSaveProfile = () => {
    if (!pkg || !parsed) return;
    saveProfile(ruleName.trim() || pkg.fileName.replace(/\.zip$/i, ''), pkg.raw, mapping);
    setSaveAsRule(false);
  };

  const handleImport = async () => {
    if (!pkg || !parsed) return;
    clearResult();
    if (!imageBedConfig) {
      setImportError('未配置图床：请先在「系统设置」里配置官方文件存储，或在浏览器里保存图床配置');
      return;
    }
    if (!userId) {
      setImportError('无法确认当前管理员登录状态，请重新登录后台');
      return;
    }
    setBusy('import');
    try {
      const existingLineups = await fetchLineupsApi(userId, {});
      const result = await importPointPackage({
        payload: parsed,
        images: pkg.images,
        userId,
        imageBedConfig,
        existingLineups,
        onProgress: setProgressText,
      });
      setImportResult(result);
      setHistory(
        (() => {
          appendImportHistory({
            fileName: pkg.fileName,
            title: result.title,
            mapName: parsed.map_name,
            agentName: parsed.agent_name,
            side: parsed.side,
            adapterId: adapterId || (Object.keys(mapping).length ? 'manual' : 'unknown'),
            adapterLabel: detections.find((d) => d.id === adapterId)?.label || (adapterId ? adapterId : Object.keys(mapping).length ? '人工映射' : '未知'),
            mode,
            standId: result.standId,
            landId: result.landId,
            lineupId: result.lineupId,
          });
          return loadImportHistory();
        })(),
      );
      if (saveAsRule && Object.keys(mapping).length) {
        saveProfile(ruleName.trim() || pkg.fileName.replace(/\.zip$/i, ''), pkg.raw, mapping);
        setSaveAsRule(false);
      }
    } catch (error) {
      setImportError(errText(error));
    } finally {
      setBusy('idle');
    }
  };

  const imageFound = (slot: ImageSlot): boolean => !!(pkg && pkg.images[slot]);

  const clearHistory = () => {
    try {
      localStorage.removeItem('valpoint_package_import_history_v1');
    } catch {
      // ignore
    }
    setHistory([]);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h2 className="text-xl font-bold text-white">点位包导入</h2>
        <p className="text-sm text-gray-400 mt-1">
          把其他网站导出的点位包 ZIP 拖进来：自动识别来源 → 预览字段 → 上传图片并写库（失败会自动回滚）。上游没有连线数据时，会自动新建一条「站位 → 落点」的连线。
        </p>
      </div>

      {/* 解析模式 */}
      <section className="bg-[#1a1f24] border border-white/10 rounded-xl p-4">
        <div className="text-sm font-semibold text-white mb-3">解析模式</div>
        <div className="flex flex-wrap gap-2">
          {MODES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => switchMode(item.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                mode === item.id ? 'bg-[#ff4655] text-white border-[#ff4655]' : 'bg-white/5 text-gray-300 border-white/10 hover:bg-white/10'
              }`}
              title={item.hint}
            >
              {item.label}
            </button>
          ))}
        </div>
        <p className="text-xs text-gray-500 mt-2">{MODES.find((m) => m.id === mode)?.hint}</p>
      </section>

      {/* AI 接口配置 */}
      <section className="bg-[#1a1f24] border border-white/10 rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="text-sm font-semibold text-white">AI 接口设置（OpenAI 兼容，可选）</div>
          <span className="text-xs text-gray-500">只保存在本浏览器 localStorage</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <label className="text-xs text-gray-400">
            接口地址 endpoint
            <input
              className="mt-1 w-full bg-[#0f1418] border border-white/10 rounded-lg px-3 py-2 text-sm text-white"
              value={aiConfig.endpoint}
              onChange={(e) => setAiConfig({ ...aiConfig, endpoint: e.target.value })}
              placeholder="https://api.openai.com/v1/chat/completions"
            />
          </label>
          <label className="text-xs text-gray-400">
            模型 model
            <input
              className="mt-1 w-full bg-[#0f1418] border border-white/10 rounded-lg px-3 py-2 text-sm text-white"
              value={aiConfig.model}
              onChange={(e) => setAiConfig({ ...aiConfig, model: e.target.value })}
              placeholder="gpt-4o-mini"
            />
          </label>
          <label className="text-xs text-gray-400">
            API Key
            <input
              type="password"
              className="mt-1 w-full bg-[#0f1418] border border-white/10 rounded-lg px-3 py-2 text-sm text-white"
              value={aiConfig.apiKey}
              onChange={(e) => setAiConfig({ ...aiConfig, apiKey: e.target.value })}
              placeholder="sk-..."
              autoComplete="off"
            />
          </label>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <button type="button" onClick={handleSaveAiConfig} className="px-4 py-2 rounded-lg text-sm bg-white/10 text-white hover:bg-white/20">
            保存 AI 配置
          </button>
          {aiSavedTip && <span className="text-xs text-emerald-400">{aiSavedTip}</span>}
        </div>
      </section>

      {/* 文件选择 */}
      <section className="bg-[#1a1f24] border border-white/10 rounded-xl p-4">
        <div className="text-sm font-semibold text-white mb-3">选择点位包 ZIP</div>
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            const file = e.dataTransfer.files?.[0];
            if (file) void handleFile(file);
          }}
          className={`border-2 border-dashed rounded-xl p-6 text-center transition-colors ${
            dragOver ? 'border-[#ff4655] bg-[#ff4655]/10' : 'border-white/15 bg-white/[0.02]'
          }`}
        >
          <p className="text-sm text-gray-300">把点位包 ZIP 拖到这里，或</p>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-3 px-4 py-2 rounded-lg text-sm bg-[#ff4655] text-white font-medium hover:bg-[#ff5a67]"
          >
            选择文件
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".zip,application/zip"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (file) void handleFile(file);
            }}
          />
          {pkg && (
            <p className="mt-3 text-xs text-gray-400">
              {pkg.fileName}（{Math.round(pkg.fileSize / 1024)} KB）· 元数据 {pkg.jsonName}
            </p>
          )}
        </div>
        {parseError && <p className="mt-3 text-sm text-red-400 break-all">{parseError}</p>}
      </section>

      {pkg && (
        <>
          {/* 识别结果 */}
          <section className="bg-[#1a1f24] border border-white/10 rounded-xl p-4 space-y-3">
            <div className="text-sm font-semibold text-white">适配器匹配</div>
            {detections.length === 0 ? (
              <p className="text-xs text-gray-400">没有任何内置适配器/人工规则能识别这个 JSON 的字段结构。</p>
            ) : (
              <ul className="space-y-1 text-xs">
                {detections.map((d) => (
                  <li key={d.id} className="flex items-center gap-2">
                    <span className={d.score >= ADAPTER_ACCEPT_SCORE ? 'text-emerald-400' : 'text-gray-500'}>
                      {d.score >= ADAPTER_ACCEPT_SCORE ? '● 已识别' : '○ 低分'}
                    </span>
                    <span className="text-gray-300">{d.label}</span>
                    <span className="text-gray-500">({d.kind}, 得分 {d.score})</span>
                    {adapterId === d.id && <span className="text-emerald-400">← 使用中</span>}
                  </li>
                ))}
              </ul>
            )}
            <div className="text-xs text-gray-400">
              图片：{IMAGE_SLOTS.filter((s) => imageFound(s)).length}/{IMAGE_SLOTS.length} 张已找到
              {imageFound('stand_img') && <span className="ml-2 text-gray-500">站位图</span>}
              {imageFound('land_img') && <span className="text-gray-500"> 落点图</span>}
              {imageFound('aim_img') && <span className="text-gray-500"> 瞄点图</span>}
            </div>
            <details className="text-xs text-gray-500">
              <summary className="cursor-pointer">原始 JSON 顶层字段</summary>
              <pre className="mt-2 p-2 rounded bg-black/30 overflow-auto max-h-40">{Object.keys(pkg.raw).join(', ')}</pre>
            </details>
          </section>

          {/* AI 建议按钮 */}
          {(mode === 'ai' || mode === 'hybrid') && (
            <section className="bg-[#1a1f24] border border-white/10 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={busy !== 'idle'}
                  onClick={() => void runAi(pkg)}
                  className="px-4 py-2 rounded-lg text-sm bg-violet-600/80 text-white hover:bg-violet-600 disabled:opacity-50"
                >
                  {busy === 'ai' ? 'AI 正在分析字段…' : '让 AI 建议字段映射'}
                </button>
                <span className="text-xs text-gray-500">AI 只给映射草稿，仍要你确认后才会导入</span>
              </div>
              {aiError && <p className="mt-3 text-sm text-red-400 break-all">{aiError}</p>}
            </section>
          )}

          {/* 解析预览 */}
          {parsed && (
            <section className="bg-[#1a1f24] border border-white/10 rounded-xl p-4 space-y-3">
              <div className="text-sm font-semibold text-white">解析结果预览</div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <div><div className="text-gray-500">标题</div><div className="text-white mt-0.5 break-all">{parsed.title}</div></div>
                <div><div className="text-gray-500">地图</div><div className="text-white mt-0.5">{parsed.map_name}</div></div>
                <div><div className="text-gray-500">特工</div><div className="text-white mt-0.5">{parsed.agent_name}</div></div>
                <div><div className="text-gray-500">攻防</div><div className="text-white mt-0.5">{SIDE_LABEL[parsed.side] || parsed.side}</div></div>
                <div><div className="text-gray-500">技能序号</div><div className="text-white mt-0.5">{parsed.ability_index ?? '—'}</div></div>
                <div><div className="text-gray-500">站位坐标</div><div className="text-white mt-0.5">{parsed.agent_pos ? `${parsed.agent_pos.lat.toFixed(2)}, ${parsed.agent_pos.lng.toFixed(2)}` : '—'}</div></div>
                <div><div className="text-gray-500">落点坐标</div><div className="text-white mt-0.5">{parsed.skill_pos ? `${parsed.skill_pos.lat.toFixed(2)}, ${parsed.skill_pos.lng.toFixed(2)}` : '—'}</div></div>
                <div><div className="text-gray-500">连线</div><div className="text-white mt-0.5">上游无连线数据时自动新建 站位→落点</div></div>
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  disabled={busy !== 'idle'}
                  onClick={() => void handleImport()}
                  className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#ff4655] text-white hover:bg-[#ff5a67] disabled:opacity-50"
                >
                  {busy === 'import' ? '导入中…' : '确认导入本站'}
                </button>
                <label className="flex items-center gap-2 text-xs text-gray-400">
                  <input type="checkbox" checked={saveAsRule} onChange={(e) => setSaveAsRule(e.target.checked)} />
                  同时把这套人工映射保存为规则（下次自动识别）
                </label>
                {saveAsRule && (
                  <input
                    className="bg-[#0f1418] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white"
                    value={ruleName}
                    onChange={(e) => setRuleName(e.target.value)}
                    placeholder="规则名称"
                  />
                )}
              </div>
              {progressText && <p className="text-xs text-sky-300">{progressText}</p>}
              {importError && <p className="text-sm text-red-400 break-all">{importError}</p>}
              {importResult && (
                <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300 space-y-1">
                  <div className="font-semibold">导入成功</div>
                  <div>标题：{importResult.title}</div>
                  <div>站位 {importResult.standId} · 落点 {importResult.landId} · 连线 {importResult.lineupId}</div>
                  <div>本次上传图片：{importResult.uploadedImages} 张</div>
                </div>
              )}
            </section>
          )}

          {/* 人工映射 */}
          <section className="bg-[#1a1f24] border border-white/10 rounded-xl p-4">
            <button
              type="button"
              onClick={() => setManualOpen((v) => !v)}
              className="text-sm font-semibold text-white flex items-center gap-2"
            >
              <span>{manualOpen ? '▾' : '▸'}</span> 人工字段映射（识别不出来时用）
            </button>
            {manualOpen && (
              <div className="mt-3 space-y-3">
                <p className="text-xs text-gray-500">
                  左边是本站的规范字段，右边选择它在原始 JSON 里的位置（或用「选择路径」下拉挑一个）。填完点「应用映射」看预览。
                </p>
                <div className="grid grid-cols-1 gap-2">
                  {CANONICAL_FIELDS.map((field) => (
                    <div key={field.path} className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-2 items-center">
                      <div className="text-xs text-gray-300">
                        {field.label}
                        {field.required && <span className="text-[#ff4655] ml-1">*</span>}
                        <span className="text-gray-600 ml-1">({field.path})</span>
                      </div>
                      <div className="flex gap-2">
                        <input
                          className="flex-1 bg-[#0f1418] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white"
                          value={mapping[field.path] || ''}
                          onChange={(e) => setMapping({ ...mapping, [field.path]: e.target.value })}
                          placeholder="原始 JSON 路径，如 agent_pos.lat"
                        />
                        <select
                          className="bg-[#0f1418] border border-white/10 rounded-lg px-2 py-1.5 text-xs text-gray-300 max-w-[220px]"
                          value=""
                          onChange={(e) => {
                            if (e.target.value) setMapping({ ...mapping, [field.path]: e.target.value });
                          }}
                        >
                          <option value="">选择路径…</option>
                          {flatPaths.map((p) => (
                            <option key={p.path} value={p.path}>
                              {p.path} — {p.preview}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2 items-center">
                  <button
                    type="button"
                    onClick={handleApplyManual}
                    className="px-4 py-2 rounded-lg text-sm bg-white/10 text-white hover:bg-white/20"
                  >
                    应用映射
                  </button>
                  {parsed && (
                    <button
                      type="button"
                      onClick={handleSaveProfile}
                      disabled={!Object.keys(mapping).length}
                      className="px-4 py-2 rounded-lg text-sm bg-white/10 text-white hover:bg-white/20 disabled:opacity-40"
                    >
                      保存为人工规则
                    </button>
                  )}
                </div>
              </div>
            )}
          </section>
        </>
      )}

      {/* 解析信息库 */}
      <section className="bg-[#1a1f24] border border-white/10 rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="text-sm font-semibold text-white">解析信息库（本浏览器最近成功导入）</div>
          {history.length > 0 && (
            <button type="button" onClick={clearHistory} className="text-xs text-gray-500 hover:text-red-400">
              清空记录
            </button>
          )}
        </div>
        {history.length === 0 ? (
          <p className="text-xs text-gray-500">还没有成功导入过点位包。</p>
        ) : (
          <ul className="space-y-2 text-xs">
            {history.slice(0, 10).map((item) => (
              <li key={item.id} className="rounded-lg border border-white/10 px-3 py-2 flex flex-wrap gap-x-4 gap-y-1 text-gray-400">
                <span className="text-gray-500">{new Date(item.createdAt).toLocaleString()}</span>
                <span className="text-white">{item.title}</span>
                <span>{item.mapName} · {item.agentName} · {SIDE_LABEL[item.side] || item.side}</span>
                <span>来源：{item.adapterLabel}</span>
                <span className="text-gray-600">{item.fileName}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

export default PackageImportPage;
