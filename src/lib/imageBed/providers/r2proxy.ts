/**
 * r2proxy - Cloudflare R2（站点代理）
 *
 * 职责：
 * - 浏览器不再持有任何 R2 密钥，改为把图片 POST 到本站的 /api/upload。
 * - 由 Pages Function 在服务端签名并写入 R2，密钥只存在于 Cloudflare 环境变量。
 * - 与 r2 直传保持同样的对象路径规则（UUID 文件名，避免覆盖与可猜测路径）。
 */

import { ImageBedProviderDefinition, UploadOptions, TransferOptions, UploadResult } from '../types';
import { ImageBedConfig } from '../../../types/imageBed';
import {
  buildSecureObjectKey,
  downloadImageBlob,
  ensureProcessParams,
  inferExtensionFromFile,
  trimSlashes,
} from '../utils';

/** 站点内上传代理地址（与前端同源，无跨域问题） */
const UPLOAD_ENDPOINT = '/api/upload';
/** 服务端同样会校验，这里提前拦一次，避免白传 */
const MAX_BYTES = 10 * 1024 * 1024;

const upload = async (
  file: File | Blob,
  config: ImageBedConfig,
  options?: UploadOptions,
): Promise<UploadResult> => {
  if (file.size > MAX_BYTES) {
    throw new Error(`R2_PROXY_TOO_LARGE: 图片 ${(file.size / 1024 / 1024).toFixed(1)}MB，超过 10MB 上限`);
  }

  const extension = inferExtensionFromFile(file) || 'webp';
  const basePath = trimSlashes(config.path || config.basePath || 'img_v');
  const objectKey = buildSecureObjectKey(basePath, extension);
  const fileName = objectKey.split('/').pop() || `image.${extension}`;

  const form = new FormData();
  form.append('file', file, fileName);
  form.append('key', objectKey);

  options?.onProgress?.(10);

  let response: Response;
  try {
    response = await fetch(UPLOAD_ENDPOINT, { method: 'POST', body: form });
  } catch (error) {
    throw new Error(`R2_PROXY_NETWORK_ERROR: 无法连接 ${UPLOAD_ENDPOINT}（${(error as Error)?.message || '网络错误'}）`);
  }

  const payload = (await response.json().catch(() => ({}))) as { url?: string; key?: string; error?: string };
  if (!response.ok || !payload.url) {
    throw new Error(`R2_PROXY_ERROR: ${response.status} ${payload.error || '上传失败'}`);
  }

  options?.onProgress?.(100);
  return { url: payload.url, objectKey: payload.key || objectKey };
};

const transferImage = async (
  sourceUrl: string,
  config: ImageBedConfig,
  options?: TransferOptions,
): Promise<string> => {
  const { blob } = await downloadImageBlob(sourceUrl);
  const result = await upload(blob, config, { onProgress: options?.onUploadProgress });
  const processed = ensureProcessParams(result.url);
  return processed;
};

/** 删除一次上传的 R2 对象（仅用于导入失败时回滚本会话新上传的图片） */
const remove = async (result: UploadResult): Promise<void> => {
  let response: Response;
  try {
    response = await fetch(UPLOAD_ENDPOINT, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: result.objectKey }),
    });
  } catch (error) {
    throw new Error(`R2_PROXY_NETWORK_ERROR: 无法连接 ${UPLOAD_ENDPOINT}（${(error as Error)?.message || '网络错误'}）`);
  }
  if (!response.ok) {
    const payload = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(`R2_PROXY_DELETE_ERROR: ${response.status} ${payload.error || '删除失败'}`);
  }
};

export const r2ProxyDefinition: ImageBedProviderDefinition = {
  provider: 'r2proxy',
  label: 'Cloudflare R2（站点代理·推荐）',
  description: '图片经本站 /api/upload 转发到 R2，浏览器里不保存任何密钥。',
  fields: [
    {
      key: 'path',
      label: '存储前缀',
      placeholder: 'img_v',
      helper: '对象会存到「前缀/32位UUID.扩展名」，留空默认 img_v',
    },
  ],
  defaultConfig: {
    provider: 'r2proxy',
    _configName: 'ValPoint 站点代理',
    path: 'img_v',
  },
  upload,
  transferImage,
  remove,
};
