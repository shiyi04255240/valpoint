/**
 * upstreamLineupImport - 上游主网站点位包导入
 *
 * 上游主网站导出的点位包只有一个 JSON：站位的 agent_pos、落点的 skill_pos、
 * 站位图 stand_img、技能落点图 land_img、瞄点图 aim_img/aim2_img。
 * 本站把「站位」「落点」存成两条 valorant_points，再用一条 valorant_lineups
 * 把两者连起来（连线本身还冗余保存两端坐标与图文）。
 *
 * 这里负责：解析包 → 上传图片 → 映射为 站位 / 落点 / 连线 三条 payload → 入库。
 */

import { unzipSync, strFromU8 } from 'fflate';
import { uploadImage, isImageBedConfigComplete } from './imageBed';
import { ImageBedConfig } from '../types/imageBed';
import {
  BaseLineup,
  LineupDbPayload,
  LineupPosition,
  LineupSide,
  PointDbPayload,
} from '../types/lineup';
import { LOCAL_AGENTS } from '../data/localAgents';
import { MAP_TRANSLATIONS } from '../constants/maps';
import { getAbilityIcon } from '../utils/abilityIcons';
import { generateUniqueTitle } from '../features/lineups/lineupHelpers';
import { saveImportedPointPackageApi } from '../services/points';
import type { LineupJsonPayload, ImportProgress } from './lineupImport';

export type UpstreamPackageImages = Partial<
  Record<'stand_img' | 'stand2_img' | 'aim_img' | 'aim2_img' | 'land_img', string>
>;

export type ConvertedPackage = {
  stand: PointDbPayload;
  land: PointDbPayload;
  link: LineupDbPayload;
};

export type UpstreamImportResult = {
  success: boolean;
  errorMessage?: string;
  failedImages: string[];
  created?: { standId: string; landId: string; lineupId: string };
};

const IMAGE_SLOTS: { field: keyof UpstreamPackageImages; fileName: string }[] = [
  { field: 'stand_img', fileName: '站位图.webp' },
  { field: 'stand2_img', fileName: '站位图2.webp' },
  { field: 'aim_img', fileName: '瞄点图.webp' },
  { field: 'aim2_img', fileName: '瞄点图2.webp' },
  { field: 'land_img', fileName: '技能落点图.webp' },
];

/** 本站库里 map_name 存英文名；上游包可能给中文名，这里统一成英文 */
const toEnglishMapName = (raw: string): string => {
  if (!raw) return raw;
  if (Object.prototype.hasOwnProperty.call(MAP_TRANSLATIONS, raw)) return raw;
  const hit = Object.entries(MAP_TRANSLATIONS).find(([, zh]) => zh === raw);
  return hit ? hit[0] : raw;
};

const normalizeSide = (raw: string): LineupSide => (raw === 'defense' ? 'defense' : 'attack');

const isValidPosition = (pos: LineupPosition | null | undefined): pos is LineupPosition =>
  !!pos && Number.isFinite(pos.lat) && Number.isFinite(pos.lng);

const resolveLocalSkillIcon = (agentName: string, abilityIndex: number | null): string | null => {
  if (abilityIndex === null || abilityIndex === undefined) return null;
  const agent = LOCAL_AGENTS.find((item) => item.displayName === agentName);
  if (!agent) return null;
  return getAbilityIcon(agent, abilityIndex) || null;
};

/**
 * 纯函数：把上游包 JSON + 已上传图片 URL 映射成本站三条 payload。
 * - 站位：agent_pos → pos，stand_img/stand_desc、stand2_* 归站位，ability_index 为 null（不挂技能）
 * - 落点：skill_pos → pos，land_img/land_desc 归落点，继承 ability_index 与本地技能图标
 * - 连线：上游没有连线数据 → 新建一条把站位、落点连起来的连线；
 *   瞄点图/瞄点说明（aim_* / aim2_*）没有自己的表，挂在连线上。
 */
