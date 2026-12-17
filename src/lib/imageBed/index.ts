/**
 * index - 基础库入口
 *
 * 职责：
 * - 作为基础库入口的入口或聚合导出。
 * - 组织模块初始化或路由挂载。
 * - 确保外部引用路径稳定。
 */

import { ImageBedProvider, ImageBedConfig } from '../../types/imageBed';
import { ImageBedProviderDefinition, UploadOptions, TransferOptions, UploadResult } from './types';
import { aliyunDefinition } from './providers/aliyun';
import { tencentDefinition } from './providers/tencent';
import { qiniuDefinition } from './providers/qiniu';
import { r2Definition } from './providers/r2';
import { r2ProxyDefinition } from './providers/r2proxy';

export * from './types';

export const imageBedProviderDefinitions: ImageBedProviderDefinition[] = [
  aliyunDefinition,
  tencentDefinition,
  qiniuDefinition,
  r2Definition,
  r2ProxyDefinition,
];

export const imageBedProviderMap: Record<ImageBedProvider, ImageBedProviderDefinition> =
  imageBedProviderDefinitions.reduce(
    (acc, def) => {
      acc[def.provider] = def;
      return acc;
    },
    {} as Record<ImageBedProvider, ImageBedProviderDefinition>,
  );

export const defaultImageBedConfig = imageBedProviderDefinitions[0].defaultConfig;

/** 按所选 provider 的 required 字段判断图床配置是否完整（含 r2 / r2proxy，不再只认三家） */
export const isImageBedConfigComplete = (config: ImageBedConfig | null | undefined): boolean => {
  if (!config?.provider) return false;
  const definition = imageBedProviderMap[config.provider];
  if (!definition) return false;
  return definition.fields.every((field) => {
    if (!field.required) return true;
    const value = (config as unknown as Record<string, unknown>)[field.key as string];
    return typeof value === 'string' ? value.trim().length > 0 : value !== undefined && value !== null;
  });
};

export const uploadImage = async (
  file: File | Blob,
  config: ImageBedConfig,
  options?: UploadOptions,
): Promise<UploadResult> => {
  const definition = imageBedProviderMap[config.provider];
  if (!definition) {
    throw new Error(`UNSUPPORTED_PROVIDER: ${config.provider}`);
  }
  return definition.upload(file, config, options);
};

export const transferImage = async (
  sourceUrl: string,
  config: ImageBedConfig,
  options?: TransferOptions,
): Promise<string> => {
  const definition = imageBedProviderMap[config.provider];
  if (!definition) {
    throw new Error(`UNSUPPORTED_PROVIDER: ${config.provider}`);
  }
  return definition.transferImage(sourceUrl, config, options);
};

/**
 * 删除一次上传产生的对象（失败回滚用）。
 * 图床未实现删除时抛出明确错误，由调用方决定是否把 URL 列为「未清理」。
 */
export const deleteUploadedImage = async (
  result: UploadResult,
  config: ImageBedConfig,
): Promise<void> => {
  const definition = imageBedProviderMap[config.provider];
  if (!definition) {
    throw new Error(`UNSUPPORTED_PROVIDER: ${config.provider}`);
  }
  if (!definition.remove) {
    throw new Error(`IMAGE_BED_DELETE_UNSUPPORTED: ${config.provider} 不支持删除对象`);
  }
  await definition.remove(result, config);
};
