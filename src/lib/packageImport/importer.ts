/**
 * packageImport/importer - ZIP 读取、图片提取、上传与落库（带失败回滚）
 *
 * 流程：先纯内存解析、校验（不写任何东西）→ 上传图片（任一失败即中止并清理已传图片）→
 * 写库（saveImportedPointPackageApi 失败会删掉已插入的点位，本函数再清理已传图片）。
 * 只有以上全部成功，调用方才会把记录写进「解析信息库」。
 */

import { unzipSync, strFromU8 } from 'fflate';
import { uploadImage, deleteUploadedImage, isImageBedConfigComplete } from '../imageBed';
import type { UploadResult } from '../imageBed';
import type { ImageBedConfig } from '../../types/imageBed';
import type { BaseLineup } from '../../types/lineup';
import type { LineupJsonPayload } from '../lineupImport';
import { convertPackageToSitePayloads } from '../upstreamLineupImport';
import { saveImportedPointPackageApi } from '../../services/points';
import { generateUniqueTitle } from '../../features/lineups/lineupHelpers';
import type { ImportHistoryRecord, ImportMode } from './types';

export const IMAGE_SLOTS = ['stand_img', 'stand2_img', 'aim_img', 'aim2_img', 'land_img'] as const;
export type ImageSlot = (typeof IMAGE_SLOTS)[number];

const IMAGE_FILE_NAMES: Record<ImageSlot, string> = {
  stand_img: '站位图.webp',
  stand2_img: '站位图2.webp',
  aim_img: '瞄点图.webp',
  aim2_img: '瞄点图2.webp',
  land_img: '技能落点图.webp',
};

export type ZipContents = {
  jsonName: string;
  raw: unknown;
  files: Record<string, Uint8Array>;
};

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/** 读 ZIP → 找到点位 JSON → 解析为对象。失败抛错（不产生任何副作用） */
export const readPackageZip = (buffer: ArrayBuffer): ZipContents => {
  let unzipped: Record<string, Uint8Array>;
  try {
    unzipped = unzipSync(new Uint8Array(buffer));
  } catch {
    throw new Error('无法解压 ZIP：文件可能已损坏或不是 ZIP 格式');
  }
  const names = Object.keys(unzipped).filter((n) => !n.endsWith('/') && !n.includes('__MACOSX'));
  const jsonNames = names.filter((n) => n.toLowerCase().endsWith('.json')).sort((a, b) => a.length - b.length);
  if (!jsonNames.length) throw new Error('ZIP 中没有 JSON 元数据文件');

  let jsonName = jsonNames[0];
  let raw: unknown = null;
  let parsedCandidate: unknown = null;
  for (const name of jsonNames) {
    try {
      const candidate = JSON.parse(strFromU8(unzipped[name]));
      parsedCandidate = candidate;
      jsonName = name;
      raw = candidate;
      if (isRecord(candidate) && ('agent_pos' in candidate || 'skill_pos' in candidate || 'map_name' in candidate)) break;
    } catch {
      // 该 JSON 损坏，尝试下一个
    }
  }
  if (raw === null) {
    void parsedCandidate;
    throw new Error('ZIP 中的 JSON 文件无法解析（不是合法 JSON）');
  }
  if (!isRecord(raw)) throw new Error('点位 JSON 必须是一个对象');
  return { jsonName, raw, files: unzipped };
};

/** 从 ZIP 条目里找 5 张固定文件名的图片（根目录或任意子目录均可） */
export const extractImages = (files: Record<string, Uint8Array>): Partial<Record<ImageSlot, Uint8Array>> => {
  const result: Partial<Record<ImageSlot, Uint8Array>> = {};
  IMAGE_SLOTS.forEach((slot) => {
    const fileName = IMAGE_FILE_NAMES[slot];
    const key = Object.keys(files).find((name) => name === fileName || name.endsWith('/' + fileName));
    if (key) result[slot] = files[key];
  });
  return result;
};

