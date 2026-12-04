/**
 * recommendedWeapons - 穿墙点位推荐武器数据
 *
 * 职责：
 * - 以「纯数据」描述可推荐的武器（名称、图片、特性、是否默认首选）。
 * - 新增武器时只改这一处，组件与页面不用动。
 */

export type WeaponOption = {
  /** 稳定 id，写入点位数据用；改动会导致老数据对不上 */
  id: string;
  name: string;
  /** 本地图片路径 */
  image: string;
  /** 一句话特性说明 */
  trait: string;
  /** 是否作为默认首选推荐 */
  primary?: boolean;
};

export const WEAPON_OPTIONS: WeaponOption[] = [
  {
    id: 'odin',
    name: '奥丁',
    image: '/weapons/odin.png',
    trait: '高穿透 · 弹链压制，穿箱续航最好',
    primary: true,
  },
  {
    id: 'guardian',
    name: '戍卫',
    image: '/weapons/guardian.png',
    trait: '高穿透 · 单发精准，中远距离稳定',
  },
  {
    id: 'ares',
    name: '战神',
    image: '/weapons/ares.png',
    trait: '高穿透 · 速射近战，贴脸穿透效率高',
  },
];

export const weaponById = (id: string): WeaponOption | undefined => WEAPON_OPTIONS.find((w) => w.id === id);

/** 把 id 列表解析成武器对象列表（过滤未知 id，保持顺序） */
export const resolveWeapons = (ids: string[] | undefined | null): WeaponOption[] =>
  (ids || []).map((id) => weaponById(id)).filter((w): w is WeaponOption => !!w);
