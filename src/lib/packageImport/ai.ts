/**
 * packageImport/ai - 可选的 AI 映射建议（OpenAI 兼容 chat/completions 接口）
 *
 * 只在用户选择「AI 解析」或「混合模式」且规则认不出时才会调用；AI 只输出
 * 「规范字段 → 原始 JSON 路径」的映射草稿，真正写入前仍要经过 normalizeCanonical 校验与用户确认。
 * 配置（endpoint / model / apiKey）存在浏览器 localStorage，不上传到本站数据库。
 */

import { CANONICAL_FIELDS } from './mapping';
import type { AiConfig, FieldMapping } from './types';

export const AI_CONFIG_KEY = 'valpoint_package_ai_config_v1';

export const DEFAULT_AI_CONFIG: AiConfig = {
  endpoint: 'https://api.openai.com/v1/chat/completions',
  model: 'gpt-4o-mini',
  apiKey: '',
};

export const loadAiConfig = (): AiConfig => {
  try {
    const raw = localStorage.getItem(AI_CONFIG_KEY);
    if (!raw) return { ...DEFAULT_AI_CONFIG };
    const parsed = JSON.parse(raw) as Partial<AiConfig>;
    return {
      endpoint: parsed.endpoint?.trim() || DEFAULT_AI_CONFIG.endpoint,
      model: parsed.model?.trim() || DEFAULT_AI_CONFIG.model,
      apiKey: parsed.apiKey ?? '',
    };
  } catch {
    return { ...DEFAULT_AI_CONFIG };
  }
};

export const saveAiConfig = (config: AiConfig): void => {
  localStorage.setItem(AI_CONFIG_KEY, JSON.stringify(config));
};

const buildPrompt = (raw: unknown): { system: string; user: string } => {
  const fields = CANONICAL_FIELDS.map(
    (f) => `- ${f.path}（${f.label}${f.required ? '，必填' : ''}）`,
  ).join('\n');
  let sample = '';
  try {
    sample = JSON.stringify(raw, null, 2).slice(0, 6000);
  } catch {
    sample = String(raw).slice(0, 6000);
  }
  const system =
    'You are a data-mapping assistant. Read the raw JSON of a gaming "point package" and map its fields to our canonical fields. ' +
    'Reply with a single JSON object ONLY, no prose: {"mapping": {"<canonicalPath>": "<dot path in raw JSON>"}} . ' +
    'Use dot notation such as "agent_pos.lat"; arrays can use numeric segments. Only include fields you are confident about.';
  const user = [
    'Canonical fields (path — label):',
    fields,
    '',
    'Raw JSON sample:',
    '```json',
    sample,
    '```',
    '',
    'Return the mapping JSON now.',
  ].join('\n');
  return { system, user };
};

/** 从模型回复文本里提取 mapping 对象 */
const parseMappingResponse = (content: string): FieldMapping => {
  let text = content.trim();
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) text = fence[1].trim();
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start < 0 || end <= start) throw new Error('AI 返回内容不是 JSON 对象');
  let parsed: unknown;
  try {
    parsed = JSON.parse(text.slice(start, end + 1));
  } catch {
    throw new Error('AI 返回的 JSON 无法解析');
  }
  const candidate =
    typeof parsed === 'object' && parsed !== null && 'mapping' in (parsed as Record<string, unknown>)
      ? (parsed as Record<string, unknown>).mapping
      : parsed;
  if (typeof candidate !== 'object' || candidate === null || Array.isArray(candidate)) {
    throw new Error('AI 返回里没有 mapping 对象');
  }
  const allowed = new Set(CANONICAL_FIELDS.map((f) => f.path));
  const mapping: FieldMapping = {};
  Object.entries(candidate as Record<string, unknown>).forEach(([key, value]) => {
    if (allowed.has(key) && typeof value === 'string' && value.trim()) {
      mapping[key] = value.trim();
    }
  });
  if (Object.keys(mapping).length === 0) throw new Error('AI 没有给出可用的字段映射');
  return mapping;
};

/** 调用 AI 接口，返回「规范字段 → 原始路径」的映射草稿 */
export const suggestMappingWithAI = async (raw: unknown, config: AiConfig): Promise<FieldMapping> => {
  if (!config.apiKey.trim()) throw new Error('未配置 AI 接口的 API Key（在「AI 接口设置」里填写并保存）');
  const endpoint = config.endpoint.trim();
  if (!/^https?:\/\//i.test(endpoint)) throw new Error('AI 接口地址必须以 http(s):// 开头');
  const { system, user } = buildPrompt(raw);
  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey.trim()}`,
      },
      body: JSON.stringify({
        model: config.model.trim() || DEFAULT_AI_CONFIG.model,
        temperature: 0,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
      }),
    });
  } catch (error) {
    throw new Error(`AI 接口网络错误：${(error as Error)?.message || '无法连接'}`);
  }
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`AI 接口返回 ${response.status}：${detail.slice(0, 200)}`);
  }
  const data = (await response.json().catch(() => null)) as
    | { choices?: Array<{ message?: { content?: string } }> }
    | null;
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content !== 'string' || !content.trim()) throw new Error('AI 接口没有返回内容');
  return parseMappingResponse(content);
};
