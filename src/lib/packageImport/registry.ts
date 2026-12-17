/**
 * packageImport/registry - 适配器注册表 + 人工规则（ImportProfile）存取
 *
 * registry = [siteAdapter, upstreamAdapter] + 本地保存的人工规则（profile:<id>）
 * detectAdapterList(raw) 返回按得分排序的候选；得分 >= 60 才认为是"认出来的格式"。
 */

import { siteAdapter, upstreamAdapter } from './adapters';
import { applyMapping, fingerprintOf } from './mapping';
import type { AdapterMatch, FieldMapping, ImportProfile, PointSourceAdapter } from './types';

export const ADAPTER_ACCEPT_SCORE = 60;
const PROFILE_KEY = 'valpoint_package_import_profiles_v1';

const BUILTIN_ADAPTERS: PointSourceAdapter[] = [siteAdapter, upstreamAdapter];

export const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/** localStorage 里保存的人工解析规则（读取失败时按无规则处理） */
export const loadProfiles = (): ImportProfile[] => {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ImportProfile =>
        isRecord(item) && typeof item.id === 'string' && typeof item.fingerprint === 'string' && isRecord(item.mapping),
    );
  } catch {
    return [];
  }
};

export const persistProfiles = (profiles: ImportProfile[]): void => {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profiles));
};

export const saveProfile = (name: string, raw: unknown, mapping: FieldMapping): ImportProfile => {
  const profiles = loadProfiles();
  const fingerprint = fingerprintOf(raw);
  const existing = profiles.find((p) => p.fingerprint === fingerprint);
  const record: ImportProfile = {
    id: existing?.id ?? `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    name: name.trim() || '人工映射规则',
    fingerprint,
    mapping,
    createdAt: existing?.createdAt ?? new Date().toISOString(),
  };
  const next = existing ? profiles.map((p) => (p.id === record.id ? record : p)) : [...profiles, record];
  persistProfiles(next);
  return record;
};

export const removeProfile = (id: string): void => {
  persistProfiles(loadProfiles().filter((p) => p.id !== id));
};

const makeProfileAdapter = (profile: ImportProfile): PointSourceAdapter => ({
  id: `profile:${profile.id}`,
  label: `人工规则：${profile.name}`,
  kind: 'profile',
  description: '由人工字段映射保存的解析规则（按顶层字段指纹匹配）',
  sniff: (raw) => (fingerprintOf(raw) === profile.fingerprint ? 95 : 0),
  parse: (raw) => applyMapping(raw, profile.mapping),
});

/** 当前可用的全部适配器：内置 2 个 + 本地保存的人工规则 */
export const listAdapters = (): PointSourceAdapter[] => [
  ...BUILTIN_ADAPTERS,
  ...loadProfiles().map(makeProfileAdapter),
];

/** 所有得分 > 0 的适配器，按分数从高到低排序 */
export const detectAdapters = (raw: unknown): AdapterMatch[] =>
  listAdapters()
    .map((adapter) => {
      let score = 0;
      try {
        score = adapter.sniff(raw);
      } catch {
        score = 0;
      }
      return { adapter, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

/** 最高分且达到阈值 → 视为自动识别成功；否则返回 null（未知格式） */
export const detectAdapter = (raw: unknown): AdapterMatch | null => {
  const matches = detectAdapters(raw);
  if (!matches.length) return null;
  return matches[0].score >= ADAPTER_ACCEPT_SCORE ? matches[0] : null;
};

export const adapterFromMapping = (
  raw: unknown,
  mapping: FieldMapping,
  meta: { id: string; label: string; kind: 'profile' | 'ai' },
): PointSourceAdapter => ({
  ...meta,
  sniff: () => 0,
  parse: () => applyMapping(raw, mapping),
});
