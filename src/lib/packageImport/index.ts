/**
 * packageImport - 第三方点位包导入（适配器注册表）
 *
 * 流程：
 * 1) readPackageZip → 解析 ZIP 里的 JSON 与 5 张图片（纯内存，不写任何东西）
 * 2) detectAdapter / detectAdapters → 用内置适配器 sniff 原始 JSON（score ≥ 60 视为识别成功）
 * 3) 识别失败时：人工映射（FieldMapping）或 AI 建议映射 → applyMapping → normalizeCanonical 校验
 * 4) importPointPackage → 上传图片、写入数据库；任何一步失败回滚已传图片与已插点位
 * 5) 全部成功后才写「解析信息库」appendImportHistory
 */

export * from './types';
export { CANONICAL_FIELDS, applyMapping, flattenPaths, fingerprintOf, normalizeCanonical } from './mapping';
export { ADAPTER_ACCEPT_SCORE, detectAdapter, detectAdapters, listAdapters, saveProfile, loadProfiles, removeProfile } from './registry';
export { DEFAULT_AI_CONFIG, loadAiConfig, saveAiConfig, suggestMappingWithAI } from './ai';
export {
  IMAGE_SLOTS,
  importPointPackage,
  readPackageZip,
  extractImages,
  loadImportHistory,
  appendImportHistory,
} from './importer';
export type { ImageSlot, ZipContents, ImportPointPackageOptions, ImportPointPackageSuccess } from './importer';
