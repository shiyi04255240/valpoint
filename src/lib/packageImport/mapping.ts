/**
 * packageImport/mapping - 规范字段表、路径映射与归一化校验
 *
 * - CANONICAL_FIELDS：本站统一字段（LineupJsonPayload 的路径形式），人工映射与 AI 建议都按它对齐。
 * - applyMapping：把任意来源的原始 JSON 按「规范路径 → 原始路径」映射成 LineupJsonPayload。
 * - normalizeCanonical：统一地图英文键 / 攻防 / 技能序号，并校验必需字段。
 */

import type { LineupJsonPayload } from '../lineupImport';
import type { LineupPosition } from '../../types/lineup';
import type { FieldMapping } from './types';
import { MAP_TRANSLATIONS } from '../../constants/maps';

export type CanonicalField = {
  path: string;
  label: string;
  required?: boolean;
};

export const CANONICAL_FIELDS: CanonicalField[] = [
  { path: 'title', label: '标题', required: true },
  { path: 'map_name', label: '地图', required: true },
  { path: 'agent_name', label: '特工', required: true },
  { path: 'side', label: '攻防', required: true },
  { path: 'ability_index', label: '技能序号（0-3）' },
  { path: 'agent_icon', label: '特工头像 URL' },
  { path: 'skill_icon', label: '技能图标 URL' },
  { path: 'agent_pos.lat', label: '站位坐标 lat', required: true },
  { path: 'agent_pos.lng', label: '站位坐标 lng', required: true },
  { path: 'skill_pos.lat', label: '落点坐标 lat', required: true },
  { path: 'skill_pos.lng', label: '落点坐标 lng', required: true },
  { path: 'stand_img', label: '站位图 URL' },
  { path: 'stand_desc', label: '站位说明' },
  { path: 'stand2_img', label: '站位图2 URL' },
  { path: 'stand2_desc', label: '站位说明2' },
  { path: 'aim_img', label: '瞄点图 URL' },
  { path: 'aim_desc', label: '瞄点说明' },
  { path: 'aim2_img', label: '瞄点图2 URL' },
  { path: 'aim2_desc', label: '瞄点说明2' },
  { path: 'land_img', label: '落点图 URL' },
  { path: 'land_desc', label: '落点说明' },
  { path: 'source_link', label: '来源链接' },
  { path: 'author_name', label: '作者名' },
  { path: 'author_avatar', label: '作者头像 URL' },
  { path: 'author_uid', label: '作者 UID' },
  { path: 'creator_id', label: '创建者 ID' },
  { path: 'user_id', label: '用户 ID' },
  { path: 'id', label: '原始 ID' },
];

export const REQUIRED_CANONICAL_PATHS = CANONICAL_FIELDS.filter((f) => f.required).map((f) => f.path);

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/** 读取点号路径（如 agent_pos.lat）；路径为空或不存在返回 undefined */
export const getAtPath = (raw: unknown, path: string): unknown => {
  if (!path) return undefined;
  const parts = path.replace(/^\$\.?/, '').split('.');
  let cur: unknown = raw;
  for (const part of parts) {
    if (cur === null || cur === undefined) return undefined;
    if (Array.isArray(cur)) {
      const index = Number(part);
      if (!Number.isInteger(index)) return undefined;
      cur = cur[index];
      continue;
    }
    if (typeof cur !== 'object') return undefined;
    cur = (cur as Record<string, unknown>)[part];
  }
  return cur;
};

export type FlatPath = { path: string; preview: string };

/** 把任意 JSON 展平成可选的候选字段路径（供人工映射下拉）；只取叶子，数组用 0/1 下标，深度上限 5 */
export const flattenPaths = (raw: unknown, maxDepth = 5, maxItems = 400): FlatPath[] => {
  const out: FlatPath[] = [];
  const walk = (value: unknown, prefix: string, depth: number) => {
    if (out.length >= maxItems) return;
    if (value === null || value === undefined) {
      if (prefix) out.push({ path: prefix, preview: 'null' });
      return;
    }
    if (Array.isArray(value)) {
      if (value.length === 0) {
        if (prefix) out.push({ path: prefix, preview: '[]' });
        return;
      }
      if (depth >= maxDepth) {
        out.push({ path: prefix, preview: `[${value.length} 项]` });
        return;
      }
      value.slice(0, 8).forEach((item, index) => walk(item, `${prefix}.${index}`, depth + 1));
      return;
    }
    if (typeof value === 'object') {
      const keys = Object.keys(value as Record<string, unknown>);
      if (keys.length === 0) {
        if (prefix) out.push({ path: prefix, preview: '{}' });
        return;
      }
      if (depth >= maxDepth) {
        out.push({ path: prefix, preview: `{${keys.length} 个字段}` });
        return;
      }
      keys.forEach((key) => walk((value as Record<string, unknown>)[key], prefix ? `${prefix}.${key}` : key, depth + 1));
      return;
    }
    const text = String(value);
    out.push({ path: prefix, preview: text.length > 40 ? `${text.slice(0, 40)}…` : text });
  };
  walk(raw, '', 0);
  return out.filter((item) => item.path.length > 0);
};

