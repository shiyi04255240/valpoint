/**
 * packageImport/adapters - 内置来源适配器
 *
 * - valpoint-upstream：上游主网站导出的点位包（author_uid = VALPOINT，无 user_id/creator_id）
 * - valpoint-site：本站导出的点位包（带 user_id / creator_id）
 * 两者都走同一套 normalizeCanonical，保证站内数据域一致。
 */

import type { PointSourceAdapter } from './types';
import { normalizeCanonical } from './mapping';

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

const coordinateLike = (v: unknown): boolean => isRecord(v) && 'lat' in v && 'lng' in v;

export const upstreamAdapter: PointSourceAdapter = {
  id: 'valpoint-upstream',
  label: '上游主网站点位包',
  kind: 'builtin',
  description: 'author_uid=VALPOINT、无 user_id/creator_id；保留 agent_pos / skill_pos 与 5 张图',
  sniff: (raw) => {
    if (!isRecord(raw)) return 0;
    let score = 0;
    if (coordinateLike(raw.agent_pos) || coordinateLike(raw.skill_pos)) score += 60;
    if (raw.author_uid === 'VALPOINT') score += 25;
    if (!('user_id' in raw) && !('creator_id' in raw)) score += 10;
    if (typeof raw.title === 'string' && raw.title.includes(' → ')) score -= 15;
    return Math.max(0, Math.min(100, score));
  },
  parse: (raw) => normalizeCanonical(raw),
};

export const siteAdapter: PointSourceAdapter = {
  id: 'valpoint-site',
  label: '本站导出点位包',
  kind: 'builtin',
  description: '带 user_id / creator_id 的本站点位包',
  sniff: (raw) => {
    if (!isRecord(raw)) return 0;
    let score = 0;
    if (coordinateLike(raw.agent_pos) || coordinateLike(raw.skill_pos)) score += 60;
    if (raw.user_id || raw.creator_id) score += 25;
    if (raw.author_uid === 'VALPOINT') score -= 20;
    return Math.max(0, Math.min(100, score));
  },
  parse: (raw) => normalizeCanonical(raw),
};
