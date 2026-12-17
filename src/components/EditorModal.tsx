/**
 * EditorModal - 编辑器弹窗
 *
 * 职责：
 * - 渲染编辑器弹窗内容与操作区域。
 * - 处理打开/关闭、确认/取消等交互。
 * - 与表单校验或数据提交逻辑联动。
 */

// @ts-nocheck
import React, { useState, useEffect, useRef } from 'react';
import Icon from './Icon';
import { WEAPON_OPTIONS } from '../data/recommendedWeapons';
import { uploadImage } from '../lib/imageBed';
import { prepareClipboardImage } from '../lib/imageCompression';
import { fetchAuthorInfo } from '../utils/authorFetcher';
import { useEscapeClose } from '../hooks/useEscapeClose';
import {
  stageImageFile,
  getStagedImage,
  listStagedImageFields,
  clearStagedImage,
  STAGED_FAILED_EVENT,
} from '../lib/stagedImages';
import { writeReticleSession, getReticleContext, blobToDataUrl, getReticleEditorUrl } from '../lib/reticleRoundtrip';

const fields = [
  { k: 'stand', l: '站位图' },
  { k: 'stand2', l: '站位图2', toggleKey: 'enableStand2' },
  { k: 'aim', l: '瞄点图' },
  { k: 'aim2', l: '瞄点图2', toggleKey: 'enableAim2' },
  { k: 'land', l: '技能落点图' },
];

// 说明：lineup 为原有的整条点位；link 为连线（站位图 / 落点图改动会同步到该站位 / 落点的所有连线）；
// stand / land 为单独的站位 / 落点。
const FIELDS_BY_MODE = {
  lineup: ['stand', 'stand2', 'aim', 'aim2', 'land'],
  link: ['stand', 'stand2', 'aim', 'aim2', 'land'],
  stand: ['stand', 'stand2'],
  land: ['land'],
};

const SHARED_FIELD_HINT = {
  stand: '该站位的所有连线共用',
  stand2: '该站位的所有连线共用',
  land: '该落点的所有连线共用',
};

const TITLE_LABEL = {
  lineup: '标题 (Title)',
  link: '连线标题',
  stand: '站位名称',
  land: '落点名称',
};

const TITLE_PLACEHOLDER = {
  lineup: '例如：B区窗户进攻瞬爆烟',
  link: '例如：A大道跳投侦察箭',
  stand: '例如：A大道拐角',
  land: '例如：A包点天堂',
};

const LABEL_OPTIONS = [null, 'A', 'B', 'C'];