/** 顶层字段指纹：只取排序后的字段名做 FNV-1a 散列，同格式的包会得到同一个指纹 */
export const fingerprintOf = (raw: unknown): string => {
  const keys = isRecord(raw) ? Object.keys(raw).sort() : [];
  let hash = 0x811c9dc5;
  const text = keys.join('|');
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return `fp_${(hash >>> 0).toString(16)}_${keys.length}`;
};

/** 把原始 JSON 按 FieldMapping 组装成 LineupJsonPayload（未映射的字段留空） */
export const applyMapping = (raw: unknown, mapping: FieldMapping): LineupJsonPayload => {
  const target: Record<string, unknown> = {};
  Object.entries(mapping).forEach(([canonicalPath, sourcePath]) => {
    if (!canonicalPath || !sourcePath) return;
    const value = getAtPath(raw, sourcePath);
    if (value === undefined) return;
    const parts = canonicalPath.split('.');
    let cur = target;
    parts.forEach((part, index) => {
      if (index === parts.length - 1) {
        cur[part] = value;
      } else {
        if (!isRecord(cur[part])) cur[part] = {};
        cur = cur[part] as Record<string, unknown>;
      }
    });
  });
  return normalizeCanonical(target);
};

/** 把中文地图名统一成英文键（库里 map_name 存英文） */
export const toEnglishMapName = (raw: string): string => {
  const value = (raw || '').trim();
  if (!value) return value;
  if (Object.prototype.hasOwnProperty.call(MAP_TRANSLATIONS, value)) return value;
  const hit = Object.entries(MAP_TRANSLATIONS).find(([, zh]) => zh === value);
  return hit ? hit[0] : value;
};

const toPosition = (value: unknown): LineupPosition | null => {
  if (!isRecord(value)) return null;
  const lat = typeof value.lat === 'number' ? value.lat : Number(value.lat);
  const lng = typeof value.lng === 'number' ? value.lng : Number(value.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return { lat, lng };
};

const str = (value: unknown): string | null => {
  if (value === null || value === undefined) return null;
  const text = String(value).trim();
  return text.length ? text : null;
};

/** 归一化 + 校验：必需字段缺失/坐标无效时抛错；通过则返回干净的 LineupJsonPayload */
export const normalizeCanonical = (input: unknown): LineupJsonPayload => {
  if (!isRecord(input)) throw new Error('点位包 JSON 不是对象');
  const mapName = toEnglishMapName(str(input.map_name) ?? '');
  const agentName = str(input.agent_name) ?? '';
  const sideRaw = str(input.side)?.toLowerCase() ?? '';
  const side = sideRaw === 'defense' ? 'defense' : sideRaw === 'attack' ? 'attack' : '';
  const agentPos = toPosition(input.agent_pos);
  const skillPos = toPosition(input.skill_pos);

  const missing: string[] = [];
  if (!mapName) missing.push('地图');
  if (!agentName) missing.push('特工');
  if (!side) missing.push('攻防');
  if (!agentPos) missing.push('站位坐标');
  if (!skillPos) missing.push('落点坐标');
  if (missing.length) throw new Error(`点位包缺少必需字段：${missing.join('、')}`);

  const abilityRaw = input.ability_index;
  const abilityNumber = abilityRaw === null || abilityRaw === undefined || abilityRaw === '' ? NaN : Number(abilityRaw);
  const abilityIndex = Number.isFinite(abilityNumber) ? abilityNumber : null;

  const payload: LineupJsonPayload = {
    id: str(input.id) ?? '',
    user_id: str(input.user_id),
    title: str(input.title) ?? `${agentName} · ${mapName}`,
    map_name: mapName,
    agent_name: agentName,
    agent_icon: str(input.agent_icon),
    skill_icon: str(input.skill_icon),
    side,
    ability_index: abilityIndex,
    agent_pos: agentPos,
    skill_pos: skillPos,
    stand_img: str(input.stand_img),
    stand_desc: str(input.stand_desc),
    stand2_img: str(input.stand2_img),
    stand2_desc: str(input.stand2_desc),
    aim_img: str(input.aim_img),
    aim_desc: str(input.aim_desc),
    aim2_img: str(input.aim2_img),
    aim2_desc: str(input.aim2_desc),
    land_img: str(input.land_img),
    land_desc: str(input.land_desc),
    source_link: str(input.source_link),
    cloned_from: str(input.cloned_from),
    author_name: str(input.author_name),
    author_avatar: str(input.author_avatar),
    author_uid: str(input.author_uid),
    creator_id: str(input.creator_id),
  };

  return payload;
};
