/**
 * packageImport/types - 点位包来源适配器的公共类型
 *
 * 设计：每个来源登记一个适配器（id / label / sniff / parse），
 * 拖入 ZIP 后按得分自动挑出适配器；未知格式可由人工映射或 AI 建议生成 FieldMapping。
 */

import type { LineupJsonPayload } from '../lineupImport';

/** 适配器上下文：解析时可用到的站点映射表（中文名 ↔ 英文键）。 */
export type AdapterContext = {
  mapNameMap?: Record<string, string>;
  agentNameMap?: Record<string, string>;
};

/** 一个「来源适配器」：把某来源的原始 JSON 解析成站点统一的 LineupJsonPayload。 */
export type PointSourceAdapter = {
  /** 内置适配器为 'valpoint-site' / 'valpoint-upstream'，人工规则为 'profile:<id>'，AI 为 'ai-suggested' */
  id: string;
  label: string;
  kind: 'builtin' | 'profile' | 'ai';
  description?: string;
  /** 0–100 匹配度；只做字段名/结构打分，不执行未知内容 */
  sniff(raw: unknown): number;
  /** 归一化成站点通用的 LineupJsonPayload；格式不合法时 throw */
  parse(raw: unknown, ctx?: AdapterContext): LineupJsonPayload;
};

export type AdapterMatch = { adapter: PointSourceAdapter; score: number };

/** 解析模式：规则 / AI / 混合（规则优先，规则失败时用 AI 兜底） */
export type ImportMode = 'rule' | 'ai' | 'hybrid';

/** 字段映射：站点规范字段路径 → 原始 JSON 内的路径（点号分隔，如 agent_pos.lat） */
export type FieldMapping = Record<string, string>;

/** 保存下来的「解析规则」（未知格式人工映射一次后记住，下次自动命中） */
export type ImportProfile = {
  id: string;
  name: string;
  /** 原始 JSON 的顶层字段指纹（见 fingerprint.ts） */
  fingerprint: string;
  mapping: FieldMapping;
  createdAt: string;
};

/** AI 接口配置（OpenAI 兼容的 chat/completions） */
export type AiConfig = {
  endpoint: string;
  model: string;
  apiKey: string;
};

export type ParsedPackage = {
  adapterId: string;
  adapterLabel: string;
  score: number;
  payload: LineupJsonPayload;
  warnings: string[];
};

/** 导入成功后写入「解析信息库」的一条记录 */
export type ImportHistoryRecord = {
  id: string;
  fileName: string;
  title: string;
  mapName: string;
  agentName: string;
  side: string;
  adapterId: string;
  adapterLabel: string;
  mode: ImportMode;
  createdAt: string;
  standId: string;
  landId: string;
  lineupId: string;
};
