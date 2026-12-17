/**
 * /api/upload - Cloudflare Pages Function：R2 上传代理
 *
 * 职责：
 * - 接收浏览器 multipart/form-data（file + key），在服务端用 SigV4 写入 R2。
 * - 让前端、数据库、localStorage 都不再保存 R2 密钥。
 *
 * 环境变量（Cloudflare Pages → Settings → Environment variables，选 Encrypt）：
 * - R2_ACCOUNT_ID          账户 ID（32 位十六进制）
 * - R2_ACCESS_KEY_ID       R2 API Token 的 Access Key ID
 * - R2_SECRET_ACCESS_KEY   R2 API Token 的 Secret Access Key
 * - R2_BUCKET              桶名，如 point
 * - R2_PUBLIC_BASE         公开访问前缀，如 https://pub-xxx.r2.dev
 * - R2_UPLOAD_TOKEN        可选：额外校验的共享口令，留空则不校验
 */

import { AwsClient } from 'aws4fetch';

interface Env {
  R2_ACCOUNT_ID: string;
  R2_ACCESS_KEY_ID: string;
  R2_SECRET_ACCESS_KEY: string;
  R2_BUCKET: string;
  R2_PUBLIC_BASE: string;
  R2_UPLOAD_TOKEN?: string;
}

type PagesContext = { request: Request; env: Env };

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/avif', 'image/bmp']);

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

/** 只接受本站页面发起的请求；curl 等无 Origin 的请求需要带上 R2_UPLOAD_TOKEN */
const isSameOrigin = (request: Request) => {
  const origin = request.headers.get('Origin');
  if (!origin) return false;
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
};

/** 只允许相对安全的对象 key：字母数字、-_. 、单个 / 分隔，禁止 .. */
const isSafeKey = (key: string) =>
  key.length > 0 &&
  key.length <= 200 &&
  /^[A-Za-z0-9._/-]+$/.test(key) &&
  !key.includes('..') &&
  !key.startsWith('/');

export const onRequestPost = async ({ request, env }: PagesContext): Promise<Response> => {
  const missing = ['R2_ACCOUNT_ID', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY', 'R2_BUCKET', 'R2_PUBLIC_BASE'].filter(
    (name) => !env[name as keyof Env],
  );
  if (missing.length > 0) {
    return json({ error: `服务端缺少环境变量：${missing.join(', ')}` }, 500);
  }

  const token = env.R2_UPLOAD_TOKEN;
  const providedToken = request.headers.get('x-upload-token') || '';
  if (!isSameOrigin(request) && !(token && providedToken === token)) {
    return json({ error: '来源不允许' }, 403);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json({ error: '请求体必须是 multipart/form-data' }, 400);
  }

  const file = form.get('file');
  if (!(file instanceof File)) {
    return json({ error: '缺少 file 字段' }, 400);
  }
  if (file.size === 0) {
    return json({ error: '文件为空' }, 400);
  }
  if (file.size > MAX_BYTES) {
    return json({ error: `文件超过 ${MAX_BYTES / 1024 / 1024}MB` }, 413);
  }

  const contentType = file.type || 'application/octet-stream';
  if (!ALLOWED_TYPES.has(contentType)) {
    return json({ error: `不支持的类型：${contentType}` }, 415);
  }

  const rawKey = String(form.get('key') || '');
  const extension = (contentType.split('/')[1] || 'bin').replace('jpeg', 'jpg');
  const fallbackKey = `img_v/${crypto.randomUUID().replace(/-/g, '')}.${extension}`;
  const key = isSafeKey(rawKey) ? rawKey : fallbackKey;

  const client = new AwsClient({
    accessKeyId: env.R2_ACCESS_KEY_ID,
    secretAccessKey: env.R2_SECRET_ACCESS_KEY,
    service: 's3',
    region: 'auto',
  });

  const endpoint = `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${env.R2_BUCKET}/${key
    .split('/')
    .map(encodeURIComponent)
    .join('/')}`;

  let response: Response;
  try {
    response = await client.fetch(endpoint, {
      method: 'PUT',
      headers: { 'Content-Type': contentType },
      body: await file.arrayBuffer(),
    });
  } catch (error) {
    return json({ error: `无法连接 R2：${(error as Error)?.message || '网络错误'}` }, 502);
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    return json({ error: `R2 返回 ${response.status} ${detail.slice(0, 200)}`.trim() }, 502);
  }

  const base = env.R2_PUBLIC_BASE.replace(/\/+$/, '');
  return json({ url: `${base}/${key}`, key, size: file.size });
};
/** 删除对象（导入失败回滚用）：只接受本站页面发起的 DELETE，body 为 {"key":"..."} */
export const onRequestDelete = async ({ request, env }: PagesContext): Promise<Response> => {
  const missing = ['R2_ACCOUNT_ID', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY', 'R2_BUCKET'].filter(
    (name) => !env[name as keyof Env],
  );
  if (missing.length > 0) {
    return json({ error: `服务端缺少环境变量：${missing.join(', ')}` }, 500);
  }

  if (!isSameOrigin(request)) {
    return json({ error: '来源不允许' }, 403);
  }

  let body: { key?: string };
  try {
    body = (await request.json()) as { key?: string };
  } catch {
    return json({ error: '请求体必须是 JSON' }, 400);
  }
  const key = typeof body.key === 'string' ? body.key : '';
  if (!isSafeKey(key)) {
    return json({ error: 'key 不合法' }, 400);
  }

  const client = new AwsClient({
    accessKeyId: env.R2_ACCESS_KEY_ID,
    secretAccessKey: env.R2_SECRET_ACCESS_KEY,
    service: 's3',
    region: 'auto',
  });
  const endpoint = `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${env.R2_BUCKET}/${key
    .split('/')
    .map(encodeURIComponent)
    .join('/')}`;

  let response: Response;
  try {
    response = await client.fetch(endpoint, { method: 'DELETE' });
  } catch (error) {
    return json({ error: `无法连接 R2：${(error as Error)?.message || '网络错误'}` }, 502);
  }
  if (!response.ok && response.status !== 404) {
    const detail = await response.text().catch(() => '');
    return json({ error: `R2 返回 ${response.status} ${detail.slice(0, 200)}`.trim() }, 502);
  }
  return json({ ok: true, key });
};
