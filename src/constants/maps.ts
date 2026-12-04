/**
 * maps - 地图
 *
 * 职责：
 * - 集中管理地图相关的配置与常量。
 * - 为其他模块提供统一的参数来源。
 * - 支持不同环境或场景的可配置性。
 */

import type { MapPoolStatus } from '../types/lineup';

export const CUSTOM_MAP_URLS = {
  Ascent: {
    attack: "/maps/attack/attack-ascent.svg",
    defense: "/maps/defense/defense-ascent.svg",
  },
  Breeze: {
    attack: "/maps/attack/attack-breeze.svg",
    defense: "/maps/defense/defense-breeze.svg",
  },
  Sunset: {
    attack: "/maps/attack/attack-sunset.svg",
    defense: "/maps/defense/defense-sunset.svg",
  },
  Icebox: {
    attack: "/maps/attack/attack-icebox.svg",
    defense: "/maps/defense/defense-icebox.svg",
  },
  Pearl: {
    attack: "/maps/attack/attack-pearl.svg",
    defense: "/maps/defense/defense-pearl.svg",
  },
  Bind: {
    attack: "/maps/attack/attack-bind.svg",
    defense: "/maps/defense/defense-bind.svg",
  },
  Lotus: {
    attack: "/maps/attack/attack-lotus.svg",
    defense: "/maps/defense/defense-lotus.svg",
  },
  Fracture: {
    attack: "/maps/attack/attack-fracture.svg",
    defense: "/maps/defense/defense-fracture.svg",
  },
  Haven: {
    attack: "/maps/attack/attack-haven.svg",
    defense: "/maps/defense/defense-haven.svg",
  },
  Split: {
    attack: "/maps/attack/attack-split.svg",
    defense: "/maps/defense/defense-split.svg",
  },
  Abyss: {
    attack: "/maps/attack/attack-abyss.svg",
    defense: "/maps/defense/defense-abyss.svg",
  },
  Corrode: {
    attack: "/maps/attack/attack-corrode.svg",
    defense: "/maps/defense/defense-corrode.svg",
  },
  Summit: {
    attack: "/maps/attack/attack-summit.svg",
    defense: "/maps/defense/defense-summit.svg",
  },
};

export const MAP_TRANSLATIONS: Record<string, string> = {
  Ascent: "亚海悬城",
  Bind: "源工重镇",
  Breeze: "微风岛屿",
  Fracture: "裂变峡谷",
  Haven: "隐世修所",
  Icebox: "森寒冬港",
  Lotus: "莲华古城",
  Pearl: "深海明珠",
  Split: "霓虹町",
  Sunset: "日落之城",
  Abyss: "幽邃地窟",
  Corrode: "盐海矿镇",
  Summit: "天枢云阙",
};
/** 英文地图名 -> 中文显示名（未收录则原样返回） */
export const translateMapName = (en: string): string => MAP_TRANSLATIONS[en] || en;

/** 中文显示名 -> 英文地图名（未收录则原样返回） */
export const mapNameToEnglish = (displayName: string): string =>
  Object.keys(MAP_TRANSLATIONS).find((key) => MAP_TRANSLATIONS[key] === displayName) || displayName;

/** 地图池状态角标：状态 -> 显示文字、背景色 */
export const POOL_STATUS_CONFIG: Record<MapPoolStatus, { label: string; className: string }> = {
  'in-pool': { label: '在池', className: 'bg-emerald-500/90' },
  'returning': { label: '回归', className: 'bg-blue-500/90' },
  'rotated-out': { label: '轮出', className: 'bg-red-500/90' },
  'new': { label: '新增', className: 'bg-violet-600/90' },
};