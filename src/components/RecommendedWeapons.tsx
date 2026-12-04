/**
 * RecommendedWeapons - 穿墙点位通用角色的「推荐武器」卡片
 *
 * 职责：
 * - 在点位详情（查看）与点位编辑面板中展示通用角色适用的三把高穿透武器。
 * - 版式对齐 shunttou.games 详情页的「所有英雄通用 / 推荐武器」卡片。
 * - 仅当点位所属角色为「通用」时由调用方渲染。
 */

import React from 'react';
import Icon from './Icon';

export type RecommendedWeapon = {
  /** 武器名 */
  name: string;
  /** 一句话特性说明 */
  trait: string;
  /** 本地图片路径 */
  image: string;
  /** 是否标为首选 */
  primary?: boolean;
};

/** 穿墙点位推荐武器：三把穿透型武器，奥丁弹链最稳、戍卫中距离最准、战神近距离压制最强 */
export const WALLBANG_WEAPONS: RecommendedWeapon[] = [
  {
    name: '奥丁',
    trait: '高穿透 · 弹链压制，穿箱续航最好',
    image: '/weapons/odin.png',
    primary: true,
  },
  {
    name: '戍卫',
    trait: '高穿透 · 单发精准，中远距离稳定',
    image: '/weapons/guardian.png',
  },
  {
    name: '战神',
    trait: '高穿透 · 速射近战，贴脸穿透效率高',
    image: '/weapons/ares.png',
  },
];

type Props = {
  /** 是否显示（默认 true，调用方用角色名判断） */
  visible?: boolean;
  className?: string;
};

const RecommendedWeapons: React.FC<Props> = ({ visible = true, className = '' }) => {
  if (!visible) return null;

  return (
    <section
      className={`rounded-xl border border-[#f0c75e]/25 bg-gradient-to-b from-[#2a2317] to-[#1b1d1f] p-3 ${className}`}
      aria-label="推荐武器"
    >
      <div className="flex items-center gap-2 mb-2">
        <span className="w-7 h-7 rounded-lg bg-[#f0c75e]/15 border border-[#f0c75e]/30 flex items-center justify-center">
          <Icon name="Crosshair" size={15} className="text-[#f0c75e]" />
        </span>
        <div className="leading-tight">
          <div className="text-[11px] text-[#f0c75e]/80 font-bold">所有英雄通用</div>
          <div className="text-sm font-black text-white">推荐武器</div>
        </div>
      </div>

      <ul className="space-y-2">
        {WALLBANG_WEAPONS.map((weapon) => (
          <li
            key={weapon.name}
            className="relative flex items-center gap-3 rounded-lg border border-white/10 bg-[#0f1923]/70 px-3 py-2"
          >
            <img
              src={weapon.image}
              alt={weapon.name}
              loading="lazy"
              decoding="async"
              className="w-20 h-12 object-contain shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-bold text-white leading-tight">{weapon.name}</div>
              <div className="text-[11px] text-gray-400 leading-snug truncate">{weapon.trait}</div>
            </div>
            {weapon.primary && (
              <span className="shrink-0 text-[11px] font-bold px-2 py-0.5 rounded bg-[#f0c75e]/15 text-[#f0c75e] border border-[#f0c75e]/30">
                首选
              </span>
            )}
          </li>
        ))}
      </ul>

      <p className="mt-2 text-[11px] leading-relaxed text-gray-500">
        穿墙点位看重穿透后的伤害保留，以上三把为通用选择；具体点位按距离与连发习惯取用。
      </p>
    </section>
  );
};

export default RecommendedWeapons;
