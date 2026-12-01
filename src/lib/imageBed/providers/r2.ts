/**
 * r2 - Cloudflare R2
 *
 * 职责：
 * - 使用 Cloudflare R2 的 S3 兼容接口，在浏览器内以 SigV4 直传图片。
 * - 复用 buildSecureObjectKey 生成 UUID 文件名，避免覆盖与可猜测路径。
 * - 供编辑器「剪贴板 / 本地」按钮与后台上传流程复用。
 */

import { AwsClient } from 'aws4fetch';
import { ImageBedProviderDefinition, UploadOptions, TransferOptions, UploadResult } from '../types';
import { ImageBedConfig } from '../../../types/imageBed';
import {
  buildSecureObjectKey,
  downloadImageBlob,
  ensureHttps,
  ensureProcessParams,
  inferExtensionFromFile,
  trimSlashes,
} from '../utils';

const R2_REGION = 'auto';
const R2_SERVICE = 's3';
const MAX_ATTEMPTS = 2;

/** 允许用户直接粘贴 https://<account>.r2.cloudflarestorage.com 或纯 account id */
const normalizeAccountId = (accountId = '') =>
  accountId
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/.*$/, '')
    .replace(/\.r2\.cloudflarestorage\.com$/i, '');

/** 账户 ID 只可能是 32 位十六进制；其余一律当作填写错误，提前报清楚 */
const assertAccountId = (accountId: string) => {
  if (!accountId) throw new Error('MISSING_CONFIG');
  if (!/^[0-9a-f]{32}$/i.test(accountId)) {
    throw new Error(
      `R2_ACCOUNT_ID_INVALID: “账户 ID”应为 Cloudflare 控制台右侧的 32 位十六进制字符串（当前填的是 ${accountId.length} 位）。不要填登录邮箱、账号名或 bucket 名。`,
    );
  }
};

const buildEndpoint = (config: ImageBedConfig) =>
  `https://${normalizeAccountId(config.accountId)}.r2.cloudflarestorage.com`;

const encodeObjectKey = (key: string) =>
  key
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');

const createClient = (config: ImageBedConfig) => {
  const { accessKeyId, accessKeySecret, bucket } = config;
  const accountId = normalizeAccountId(config.accountId);
  if (!accessKeyId || !accessKeySecret || !bucket) {
    throw new Error('MISSING_CONFIG');
  }
  assertAccountId(accountId);
  return new AwsClient({
    accessKeyId,
    secretAccessKey: accessKeySecret,
    service: R2_SERVICE,
    region: R2_REGION,
  });
};

const buildPublicUrl = (config: ImageBedConfig, objectKey: string) => {
  const domain = config.customDomain || config.customUrl;
  if (!domain) throw new Error('MISSING_PUBLIC_DOMAIN');
  const baseUrl = domain.replace(/\/+$/g, '');
  const endpointPath = trimSlashes(config.endpointPath || '');
  const path = [endpointPath, objectKey].filter(Boolean).join('/');
  return `${ensureHttps(baseUrl)}/${encodeObjectKey(path)}${ensureProcessParams(config.processParams)}`;
};

const putObject = async (
  blob: Blob,
  objectKey: string,
  config: ImageBedConfig,
  onProgress?: (percent: number) => void,
) => {
  const client = createClient(config);
  const bucket = config.bucket || '';
  const targetUrl = `${buildEndpoint(config)}/${encodeObjectKey(bucket)}/${encodeObjectKey(objectKey)}`;
  const contentType = blob.type || 'application/octet-stream';

  let lastError: unknown = null;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    try {
      const response = await client.fetch(targetUrl, {
        method: 'PUT',
        body: blob,
        headers: { 'Content-Type': contentType },
      });
      if (!response.ok) {
        const detail = await response.text().catch(() => '');
        throw new Error(`R2_UPLOAD_${response.status}${detail ? `: ${detail.slice(0, 200)}` : ''}`);
      }
      if (onProgress) onProgress(100);
      return;
    } catch (err) {
      lastError = err;
      if (err instanceof TypeError) {
        // fetch 抛 TypeError 时浏览器不给原因：把目标地址带出来，便于区分跨域 / DNS / 域名填错
        lastError = new Error(
          `R2_NETWORK_ERROR: 无法连接 ${new URL(targetUrl).host}（浏览器报 “${err.message}”）。常见原因：该地址无法解析、被拦截，或跨域预检失败。`,
        );
        break;
      }
      if (attempt < MAX_ATTEMPTS) {
        console.warn('[r2] upload retry', { objectKey, attempt, err });
      }
    }
  }
  throw lastError instanceof Error ? lastError : new Error('R2_UPLOAD_FAILED');
};

const uploadBlobToR2 = async (
  blob: Blob,
  config: ImageBedConfig,
  options: UploadOptions = {},
): Promise<UploadResult> => {
  const objectKey = buildSecureObjectKey(config.path || config.basePath, options.extensionHint);
  await putObject(blob, objectKey, config, options.onProgress);
  return { url: buildPublicUrl(config, objectKey), objectKey };
};

export const r2Definition: ImageBedProviderDefinition = {
  provider: 'r2',
  label: 'Cloudflare R2',
  description: '使用 Cloudflare R2（S3 兼容接口）作为图床，出口流量免费',
  defaultConfig: {
    provider: 'r2',
    _configName: '',
    accountId: '',
    bucket: '',
    accessKeyId: '',
    accessKeySecret: '',
    path: '',
    customDomain: '',
  },
  fields: [
    { key: '_configName', label: '配置名称', required: true, placeholder: '用于区分不同图床配置' },
    {
      key: 'accountId',
      label: '账户 ID',
      required: true,
      placeholder: 'R2 控制台右侧 Account ID',
      helper: '也可直接粘贴 https://<account>.r2.cloudflarestorage.com',
    },
    { key: 'bucket', label: '存储桶名称', required: true, placeholder: '如：valpoint' },
    { key: 'accessKeyId', label: 'Access Key ID', required: true, type: 'password' },
    { key: 'accessKeySecret', label: 'Secret Access Key', required: true, type: 'password' },
    { key: 'path', label: '存储路径前缀', placeholder: '如：img_v/' },
    {
      key: 'customDomain',
      label: '公开访问域名',
      required: true,
      placeholder: '如：https://img.example.com 或 https://pub-xxx.r2.dev',
      helper: '不带结尾斜杠；必须是 R2 已绑定的公开域名',
    },
  ],
  upload: async (file: File | Blob, config: ImageBedConfig, options: UploadOptions = {}) => {
    const extensionHint = options.extensionHint || inferExtensionFromFile(file);
    return uploadBlobToR2(file, config, { ...options, extensionHint });
  },
  transferImage: async (sourceUrl: string, config: ImageBedConfig, options: TransferOptions = {}) => {
    const { blob, extension } = await downloadImageBlob(sourceUrl);
    const { url } = await uploadBlobToR2(blob, config, {
      extensionHint: extension,
      onProgress: options.onUploadProgress,
    });
    return ensureHttps(url);
  },
};
