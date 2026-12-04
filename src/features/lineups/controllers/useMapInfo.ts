/**
 * useMapInfo - 点位地图Info
 *
 * 职责：
 * - 封装点位地图Info相关的状态与副作用。
 * - 对外提供稳定的接口与回调。
 * - 处理订阅、清理或缓存等生命周期细节。
 */

import { useMemo } from 'react';
import { CUSTOM_MAP_URLS, MAP_TRANSLATIONS } from '../../../constants/maps';
import { ActiveTab } from '../../../types/app';
import { MapOption, SharedLineup } from '../../../types/lineup';

type MapSide = 'all' | 'attack' | 'defense';

type MapInfoParams = {
  selectedMap: MapOption | null;
  selectedSide: MapSide;
};

export function useMapInfo({ selectedMap, selectedSide }: MapInfoParams) {
  const mapNameZhToEn = useMemo<Record<string, string>>(() => {
    const reverse: Record<string, string> = {};
    Object.entries(MAP_TRANSLATIONS).forEach(([en, zh]) => {
      reverse[zh] = en;
    });
    return reverse;
  }, []);

  const getMapDisplayName = (apiMapName: string) => MAP_TRANSLATIONS[apiMapName] || apiMapName;

  const getMapEnglishName = (displayName: string) =>
    Object.keys(MAP_TRANSLATIONS).find((key) => MAP_TRANSLATIONS[key] === displayName) || displayName;

  const getMapUrl = (): string | null => {
    if (!selectedMap) return null;
    // 名字与背景图必须来自同一份判定：先按英文 key 查，查不到再按中文名反查，
    // 避免「切到某张地图时标题是 A、背景却是封面图/上一张图」的不同步。
    const urls = CUSTOM_MAP_URLS as Record<string, { attack: string; defense: string }>;
    const byEnglish = urls[selectedMap.displayName];
    const englishKey = Object.keys(MAP_TRANSLATIONS).find((en) => MAP_TRANSLATIONS[en] === selectedMap.displayName);
    const byChinese = englishKey ? urls[englishKey] : undefined;
    const config = byEnglish || byChinese;
    if (!config) {
      if (import.meta.env.DEV) {
        console.warn('[map] 该地图没有 SVG 配置，将回退到封面图', selectedMap.displayName);
      }
      return selectedMap.displayIcon || null;
    }
    return selectedSide === 'defense' ? config.defense : config.attack;
  };

  const getMapCoverUrl = () => {
    return selectedMap?.displayIcon || getMapUrl() || null;
  };

  return {
    mapNameZhToEn,
    getMapDisplayName,
    getMapEnglishName,
    getMapUrl,
    getMapCoverUrl,
  };
}