export const convertPackageToSitePayloads = (
  pkg: LineupJsonPayload,
  images: UpstreamPackageImages,
  opts: { userId: string; title: string },
): ConvertedPackage => {
  if (!isValidPosition(pkg.agent_pos) || !isValidPosition(pkg.skill_pos)) {
    throw new Error('点位包缺少有效的站位/落点坐标（agent_pos / skill_pos）');
  }

  const mapName = toEnglishMapName(pkg.map_name);
  const side = normalizeSide(pkg.side);
  const now = new Date().toISOString();
  const agentIcon = pkg.agent_icon ?? null;
  const skillIcon = resolveLocalSkillIcon(pkg.agent_name, pkg.ability_index) ?? pkg.skill_icon ?? null;

  const stand: PointDbPayload = {
    user_id: opts.userId,
    kind: 'stand',
    map_name: mapName,
    agent_name: pkg.agent_name,
    agent_icon: agentIcon,
    side,
    ability_index: null,
    skill_icon: null,
    pos: { lat: pkg.agent_pos.lat, lng: pkg.agent_pos.lng },
    title: `${opts.title} · 站位`,
    label: null,
    stand_img: images.stand_img ?? '',
    stand_desc: pkg.stand_desc ?? '',
    stand2_img: images.stand2_img ?? '',
    stand2_desc: pkg.stand2_desc ?? '',
    weapon_ids: [],
  };

  const land: PointDbPayload = {
    user_id: opts.userId,
    kind: 'land',
    map_name: mapName,
    agent_name: pkg.agent_name,
    agent_icon: agentIcon,
    side,
    ability_index: pkg.ability_index ?? null,
    skill_icon: skillIcon,
    pos: { lat: pkg.skill_pos.lat, lng: pkg.skill_pos.lng },
    title: `${opts.title} · 落点`,
    label: null,
    land_img: images.land_img ?? '',
    land_desc: pkg.land_desc ?? '',
    weapon_ids: [],
  };

  const link: LineupDbPayload = {
    title: opts.title,
    map_name: mapName,
    agent_name: pkg.agent_name,
    agent_icon: agentIcon,
    skill_icon: skillIcon,
    side,
    ability_index: pkg.ability_index ?? null,
    agent_pos: stand.pos,
    skill_pos: land.pos,
    stand_img: stand.stand_img ?? '',
    stand_desc: pkg.stand_desc ?? '',
    stand2_img: stand.stand2_img ?? '',
    stand2_desc: pkg.stand2_desc ?? '',
    aim_img: images.aim_img ?? '',
    aim_desc: pkg.aim_desc ?? '',
    aim2_img: images.aim2_img ?? '',
    aim2_desc: pkg.aim2_desc ?? '',
    land_img: land.land_img ?? '',
    land_desc: pkg.land_desc ?? '',
    source_link: pkg.source_link ?? '',
    author_name: pkg.author_name ?? null,
    author_avatar: pkg.author_avatar ?? null,
    author_uid: pkg.author_uid ?? null,
    creator_id: pkg.creator_id ?? null,
    cloned_from: pkg.id,
    user_id: opts.userId,
    is_jump: false,
    weapon_ids: [],
    created_at: now,
  };

  return { stand, land, link };
};

const findImageEntry = (files: Record<string, Uint8Array>, fileName: string): Uint8Array | undefined => {
  const key = Object.keys(files).find((name) => name === fileName || name.endsWith('/' + fileName));
  return key ? files[key] : undefined;
};

/**
 * 上游点位包导入：读 ZIP → 上传 5 张图（缺的不强求）→ 转换 → 落库（站位、落点、连线）。
 * 写库失败时由 saveImportedPointPackageApi 回滚已插入的点位。
 */
export const importUpstreamPackageFromZip = async (
  zipFile: File,
  config: ImageBedConfig,
  userId: string,
  existingLineups: BaseLineup[],
  onProgress?: (progress: ImportProgress) => void,
): Promise<UpstreamImportResult> => {
  const failedImages: string[] = [];

  if (!isImageBedConfigComplete(config)) {
    return { success: false, errorMessage: '请先配置图床，才能导入点位', failedImages: [] };
  }

  try {
    onProgress?.({ status: 'reading', uploadedCount: 0, totalImages: 0 });
    const zipData = new Uint8Array(await zipFile.arrayBuffer());
    const unzipped = unzipSync(zipData);

    const jsonFileName = Object.keys(unzipped).find((name) => name.endsWith('.json'));
    if (!jsonFileName) {
      return { success: false, errorMessage: 'ZIP 文件中未找到 JSON 元数据', failedImages: [] };
    }
    const pkg: LineupJsonPayload = JSON.parse(strFromU8(unzipped[jsonFileName]));

    const images: UpstreamPackageImages = {};
    const totalImages = IMAGE_SLOTS.filter((slot) => findImageEntry(unzipped, slot.fileName)).length;
    let uploadedCount = 0;

    for (const slot of IMAGE_SLOTS) {
      const data = findImageEntry(unzipped, slot.fileName);
      if (!data) continue;
      onProgress?.({
        status: 'uploading',
        currentImage: slot.field,
        uploadedCount,
        totalImages,
      });
      try {
        const buffer = data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer;
        const file = new File([new Blob([buffer], { type: 'image/webp' })], `${slot.field}.webp`, {
          type: 'image/webp',
        });
        const result = await uploadImage(file, config);
        images[slot.field] = result.url;
      } catch (error) {
        console.error(`Failed to upload ${slot.field}:`, error);
        failedImages.push(slot.field);
      }
      uploadedCount += 1;
    }

    const title = generateUniqueTitle(pkg.title, existingLineups, pkg.agent_name);
    const converted = convertPackageToSitePayloads(pkg, images, { userId, title });

    onProgress?.({ status: 'uploading', uploadedCount, totalImages, currentImage: undefined });
    const created = await saveImportedPointPackageApi(converted);

    onProgress?.({ status: 'done', uploadedCount, totalImages });
    return { success: true, failedImages, created };
  } catch (error) {
    const message = error instanceof Error ? error.message : '导入失败';
    onProgress?.({ status: 'error', uploadedCount: 0, totalImages: 0, errorMessage: message });
    return { success: false, errorMessage: message, failedImages };
  }
};
