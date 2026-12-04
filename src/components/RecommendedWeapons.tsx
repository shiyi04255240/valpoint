/**
 * RecommendedWeapons - 穿墙点位通用角色的「推荐武器」卡片
 *
 * 职责：
 * - 展示某个穿墙点位**已选中**的推荐武器（数据来自点位自身的 weaponIds）。
 * - 版式对齐 shunttou.games 详情页的「所有英雄通用 / 推荐武器」卡片。
 * - 只读：选择由编辑面板完成；未选择任何武器时不渲染。
 */

import React from 'react';
import Icon from './Icon';
import { resolveWeapons } from '../data/recommendedWeapons';

type Props = {
  /** 点位已选中的武器 id 列表 */
  weaponIds?: string[] | null;
  className?: string;
};

const RecommendedWeapons: React.FC<Props> = ({ weaponIds, className = '' }) => {
  const weapons = resolveWeapons(weaponIds);
  if (weapons.length === 0) return null;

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
        {weapons.map((weapon) => (
          <li
            key={weapon.id}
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
    </section>
  );
};

export default RecommendedWeapons;
