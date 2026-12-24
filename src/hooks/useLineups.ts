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

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { fetchLineupsApi } from '../services/lineups';
import { fetchPointsApi } from '../services/points';
import { perfBytes, perfEnd, perfStart } from '../lib/perf';
import type { BaseLineup, LineupPoint } from '../types/lineup';

/** 缓存结构变更时改版本号，旧缓存自动作废 */
const CACHE_VERSION = 'v1';
const cacheKeyOf = (userId: string) => `valpoint:cache:points:${CACHE_VERSION}:${userId}`;

type PointsCache = {
  at: number;
  supported?: boolean;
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

const writeCache = (userId: string, lineups: BaseLineup[], points: LineupPoint[], supported: boolean): number => {
  try {
    const payload = JSON.stringify({ at: Date.now(), lineups, points, supported });
    localStorage.setItem(cacheKeyOf(userId), payload);
    return payload.length;
  } catch {
    return 0;
  }
};

export const useLineups = (mapNameZhToEn: Record<string, string>, account: string | null) => {
  const [lineups, setLineups] = useState<BaseLineup[]>([]);
  const [points, setPoints] = useState<LineupPoint[]>([]);
  /** 数据库是否已执行站位/落点升级脚本；未知时为 null */
  const [pointsSupported, setPointsSupported] = useState<boolean | null>(null);
  const activeAccount = useRef(account);
  const requestId = useRef(0);
  /** 首次数据尚未到位（无缓存）时为 true，用于首屏骨架屏 */
  const [isLoading, setIsLoading] = useState(true);

  const fetchLineups = useCallback(
    async (userId: string | null) => {
      if (!userId || userId !== activeAccount.current) return;
      const request = ++requestId.current;

      // 后台拉最新数据，回来后覆盖；失败时保留缓存，绝不清空已渲染内容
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

        if (request !== requestId.current) return;
        perfEnd('refresh:fetch', { lineups: list.length, points: pointResult.points.length });
        setLineups(list);
        setPoints(pointResult.points);
        setPointsSupported(pointResult.supported);

        perfStart('refresh:cacheWrite');
        const cacheBytes = writeCache(userId, list, pointResult.points, pointResult.supported);
        perfEnd('refresh:cacheWrite', { bytes: cacheBytes });
      } catch (e) {
        // 请求失败：保留缓存与当前界面，只记录错误，不白屏
        console.error('[lineups] 拉取最新点位失败，继续使用缓存', e);
      } finally {
        if (request === requestId.current) setIsLoading(false);
      }
    },
    [mapNameZhToEn],
  );

  // 切换账号时先替换旧数据，避免后续重置操作清空刚读出的缓存。
  useLayoutEffect(() => {
    activeAccount.current = account;
    perfStart('refresh:cacheRead');
    const cached = account ? readCache(account) : null;
    perfEnd('refresh:cacheRead', { hit: Boolean(cached), lineups: cached?.lineups.length ?? 0 });
    setLineups(cached?.lineups ?? []);
    setPoints(cached?.points ?? []);
    setPointsSupported(cached?.supported ?? null);
    setIsLoading(Boolean(account && !cached));
    return () => {
      activeAccount.current = null;
      requestId.current++;
    };
  }, [account]);

  useEffect(() => {
    void fetchLineups(account);
  }, [account, fetchLineups]);

  return { lineups, setLineups, fetchLineups, points, setPoints, pointsSupported, isLoading };
};