export type ImportPointPackageOptions = {
  payload: LineupJsonPayload;
  images: Partial<Record<ImageSlot, Uint8Array>>;
  userId: string;
  imageBedConfig: ImageBedConfig;
  existingLineups: BaseLineup[];
  onProgress?: (message: string) => void;
};

export type ImportPointPackageSuccess = {
  title: string;
  standId: string;
  landId: string;
  lineupId: string;
  uploadedImages: number;
};

type UploadedRef = { slot: ImageSlot; url: string; objectKey: string };

/**
 * 上传图片并写库；任何一步失败都会清理：已上传图片尝试删除（图床支持时），已插入的点位由
 * saveImportedPointPackageApi 删除。失败时抛错，调用方不得写解析信息库。
 */
export const importPointPackage = async (
  options: ImportPointPackageOptions,
): Promise<ImportPointPackageSuccess> => {
  const { payload, images, userId, imageBedConfig, existingLineups, onProgress } = options;
  if (!isImageBedConfigComplete(imageBedConfig)) {
    throw new Error('未配置可用的图床：请先在「系统设置」里配置文件存储');
  }

  // 1) 纯校验（不写任何东西）：坐标无效等错误在这里就抛出，不会上传任何图片
  const title = generateUniqueTitle(
    (payload.title || `${payload.agent_name || '点位'} 点位`).trim(),
    existingLineups,
    payload.agent_name,
  );
  convertPackageToSitePayloads(payload, {}, { userId, title });

  const uploaded: UploadedRef[] = [];
  const urls: Partial<Record<ImageSlot, string>> = {};
  const uploadErrors: string[] = [];

  try {
    for (let i = 0; i < IMAGE_SLOTS.length; i += 1) {
      const slot = IMAGE_SLOTS[i];
      const data = images[slot];
      if (!data) continue;
      onProgress?.(`上传图片 ${i + 1}/${IMAGE_SLOTS.length}：${slot}`);
      const buffer = data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer;
      const file = new File([new Blob([buffer], { type: 'image/webp' })], `${slot}.webp`, { type: 'image/webp' });
      const result: UploadResult = await uploadImage(file, imageBedConfig);
      uploaded.push({ slot, ...result });
      urls[slot] = result.url;
    }

    onProgress?.('图片上传完成，正在写入数据库…');
    const converted = convertPackageToSitePayloads(payload, urls, { userId, title });
    const created = await saveImportedPointPackageApi(converted);
    return { title, ...created, uploadedImages: uploaded.length };
  } catch (error) {
    // 回滚：尝试删除本次已上传的图片（图床不支持删除时会列入提示）
    const notDeleted: string[] = [];
    for (const ref of uploaded) {
      try {
        await deleteUploadedImage(ref, imageBedConfig);
      } catch {
        notDeleted.push(ref.url);
      }
    }
    const message = error instanceof Error ? error.message : '导入失败';
    if (notDeleted.length) {
      throw new Error(`${message}（数据库已回滚；图床不支持删除，以下已上传图片未被引用：${notDeleted.join(' , ')}）`);
    }
    throw new Error(message);
  }
};

const HISTORY_KEY = 'valpoint_package_import_history_v1';
const HISTORY_LIMIT = 50;

/** 「解析信息库」：本浏览器最近成功导入的记录（只有导入全部成功才写入） */
export const loadImportHistory = (): ImportHistoryRecord[] => {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ImportHistoryRecord[]) : [];
  } catch {
    return [];
  }
};

export const appendImportHistory = (
  record: Omit<ImportHistoryRecord, 'id' | 'createdAt'>,
): ImportHistoryRecord => {
  const entry: ImportHistoryRecord = {
    ...record,
    id: `h${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
  };
  const next = [entry, ...loadImportHistory()].slice(0, HISTORY_LIMIT);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  return entry;
};

export type { ImportMode };
