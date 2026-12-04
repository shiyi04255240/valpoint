/**
 * useLineups - 点位
 *
 * 职责：
 * - 封装点位相关的状态与副作用。
 * - 对外提供稳定的接口与回调。
 * - 处理订阅、清理或缓存等生命周期细节。
 *
 * 个人库的站位 / 落点与点位（连线）一起加载，任何刷新点位的地方都会同时刷新它们。
 * 首屏走「本地缓存先上屏 + 后台刷新覆盖」，网络往返不再挡住地图渲染。
 */

import { useCallback, useRef, useState } from 'react';
import { fetchLineupsApi } from '../services/lineups';
import { fetchPointsApi } from '../services/points';
import { perfBytes, perfEnd, perfStart } from '../lib/perf';
import { BaseLineup, LineupPoint } from '../types/lineup';

/** 缓存结构变更时改版本号，旧缓存自动作废 */
const CACHE_VERSION = 'v1';
const cacheKeyOf = (userId: string) => `valpoint:cache:points:${CACHE_VERSION}:${userId}`;

type PointsCache = {
  at: number;
  lineups: BaseLineup[];
  points: LineupPoint[];
};

const readCache = (userId: string): PointsCache | null => {
  try {
    const raw = localStorage.getItem(cacheKeyOf(userId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PointsCache;
    if (!Array.isArray(parsed.lineups) || !Array.isArray(parsed.points)) return null;
    return parsed;
  } catch {
    return null;
  }
};

const writeCache = (userId: string, lineups: BaseLineup[], points: LineupPoint[]): number => {
  try {
    const payload = JSON.stringify({ at: Date.now(), lineups, points });
    localStorage.setItem(cacheKeyOf(userId), payload);
    return payload.length;
  } catch {
    return 0;
  }
};

export const useLineups = (mapNameZhToEn: Record<string, string>) => {
  const [lineups, setLineups] = useState<BaseLineup[]>([]);
  const [points, setPoints] = useState<LineupPoint[]>([]);
  /** 数据库是否已执行站位/落点升级脚本；未知时为 null */
  const [pointsSupported, setPointsSupported] = useState<boolean | null>(null);
  /** 本轮会话是否已经用缓存预热过，避免每次刷新都覆盖用户当前状态 */
  const hydratedRef = useRef(false);
  /** 首次数据尚未到位（无缓存）时为 true，用于首屏骨架屏 */
  const [isLoading, setIsLoading] = useState(true);

  const fetchLineups = useCallback(
    async (userId: string | null) => {
      if (!userId) {
        setIsLoading(false);
        return;
      }

      // 1) 缓存先上屏：命中即渲染，不等网络（同时说明首屏已有内容，不必再显示骨架）
      if (!hydratedRef.current) {
        hydratedRef.current = true;
        perfStart('refresh:cacheRead');
        const cached = readCache(userId);
        if (cached) {
          setLineups(cached.lineups);
          setPoints(cached.points);
          setPointsSupported(true);
          setIsLoading(false);
          perfEnd('refresh:cacheRead', {
            lineups: cached.lineups.length,
            points: cached.points.length,
            ageMinutes: Math.round((Date.now() - cached.at) / 60000),
          });
        } else {
          perfEnd('refresh:cacheRead', { hit: false });
        }
      }

      // 2) 后台拉最新数据，回来后覆盖；失败时保留缓存，绝不清空已渲染内容
      try {
        perfStart('refresh:fetch');
      perfStart('refresh:lineups');
      const lineupsPromise = fetchLineupsApi(userId, mapNameZhToEn).then((list) => {
        perfEnd('refresh:lineups', { table: 'valorant_lineups', rows: list.length, ...(perfBytes('valorant_lineups') ?? {}) });
        return list;
      });

      perfStart('refresh:points');
      const pointsPromise = fetchPointsApi(userId, mapNameZhToEn).then((result) => {
        perfEnd('refresh:points', { table: 'valorant_points', rows: result.points.length, ...(perfBytes('valorant_points') ?? {}) });
        return result;
      });

      const [list, pointResult] = await Promise.all([lineupsPromise, pointsPromise]);

      perfEnd('refresh:fetch', { lineups: list.length, points: pointResult.points.length });
      setLineups(list);
      setPoints(pointResult.points);
      setPointsSupported(pointResult.supported);

        perfStart('refresh:cacheWrite');
        const cacheBytes = writeCache(userId, list, pointResult.points);
        perfEnd('refresh:cacheWrite', { bytes: cacheBytes });
      } catch (e) {
        // 请求失败：保留缓存与当前界面，只记录错误，不白屏
        console.error('[lineups] 拉取最新点位失败，继续使用缓存', e);
      } finally {
        setIsLoading(false);
      }
    },
    [mapNameZhToEn],
  );

  return { lineups, setLineups, fetchLineups, points, setPoints, pointsSupported, isLoading };
};