const EditorModal = ({
  isEditorOpen,
  editingLineupId,
  newLineupData,
  setNewLineupData,
  handleEditorSave,
  onClose,
  selectedSide,
  setSelectedSide,
  imageBedConfig,
  setAlertMessage,
  imageProcessingSettings,
  mode = 'lineup',
  headerTitle = '',
  abilityOptions = [] as Array<{ index: number; icon: string | null; name: string; key: string }>,
  isSaving = false,
  onDelete = null as null | (() => void),
  allowReticleEdit = false,
}) => {
  if (!isEditorOpen) return null;
  const visibleFields = fields.filter((f) => FIELDS_BY_MODE[mode].includes(f.k));
  const hasSource = mode === 'lineup' || mode === 'link';
  useEscapeClose(isEditorOpen, onClose);

  const [showLinkInput, setShowLinkInput] = useState(false);
  const [uploadingField, setUploadingField] = useState(null);
  const [isPastingSourceLink, setIsPastingSourceLink] = useState(false);
  const [isFetchingAuthor, setIsFetchingAuthor] = useState(false);
  const fetchTimeoutRef = useRef(null);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  // 说明：粘贴上传需要知道"贴到哪一格"，用最后点过的那张图所在分区；没点过就落到第一格。
  const [activeImageField, setActiveImageField] = useState<string>('');
  // 保存时批量上传失败的字段（草稿保留，标出来让用户重试）
  const [failedFields, setFailedFields] = useState<string[]>([]);

  useEffect(() => {
    const onFailed = (event: Event) => {
      const detail = (event as CustomEvent<string[]>).detail;
      setFailedFields(Array.isArray(detail) ? detail : []);
    };
    window.addEventListener(STAGED_FAILED_EVENT, onFailed);
    return () => window.removeEventListener(STAGED_FAILED_EVENT, onFailed);
  }, []);

  useEffect(() => {
    const link = newLineupData.sourceLink?.trim();

    if (fetchTimeoutRef.current) {
      clearTimeout(fetchTimeoutRef.current);
    }

    if (!link || newLineupData.authorName) {
      return;
    }

    fetchTimeoutRef.current = setTimeout(async () => {
      try {
        setIsFetchingAuthor(true);
        const authorInfo = await fetchAuthorInfo(link);

        if (authorInfo) {
          setNewLineupData((prev) => ({
            ...prev,
            authorName: authorInfo.name,
            authorAvatar: authorInfo.avatar,
            authorUid: authorInfo.uid || '',
          }));
        }
      } catch (error) {
        console.error('自动获取作者信息失败:', error);
      } finally {
        setIsFetchingAuthor(false);
      }
    }, 1000);

    return () => {
      if (fetchTimeoutRef.current) {
        clearTimeout(fetchTimeoutRef.current);
      }
    };
  }, [newLineupData.sourceLink, setNewLineupData]);

  const updateSourceLink = (value) => {
    setNewLineupData((prev) => ({
      ...prev,
      sourceLink: value,
      authorName: '',
      authorAvatar: '',
      authorUid: '',
    }));
  };

  const extractSourceLink = (rawText) => {
    if (!rawText) return '';
    const matches = rawText.match(/https?:\/\/[^\s"'<>]+/g) || [];
    const priorities = ['bilibili.com', 'douyin.com', 'tiktok.com'];
    const prioritized = matches.find((url) => priorities.some((host) => url.includes(host)));
    return prioritized || matches[0] || '';
  };

  const handlePasteSourceLink = async () => {
    if (!navigator.clipboard?.readText) {
      setAlertMessage?.('当前浏览器不支持读取剪贴板内容');
      return;
    }
    try {
      setIsPastingSourceLink(true);
      const text = (await navigator.clipboard.readText())?.trim();
      const extracted = extractSourceLink(text);
      if (!extracted) {
        setAlertMessage?.('剪贴板没有可用的链接');
        return;
      }
      const candidate = /^https?:\/\//i.test(extracted) ? extracted : `https://${extracted}`;
      try {
        const url = new URL(candidate);
        updateSourceLink(url.toString());
      } catch {
        setAlertMessage?.('剪贴板内容不是有效的链接');
      }
    } catch (error) {
      console.error('读取剪贴板失败', error);
      setAlertMessage?.('读取剪贴板失败，请手动粘贴');
    } finally {
      setIsPastingSourceLink(false);
    }
  };

  const handleClearSourceLink = () => {
    if (fetchTimeoutRef.current) {
      clearTimeout(fetchTimeoutRef.current);
    }
    updateSourceLink('');
    setIsFetchingAuthor(false);
  };

  const handleClipboardUpload = async (fieldKey) => {
    if (!navigator.clipboard?.read) {
      setAlertMessage?.('Clipboard API not supported in this browser');
      return;
    }

    if (!imageBedConfig?.provider) {
      setAlertMessage?.('Image hosting not configured. Please configure it first.');
      return;
    }

    const provider = imageBedConfig.provider;
    let missingFields: string[] = [];

    if (provider === 'aliyun') {
      missingFields = ['accessKeyId', 'accessKeySecret', 'bucket', 'area'].filter((k) => !imageBedConfig?.[k]);
    } else if (provider === 'tencent') {
      missingFields = ['secretId', 'secretKey', 'bucket', 'appId', 'area'].filter((k) => !imageBedConfig?.[k]);
    } else if (provider === 'qiniu') {
      missingFields = ['accessKey', 'secretKey', 'bucket', 'url', 'area'].filter((k) => !imageBedConfig?.[k]);
    } else if (provider === 'r2') {
      missingFields = ['accountId', 'accessKeyId', 'accessKeySecret', 'bucket', 'customDomain'].filter(
        (k) => !imageBedConfig?.[k],
      );
    } else if (provider === 'r2proxy') {
      // 站点代理模式：密钥在服务端，前端没有必填项
      missingFields = [];
    }

    if (missingFields.length > 0) {
      console.error('[EditorModal] missing required fields:', missingFields);
      setAlertMessage?.(`Missing required config fields: ${missingFields.join(', ')}`);
      return;
    }

    try {
      setUploadingField(fieldKey);

      const items = await navigator.clipboard.read();
      const imgItem = items.find((item) => item.types.some((t) => t.startsWith('image/')));
      if (!imgItem) {
        console.warn('[EditorModal] no image found in clipboard');
        setAlertMessage?.('No image found in clipboard');
        return;
      }

      const imgType = imgItem.types.find((t) => t.startsWith('image/')) || 'image/png';
      const blob = await imgItem.getType(imgType);

      const fileForUpload = await prepareClipboardImage(blob, 'clipboard_' + Date.now(), imageProcessingSettings);

      // 保存时才上传：先本地暂存 + 本地预览
      const localUrl = stageImageFile(fieldKey, fileForUpload);
      setFailedFields((prev) => prev.filter((k) => k !== fieldKey));
      setNewLineupData((prev) => ({ ...prev, [fieldKey + 'Img']: localUrl }));
    } catch (e) {
      console.error('[EditorModal] upload error:', e);
      if (e?.message?.includes('MISSING_CONFIG') || e?.message?.includes('Missing required config')) {
        setAlertMessage?.('Image hosting config incomplete. Please check your settings.');
      } else if (
        e?.message === 'JPEG_CONVERSION_FAILED' ||
        e?.message === 'IMAGE_LOAD_FAILED' ||
        e?.message === 'CANVAS_CONTEXT_UNAVAILABLE'
      ) {
        setAlertMessage?.('Image processing failed. Please try another image.');
      } else {
        setAlertMessage?.(`Upload failed: ${e?.message || 'Unknown error'}`);
      }
    } finally {
      setUploadingField(null);
    }
  };

  const handleClearImage = (fieldKey) => {
    clearStagedImage(fieldKey);
    setNewLineupData({ ...newLineupData, [`${fieldKey}Img`]: '' });
  };

  const pasteTargetField = activeImageField || visibleFields[0]?.k || '';

  const handlePasteImage = async (event: { clipboardData: DataTransfer | null; preventDefault: () => void }) => {
    const items = event.clipboardData?.items;
    if (!items || !pasteTargetField) return;

    let imageFile: File | null = null;
    for (const item of Array.from(items)) {
      if (item.kind === 'file' && item.type.startsWith('image/')) {
        imageFile = item.getAsFile();
        if (imageFile) break;
      }
    }
    if (!imageFile) return;

    event.preventDefault();
    if (!imageBedConfig?.provider) {
      setAlertMessage?.('请先配置图床');
      return;
    }
    await handleLocalUpload(pasteTargetField, imageFile);
  };

  const handleLocalUpload = async (fieldKey: string, file: File) => {
    if (!file.type.startsWith('image/')) {
      setAlertMessage?.('请选择图片文件');
      return;
    }

    if (!imageBedConfig?.provider) {
      setAlertMessage?.('请先配置图床');
      return;
    }

    try {
      setUploadingField(fieldKey);
      const fileForUpload = await prepareClipboardImage(file, file.name, imageProcessingSettings);
      // 保存时才上传：先本地暂存 + 本地预览
      const localUrl = stageImageFile(fieldKey, fileForUpload);
      setFailedFields((prev) => prev.filter((k) => k !== fieldKey));
      setNewLineupData((prev) => ({ ...prev, [fieldKey + 'Img']: localUrl }));
    } catch (e) {
      console.error('[EditorModal] local upload error:', e);
      setAlertMessage?.(`上传失败: ${e?.message || '未知错误'}`);
    } finally {
      setUploadingField(null);
    }
  };

  const toggleField = (field) => {
    if (!field.toggleKey) return;
    const enabled = newLineupData[field.toggleKey];
    if (enabled) {
      clearStagedImage(field.k);
      setNewLineupData({
        ...newLineupData,
        [field.toggleKey]: false,
        [`${field.k}Img`]: '',
        [`${field.k}Desc`]: '',
      });
    } else {
      setNewLineupData({ ...newLineupData, [field.toggleKey]: true });
    }
  };

  const handleStartReticleEdit = async (fieldKey: string) => {
    const staged = getStagedImage(fieldKey);
    const ctx = getReticleContext();
    const currentImg = newLineupData[`${fieldKey}Img`];
    if (!currentImg || !ctx) {
      setAlertMessage?.('当前区域还没有图片，请先上传或粘贴图片');
      return;
    }
    try {
      let imageDataUrl: string;
      if (staged && staged.objectUrl === currentImg) {
        // 刚选/粘贴、还没上传的暂存图
        imageDataUrl = await blobToDataUrl(staged.file);
      } else if (currentImg.startsWith('data:')) {
        imageDataUrl = currentImg;
      } else {
        // 已保存的图片（外链 / 图床 URL）：取回原图再送进编辑器
        const resp = await fetch(currentImg);
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        imageDataUrl = await blobToDataUrl(await resp.blob());
      }
      const images: Record<string, string> = {};
      for (const key of listStagedImageFields()) {
        const item = getStagedImage(key);
        if (!item) continue;
        images[key] = key === fieldKey ? imageDataUrl : await blobToDataUrl(item.file);
      }
      // 当前要编辑的这一格也记进 images（可能是已上传的 URL，不在暂存区里）
      images[fieldKey] = imageDataUrl;
      // 整份草稿深拷贝（含 pos / agentPos / skillPos 等对象字段与数组），回来才能完整恢复
      const form: Record<string, unknown> = JSON.parse(JSON.stringify(newLineupData));
      const isPointEditor = mode !== 'lineup';
      await writeReticleSession({
        version: 1,
        field: fieldKey,
        returnUrl: window.location.pathname + window.location.search,
        imageDataUrl,
        draft: {
          form,
          images,
          selectedMap: ctx.selectedMap,
          selectedAgent: ctx.selectedAgent,
          selectedSide: ctx.selectedSide,
          selectedAbilityIndex: ctx.selectedAbilityIndex,
          editingLineupId: ctx.editingLineupId,
          editorKind: isPointEditor ? 'point' : 'lineup',
          pointMode: isPointEditor ? (mode as 'link' | 'stand' | 'land') : undefined,
          pointEditingId: isPointEditor ? editingLineupId ?? null : undefined,
          activeTab: (ctx as { activeTab?: 'view' | 'create' | 'shared' }).activeTab,
        },
        result: null,
      });
      window.location.href = getReticleEditorUrl();
    } catch (e) {
      console.error('[EditorModal] open reticle failed:', e);
      setAlertMessage?.('读取当前图片失败，无法打开图片编辑器（请确认图片可访问后重试）');
    }
  };

  return (
    <div className="fixed inset-0 z-[1200] pointer-events-none flex justify-end">
      <div
        onPaste={handlePasteImage}
        className="pointer-events-auto h-full w-[383px] max-w-[383px] min-w-[383px] bg-[#10151b]/95 backdrop-blur-md border-l border-[#1b1f2a] shadow-2xl flex flex-col animate-in slide-in-from-right duration-200"
      >
        <div className="flex items-start justify-between gap-3 p-5 border-b border-[#1b1f2a] bg-[#1f2326]/90">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Icon name="FileText" className="text-[#ff4655]" /> {headerTitle || (editingLineupId ? '编辑图文攻略' : '新增图文攻略')}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg border border-[#1b1f2a] text-gray-400 hover:text-white hover:border-[#ff4655]/50 transition-colors"
          >
            <Icon name="X" size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          <div className="space-y-3">
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase block mb-2">{TITLE_LABEL[mode]}</label>
              <input
                className="w-full bg-[#0f1923] border border-[#2a323d] rounded-lg p-3 text-white focus:border-[#ff4655] outline-none transition-colors"
                placeholder={TITLE_PLACEHOLDER[mode]}
                value={newLineupData.title}
                onChange={(e) => setNewLineupData({ ...newLineupData, title: e.target.value })}
                autoFocus
              />
            </div>
            {mode === 'land' && (
              <div className="space-y-2">
                <div className="text-xs font-bold text-gray-500 uppercase">技能</div>
                <div className="grid grid-cols-4 gap-2">
                  {abilityOptions.map((opt) => {
                    const active = newLineupData.abilityIndex === opt.index;
                    return (
                      <button
                        key={opt.index}
                        type="button"
                        onClick={() => setNewLineupData({ ...newLineupData, abilityIndex: opt.index })}
                        aria-pressed={active}
                        title={opt.name}
                        className={`h-14 rounded-lg border flex flex-col items-center justify-center gap-1 transition-colors ${active
                          ? 'border-[#ff4655] bg-[#ff4655]/15 text-white'
                          : 'border-[#2a323d] bg-[#0f1923] text-gray-400 hover:border-white/30 hover:text-white'
                          }`}
                      >
                        {opt.icon ? <img src={opt.icon} alt="" className="w-6 h-6 object-contain" /> : <Icon name="Target" size={18} />}
                        <span className="text-[10px] font-bold">{opt.key}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="text-xs font-bold text-gray-500 uppercase pt-2">落点标签（可选）</div>
                <div className="flex gap-2">
                  {LABEL_OPTIONS.map((label) => {
                    const active = (newLineupData.label || null) === label;
                    return (
                      <button
                        key={label || 'none'}
                        type="button"
                        onClick={() => setNewLineupData({ ...newLineupData, label })}
                        aria-pressed={active}
                        className={`flex-1 h-9 rounded-lg border text-sm font-bold transition-colors ${active
                          ? 'border-[#f0c75e] bg-[#f0c75e]/15 text-[#f0c75e]'
                          : 'border-[#2a323d] bg-[#0f1923] text-gray-400 hover:border-white/30 hover:text-white'
                          }`}
                      >
                        {label || '无'}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            {mode === 'link' && (
              <button
                type="button"
                onClick={() => setNewLineupData({ ...newLineupData, isJump: !newLineupData.isJump })}
                aria-pressed={!!newLineupData.isJump}
                className={`w-full h-11 px-3 rounded-lg border flex items-center justify-between text-sm font-bold transition-colors ${newLineupData.isJump
                  ? 'border-[#f0c75e] bg-[#f0c75e]/10 text-[#f0c75e]'
                  : 'border-[#2a323d] bg-[#0f1923] text-gray-300 hover:border-white/30'
                  }`}
              >
                <span className="flex items-center gap-2"><Icon name="ArrowUp" size={16} /> 需要跳投</span>
                <span className={`w-9 h-5 rounded-full p-0.5 transition-colors ${newLineupData.isJump ? 'bg-[#f0c75e]' : 'bg-[#2a323d]'}`}>
                  <span className={`block w-4 h-4 rounded-full bg-white transition-transform ${newLineupData.isJump ? 'translate-x-4' : ''}`} />
                </span>
              </button>
            )}
            {mode === 'lineup' && (
            <div className="space-y-2">
              <div className="text-xs font-bold text-gray-500 uppercase">阵营 (Side)</div>
              <div className="w-full flex items-center gap-2 bg-[#0b1220] border border-[#2a323d] rounded-xl px-2 py-2 shadow-inner shadow-black/40">
                <button
                  type="button"
                  onClick={() => setSelectedSide('attack')}
                  className={`flex-1 justify-center flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${selectedSide === 'attack'
                    ? 'bg-gradient-to-r from-[#ff5b6b] to-[#ff3c4d] text-white shadow-lg shadow-red-900/30'
                    : 'text-gray-300 hover:text-white hover:bg-white/5'
                    }`}
                >
                  <Icon name="Sword" size={16} /> 进攻 (ATK)
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedSide('defense')}
                  className={`flex-1 justify-center flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${selectedSide === 'defense'
                    ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-lg shadow-emerald-900/30'
                    : 'text-gray-300 hover:text-white hover:bg-white/5'
                    }`}
                >
                  <Icon name="Shield" size={16} /> 防守 (DEF)
                </button>
              </div>
            </div>
            )}
            {hasSource && (
            <div>
              <div className="bg-[#0f1923] border border-[#2a323d] rounded-xl p-3 space-y-3 shadow-inner shadow-black/30">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-bold text-gray-500 uppercase">点位来源链接 (可选)</label>
                  <button
                    type="button"
                    onClick={async () => {
                      const link = newLineupData.sourceLink?.trim();
                      if (!link) {
                        setAlertMessage?.('请先输入来源链接');
                        return;
                      }
                      try {
                        setIsFetchingAuthor(true);
                        const authorInfo = await fetchAuthorInfo(link);
                        if (authorInfo) {
                          setNewLineupData((prev) => ({
                            ...prev,
                            authorName: authorInfo.name,
                            authorAvatar: authorInfo.avatar,
                            authorUid: authorInfo.uid || '',
                          }));
                          setAlertMessage?.('作者信息已更新');
                        } else {
                          setAlertMessage?.('无法获取作者信息');
                        }
                      } catch (error) {
                        console.error('手动刷新作者信息失败:', error);
                        setAlertMessage?.('获取作者信息失败');
                      } finally {
                        setIsFetchingAuthor(false);
                      }
                    }}
                    disabled={isFetchingAuthor || !newLineupData.sourceLink?.trim()}
                    className="text-[11px] text-gray-400 hover:text-[#ff4655] flex items-center gap-1 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Icon name="RefreshCw" size={12} className={isFetchingAuthor ? 'animate-spin' : ''} />
                    {isFetchingAuthor ? '获取中...' : '手动刷新'}
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePasteSourceLink}
                    disabled={isPastingSourceLink}
                    className="flex-1 h-10 px-3 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-[#ff5b6b] to-[#ff3c4d] hover:from-[#ff6c7b] hover:to-[#ff4c5e] shadow-md shadow-red-900/30 transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    <Icon name="ClipboardCheck" size={14} />
                    {isPastingSourceLink ? '读取中...' : '剪贴板填入'}
                  </button>
                  <button
                    type="button"
                    onClick={handleClearSourceLink}
                    className="h-10 px-3 rounded-lg border border-[#2a323d] bg-[#0f1923] text-xs text-gray-200 hover:border-red-500/60 hover:text-red-200 transition-colors flex items-center justify-center gap-2"
                  >
                    <Icon name="Eraser" size={14} />
                    清空
                  </button>
                  {newLineupData.sourceLink && (
                    <a
                      href={newLineupData.sourceLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-10 px-3 rounded-lg border border-white/10 bg-white/5 text-xs text-gray-200 hover:border-[#ff4655] hover:text-white transition-colors flex items-center justify-center gap-2"
                    >
                      <Icon name="ExternalLink" size={14} />
                      打开
                    </a>
                  )}
                </div>
                <input
                  className="w-full bg-[#0f1923] border border-[#2a323d] rounded-lg p-3 text-white focus:border-[#ff4655] outline-none transition-colors"
                  placeholder="B站视频链接，查看时可点击跳转，并自动获取作者信息"
                  value={newLineupData.sourceLink || ''}
                  onChange={(e) => updateSourceLink(e.target.value)}
                />
              </div>
              {isFetchingAuthor && (
                <div className="mt-2 flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-500/10 border border-blue-500/30">
                  <Icon name="Loader" size={14} className="text-blue-400 animate-spin" />
                  <span className="text-sm text-blue-300">正在获取作者信息...</span>
                </div>
              )}
              {newLineupData.authorName && newLineupData.authorAvatar && !isFetchingAuthor && (
                <div className="mt-2 flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
                  <img src={newLineupData.authorAvatar} className="w-6 h-6 rounded-full" alt={newLineupData.authorName} referrerPolicy="no-referrer" />
                  <span className="text-sm text-emerald-300">{newLineupData.authorName}</span>
                  <Icon name="Check" size={14} className="text-emerald-400 ml-auto" />
                </div>
              )}
            </div>
            )}
          </div>

          <div className="flex items-center justify-between text-xs text-gray-400 uppercase font-bold">
            <span>截图与描述</span>
            <button
              type="button"
              onClick={() => setShowLinkInput((v) => !v)}
              className="px-3 py-1.5 rounded-lg border border-white/10 bg-white/5 text-[11px] text-white hover:border-[#ff4655] hover:bg-[#ff4655]/10 transition-colors flex items-center gap-1"
            >
              <Icon name="Link" size={12} />
              {showLinkInput ? '关闭链接输入' : '启用链接输入'}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {visibleFields.map((field) => {
              const enabled = field.toggleKey ? newLineupData[field.toggleKey] : true;
              const hasData = newLineupData[`${field.k}Img`] || newLineupData[`${field.k}Desc`];
              const shouldShow = enabled || hasData || !field.toggleKey;
              if (!shouldShow) {
                return (
                  <div key={field.k} className="bg-[#11161d] p-4 rounded-lg border border-dashed border-[#2a323d] flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <Icon name="Image" size={14} className="text-[#ff4655]" />
                      <span>{field.l}</span>
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#1c2430] border border-[#1b1f2a] text-gray-500">未启用</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleField(field)}
                      className="px-3 py-1.5 rounded border border-[#1b1f2a] text-xs text-white hover:border-[#ff4655] hover:text-[#ff4655] transition-colors"
                    >
                      启用
                    </button>
                  </div>
                );
              }

              return (
                <div
                  key={field.k}
                  onPointerDown={() => setActiveImageField(field.k)}
                  className={`bg-[#11161d] p-4 rounded-lg border ${pasteTargetField === field.k ? 'border-[#ff4655]/40' : 'border-[#1b1f2a]'}`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="min-w-0">
                      <div className="text-[#ff4655] font-bold text-sm flex items-center gap-2 uppercase tracking-wider">
                        <Icon name="Image" size={14} /> {field.l}
                      </div>
                      {mode === 'link' && SHARED_FIELD_HINT[field.k] && (
                        <div className="text-[11px] text-gray-500 mt-1">{SHARED_FIELD_HINT[field.k]}</div>
                      )}
                    </div>
                    {field.toggleKey && (
                      <button
                        type="button"
                        onClick={() => toggleField(field)}
                        className="px-3 py-1 rounded border border-[#1b1f2a] text-xs text-gray-300 hover:border-[#ff4655] hover:text-[#ff4655] transition-colors"
                      >
                        关闭
                      </button>
                    )}
                  </div>
                  <div className="flex flex-col gap-3">
                    {!showLinkInput && (
                      <>
                        <input
                          type="file"
                          accept="image/*"
                          ref={(el) => { fileInputRefs.current[field.k] = el; }}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleLocalUpload(field.k, file);
                            e.target.value = ''; // 说明：重置输入以便重复选择同一文件。
                          }}
                          className="hidden"
                        />
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleClipboardUpload(field.k)}
                            disabled={uploadingField === field.k}
                            className="h-10 flex-1 px-2 py-2 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-[#ff5b6b] to-[#ff3c4d] hover:from-[#ff6c7b] hover:to-[#ff4c5e] shadow-md shadow-red-900/30 transition-all flex items-center justify-center gap-1 disabled:opacity-60 disabled:cursor-not-allowed"
                          >
                            <Icon name="ClipboardCheck" size={14} />
                            {uploadingField === field.k ? '上传中' : '剪贴板'}
                          </button>
                          <button
                            type="button"
                            onClick={() => fileInputRefs.current[field.k]?.click()}
                            disabled={uploadingField === field.k}
                            className="h-10 flex-1 px-2 py-2 rounded-lg text-xs font-semibold border border-[#2a323d] bg-[#0f1923] text-gray-200 hover:border-[#ff4655]/60 hover:text-white transition-colors flex items-center justify-center gap-1 disabled:opacity-60 disabled:cursor-not-allowed"
                          >
                            <Icon name="FolderOpen" size={14} />
                            本地
                          </button>
                          <button
                            type="button"
                            onClick={() => handleClearImage(field.k)}
                            className="h-10 flex-1 px-2 py-2 rounded-lg border border-[#2a323d] bg-[#0f1923] text-xs text-gray-200 hover:border-red-500/60 hover:text-red-200 transition-colors flex items-center justify-center gap-1"
                          >
                            <Icon name="Eraser" size={14} />
                            清除
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStartReticleEdit(field.k)}
                            title="把这张图送进图片编辑器处理，保存后带回替换"
                            className="h-10 flex-1 px-2 py-2 rounded-lg border border-[#2a323d] bg-[#0f1923] text-xs font-semibold text-gray-200 hover:border-[#ff4655]/60 hover:text-white transition-colors flex items-center justify-center gap-1 whitespace-nowrap"
                          >
                            <Icon name="Scissors" size={14} />
                            编辑器
                          </button>
                        </div>
                        <div className="text-[11px] text-gray-500 leading-4">
                          可直接 Ctrl+V 粘贴截图上传到此格（最后点击的那张图）
                        </div>
                      </>
                    )}

                    {showLinkInput && (
                      <input
                        className="w-full h-10 bg-[#0f1923] border border-[#2a323d] rounded-lg px-3 text-sm text-white placeholder-gray-500 leading-5 focus:border-[#ff4655] outline-none"
                        placeholder="图片链接（可选）"
                        value={newLineupData[`${field.k}Img`]}
                        onChange={(e) => setNewLineupData({ ...newLineupData, [`${field.k}Img`]: e.target.value })}
                      />
                    )}

                    <textarea
                      className="w-full bg-[#0f1923] border border-[#2a323d] rounded-lg p-2 text-sm text-white placeholder-gray-500 h-16 resize-none overflow-y-auto focus:border-[#ff4655] outline-none"
                      placeholder="描述（可选）"
                      value={newLineupData[`${field.k}Desc`]}
                      onChange={(e) => setNewLineupData({ ...newLineupData, [`${field.k}Desc`]: e.target.value })}
                    />

                    {newLineupData[`${field.k}Img`] ? (
                      <div className="relative overflow-hidden rounded-lg border border-white/10 bg-[#0f1923] h-40">
                        <img
                          src={newLineupData[`${field.k}Img`]}
                          alt={`${field.l} 预览`}
                          className="w-full h-full object-cover"
                          onError={(e) => ((e.target as HTMLImageElement).style.display = 'none')}
                        />
                        {allowReticleEdit && getStagedImage(field.k)?.objectUrl === newLineupData[`${field.k}Img`] && (
                          <button
                            type="button"
                            onClick={() => handleStartReticleEdit(field.k)}
                            className="absolute bottom-2 right-2 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-black/70 hover:bg-black/85 border border-white/20 flex items-center gap-1"
                          >
                            <Icon name="Scissors" size={13} />
                            编辑图片
                          </button>
                        )}
                        {failedFields.includes(field.k) && (
                          <div className="absolute top-0 left-0 right-0 px-2 py-1 text-[11px] font-semibold text-white bg-red-600/90">
                            上传失败，草稿已保留，请重试保存
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="h-40 flex items-center justify-center text-xs text-gray-600 border border-dashed border-[#2a323d] rounded-lg bg-[#0f1923]">
                        暂无预览
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
          {mode === 'land' && newLineupData.agentName === '通用' && (
            <div className="px-5 pb-5">
              <div className="rounded-xl border border-[#f0c75e]/25 bg-[#1b1d1f] p-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold text-[#f0c75e]">推荐武器</span>
                  <span className="text-[11px] text-gray-500">可多选，选中的会显示在点位详情里</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {WEAPON_OPTIONS.map((weapon) => {
                    const picked = (newLineupData.weaponIds || []).includes(weapon.id);
                    return (
                      <button
                        key={weapon.id}
                        type="button"
                        onClick={() =>
                          setNewLineupData((prev) => {
                            const current = prev.weaponIds || [];
                            return {
                              ...prev,
                              weaponIds: picked ? current.filter((id) => id !== weapon.id) : [...current, weapon.id],
                            };
                          })
                        }
                        className={`rounded-lg border p-2 text-left transition-colors ${
                          picked ? 'border-[#f0c75e]/60 bg-[#f0c75e]/10' : 'border-white/10 bg-[#0f1923] hover:border-white/25'
                        }`}
                      >
                        <img
                          src={weapon.image}
                          alt={weapon.name}
                          loading="lazy"
                          decoding="async"
                          className="h-10 w-full object-contain"
                        />
                        <div className="mt-1 text-[11px] font-bold text-white">{weapon.name}</div>
                        <div className="text-[10px] text-gray-500 leading-tight">{weapon.trait}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        <div className="p-5 border-t border-[#1b1f2a] flex justify-end gap-3 bg-[#1f2326]/90">
          {onDelete && (
            <button
              type="button"
              onClick={onDelete}
              className="mr-auto px-4 py-2 rounded-lg border border-red-500/40 text-sm font-bold text-red-300 hover:bg-red-500/10 hover:text-red-200 transition-colors"
            >
              删除
            </button>
          )}
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg border border-[#2a323d] bg-[#0f1923] text-sm font-bold text-gray-200 hover:border-[#ff4655] hover:text-white hover:bg-white/5 transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleEditorSave}
            disabled={isSaving}
            className="px-6 py-2 rounded-lg text-sm font-bold text-white bg-gradient-to-r from-[#ff5b6b] to-[#ff3c4d] hover:from-[#ff6c7b] hover:to-[#ff4c5e] shadow-lg shadow-red-900/30 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSaving ? '保存中…' : '保存'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditorModal;
