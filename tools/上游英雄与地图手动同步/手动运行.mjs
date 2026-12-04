#!/usr/bin/env node
/**
 * 手动同步上游数据 —— 从上游仓库（xiongaox/ValPoint）发现并合并「英雄 / 地图资源」改动
 *
 * 名字：上游英雄与地图「手动」同步工具（不常驻、不自动运行、无计划任务）
 * 位置：tools/上游英雄与地图手动同步/手动运行.mjs
 *
 * 用法（在本仓库根目录执行）：
 *   node --use-system-ca "tools/上游英雄与地图手动同步/手动运行.mjs"            只检查，不改任何文件
 *   node --use-system-ca "tools/上游英雄与地图手动同步/手动运行.mjs" --apply    检查并合并（会备份被覆盖的文件）
 *   node --use-system-ca "tools/上游英雄与地图手动同步/手动运行.mjs" --json     输出机器可读 JSON
 *
 * 何时运行：仅在你想看看上游有没有新英雄/新地图时手动跑一次。
 *
 * 环境变量：
 *   GITHUB_TOKEN   可选。GitHub 未认证 API 限 60 次/小时，设置后 5000 次/小时。
 *   SYNC_REPO      可选。默认 xiongaox/ValPoint
 *   SYNC_REF       可选。默认 main
 *
 * 设计约束（对应需求）：
 * - 只「发现 + 抓取 + 合并」上游的数据类内容：新英雄条目、英雄/技能图片、地图 SVG/封面。
 * - 合并是追加/替换资源，不删除、不重排、不改写本地已有的其它英雄与地图。
 * - 每次运行可重复：上游没变化时输出「无更新」；有变化时列出条目名称供人工复核。
 * - 不碰业务代码（组件、hook、类型），本地对上游的结构性改造（站位/落点等）保持原样。
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const REPO = process.env.SYNC_REPO || 'xiongaox/ValPoint';
const REF = process.env.SYNC_REF || 'main';
const TOKEN = process.env.GITHUB_TOKEN || '';
const API = 'https://api.github.com';

const args = new Set(process.argv.slice(2));
const APPLY = args.has('--apply');
const JSON_OUT = args.has('--json');

const FILES = {
  agents: 'src/data/localAgents.ts',
  maps: 'src/data/localMaps.ts',
  overrides: 'src/data/ability_overrides.json',
};
const STAMP = new Date().toISOString().replace(/[:.]/g, '-');
const BACKUP_DIR = join(ROOT, '.sync-upstream-backup', STAMP);

/* ------------------------------------------------------------------ 基础 */

function apiHeaders(extra = {}) {
  const h = { 'User-Agent': 'valpoint-sync', Accept: 'application/vnd.github+json', ...extra };
  if (TOKEN) h.Authorization = `Bearer ${TOKEN}`;
  return h;
}

async function api(pathname) {
  const res = await fetch(`${API}${pathname}`, { headers: apiHeaders() });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`GitHub API ${res.status} ${pathname} :: ${body.slice(0, 160)}`);
  }
  return res.json();
}

const CACHE_DIR = join(ROOT, '.sync-upstream-cache');

/** 取远端文件原始字节。优先用 git blobs API（支持到 100MB），避免 contents API 的 1MB 限制；
 *  按 blob sha 落盘缓存，重复运行不再消耗 API 配额。 */
async function fetchBlob(path, sha) {
  if (sha) {
    const cached = join(CACHE_DIR, sha);
    if (existsSync(cached)) return readFileSync(cached);
    const blob = await api(`/repos/${REPO}/git/blobs/${sha}`);
    if (blob.content) {
      const buf = Buffer.from(blob.content, 'base64');
      mkdirSync(CACHE_DIR, { recursive: true });
      writeFileSync(cached, buf);
      return buf;
    }
  }
  const data = await api(`/repos/${REPO}/contents/${encodeURIComponent(path).replace(/%2F/g, '/')}?ref=${REF}`);
  if (!data.content) throw new Error(`无法读取 ${path}（超过 1MB 且未提供 blob sha）`);
  return Buffer.from(data.content, 'base64');
}

async function fetchText(path, sha) {
  return (await fetchBlob(path, sha)).toString('utf8');
}

/* ------------------------------------------------------- 解析本地/上游数据 */

/** 从 localAgents.ts 文本里取 [{name, icon}] —— 顶层英雄条目都带 /agents/ 图标 */
function parseAgents(text) {
  const re = /"displayName":\s*"([^"]+)",\s*\n\s*"displayIcon":\s*"\/agents\/([^"]+)"/g;
  const out = [];
  let m;
  while ((m = re.exec(text))) out.push({ name: m[1], iconFile: m[2] });
  return out;
}

/** 从 localMaps.ts 文本里取 [{name, icon}] */
function parseMaps(text) {
  const re = /"displayName":\s*"([^"]+)",\s*\n\s*"displayIcon":\s*"([^"]+)"/g;
  const out = [];
  let m;
  while ((m = re.exec(text))) out.push({ name: m[1], icon: m[2] });
  return out;
}

/** 按大括号配对截取一个英雄对象（含外层 {}） */
function extractAgentBlock(text, name) {
  const key = `"displayName": "${name}"`;
  const at = text.indexOf(key);
  if (at < 0) return null;
  const start = text.lastIndexOf('{', at);
  let depth = 0;
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) return text.slice(start, i + 1);
    }
  }
  return null;
}

/** 取 ROLE_MAP 里某个英雄的定位；找不到返回 null */
function extractRole(text, name) {
  const m = text.match(new RegExp(`'${name}'\\s*:\\s*'(\\w+)'`));
  return m ? m[1] : null;
}

const normalize = (buf) => buf.toString('utf8').replace(/\r\n/g, '\n');

/** 保留源文件的行尾风格：原文是 CRLF 就按 CRLF 拼接，避免整文件 diff */
function withEol(text, eol) {
  return eol === '\r\n' ? text.replace(/\n/g, '\r\n') : text;
}

/* --------------------------------------------------------------- 主流程 */

async function main() {
  // tree 也缓存 10 分钟：短时间内重复跑不会反复消耗 GitHub API 限额
  const treeCache = join(CACHE_DIR, `tree-${REF}.json`);
  let tree;
  const TREE_TTL_MS = 10 * 60 * 1000;
  if (existsSync(treeCache) && Date.now() - statSync(treeCache).mtimeMs < TREE_TTL_MS) {
    tree = JSON.parse(readFileSync(treeCache, 'utf8'));
    console.log(`  （复用 10 分钟内的 tree 缓存，避免重复消耗 API 限额）`);
  } else {
    tree = await api(`/repos/${REPO}/git/trees/${REF}?recursive=1`);
    mkdirSync(CACHE_DIR, { recursive: true });
    writeFileSync(treeCache, JSON.stringify(tree));
  }
  const blobs = new Map();
  for (const node of tree.tree) if (node.type === 'blob') blobs.set(node.path, node);

  // 1. 英雄
  const localAgentsText = readFileSync(join(ROOT, FILES.agents), 'utf8');
  const localAgents = parseAgents(localAgentsText);
  const upAgentsText = await fetchText(FILES.agents, blobs.get(FILES.agents)?.sha);
  const upAgents = parseAgents(upAgentsText);

  const localAgentNames = new Set(localAgents.map((a) => a.name));
  const newAgents = upAgents.filter((a) => !localAgentNames.has(a.name));
  const goneAgents = localAgents.filter((a) => !new Set(upAgents.map((x) => x.name)).has(a.name));

  // 2. 地图条目
  const localMapsText = readFileSync(join(ROOT, FILES.maps), 'utf8');
  const upMaps = parseMaps(await fetchText(FILES.maps, blobs.get(FILES.maps)?.sha));
  const localMaps = parseMaps(localMapsText);
  const localMapNames = new Set(localMaps.map((m) => m.name));
  const newMaps = upMaps.filter((m) => !localMapNames.has(m.name));

  // 上游地图 SVG 用中文文件名，本地统一存成 attack-ascent.svg / defense-abyss.svg
  // （ASCII 文件名可以避开国产内核处理未编码中文/括号时的 bug）
  const toLocalMapPath = (p) => {
    const m = p.match(/^public\/maps\/(attack|defense)\/(?:攻方|守方)-.*\((.*)\)\.svg$/);
    if (!m) return p;
    return 'public/maps/' + m[1] + '/' + m[1] + '-' + m[2].toLowerCase() + '.svg';
  };

  // 3. 地图资源（SVG/封面）：按内容比对，忽略行尾差异
  // 封面（maps/covers/*.webp）在本地由 scripts/gen-map-covers.mjs 重压成 800x450 q70，
  // 与上游原图逐字节必然不同，且不应被上游原图覆盖，所以不纳入同步比对。
  const mapAssets = [...blobs.keys()].filter(
    (p) => p.startsWith('public/maps/') && !p.startsWith('public/maps/covers/') && /\.(svg|png)$/i.test(p),
  );
  const changedAssets = [];
  for (const p of mapAssets) {
    const localPath = join(ROOT, toLocalMapPath(p));
    if (!existsSync(localPath)) {
      changedAssets.push({ path: p, kind: 'missing' });
      continue;
    }
    const localBuf = readFileSync(localPath);
    const same = p.endsWith('.svg')
      ? normalize(localBuf) === normalize(await fetchBlob(p, blobs.get(p)?.sha))
      : localBuf.equals(await fetchBlob(p, blobs.get(p)?.sha));
    if (!same) changedAssets.push({ path: p, kind: 'changed' });
  }

  const changes = { newAgents, newMaps, changedAssets };

  // 4. 输出
  const hasUpdate = newAgents.length + newMaps.length + changedAssets.length > 0;
  if (JSON_OUT) {
    console.log(
      JSON.stringify(
        { repo: REPO, ref: REF, ok: true, hasUpdate, ...changes, goneAgents: goneAgents.map((a) => a.name) },
        null,
        2,
      ),
    );
  } else {
    console.log(`${hasUpdate ? '[有更新]' : '[无更新]'} 上游 ${REPO}@${REF}（tree ${tree.sha.slice(0, 7)}）`);
    console.log(`  本地：英雄 ${localAgents.length} 个，地图 ${localMaps.length} 个，地图资源 ${mapAssets.length} 个`);
    if (newAgents.length) console.log(`  新英雄：${newAgents.map((a) => a.name).join('、')}`);
    if (newMaps.length) console.log(`  新地图：${newMaps.map((m) => m.name).join('、')}`);
    if (changedAssets.length) {
      const byKind = { changed: [], missing: [] };
      for (const a of changedAssets) byKind[a.kind].push(a.path);
      if (byKind.changed.length) console.log(`  地图资源改动：${byKind.changed.join('、')}`);
      if (byKind.missing.length) console.log(`  地图资源缺失：${byKind.missing.join('、')}`);
    }
    if (goneAgents.length) console.log(`  提示（本地有、上游无，不会自动删除）：${goneAgents.map((a) => a.name).join('、')}`);
    if (!hasUpdate) console.log('  上游与本地一致。');
  }

  if (!APPLY) {
    if (!JSON_OUT && hasUpdate) console.log('\n（只检查未写入。确认为预期改动用 --apply 合并）');
    return hasUpdate ? 0 : 0;
  }
  if (!hasUpdate) {
    if (!JSON_OUT) console.log('\n无需合并。');
    return 0;
  }

  /* ------------------------------------------------------------ 合并 */
  mkdirSync(BACKUP_DIR, { recursive: true });
  const written = [];

  const backup = (rel) => {
    const src = join(ROOT, rel);
    if (!existsSync(src)) return;
    const dst = join(BACKUP_DIR, rel);
    mkdirSync(dirname(dst), { recursive: true });
    writeFileSync(dst, readFileSync(src));
  };

  // 4.1 新英雄：追加条目 + ROLE_MAP + 图片 + ability_overrides
  if (newAgents.length) {
    let text = localAgentsText;
    backup(FILES.agents);
    const extras = [];
    for (const agent of newAgents) {
      const block = extractAgentBlock(upAgentsText, agent.name);
      if (!block) {
        extras.push(`跳过 ${agent.name}：上游条目解析失败`);
        continue;
      }
      const close = text.lastIndexOf('\n];');
      if (close < 0) throw new Error('localAgents.ts 结构异常：找不到数组结尾 ];');
      const indent = '  ';
      const blockLines = block.split('\n').map((l) => indent + l).join('\n');
      text = `${text.slice(0, close)},\n${blockLines}${text.slice(close)}`;

      const role = extractRole(upAgentsText, agent.name);
      if (role && !text.includes(`'${agent.name}':`)) {
        const roleMapAt = text.indexOf('const ROLE_MAP');
        if (roleMapAt >= 0) {
          const braceAt = text.indexOf('{', roleMapAt);
          text = `${text.slice(0, braceAt + 1)}\n  '${agent.name}': '${role}',${text.slice(braceAt + 1)}`;
        }
      }

      // 图片：英雄头像 + 各技能图标（上游 displayIcon 指向 public 下的相对路径）
      const iconPaths = [
        `/agents/${agent.iconFile}`,
        ...[...block.matchAll(/"displayIcon":\s*"\/abilities\/([^"]+)"/g)].map((m) => `/abilities/${m[1]}`),
      ];
      for (const p of iconPaths) {
        const rel = `public${p}`;
        if (blobs.has(rel)) {
          const dst = join(ROOT, rel);
          if (!existsSync(dst)) {
            mkdirSync(dirname(dst), { recursive: true });
            writeFileSync(dst, await fetchBlob(rel, blobs.get(rel)?.sha));
            written.push(rel);
          }
        } else {
          extras.push(`未确认：上游缺少图片 ${rel}`);
        }
      }
      written.push(FILES.agents);
    }
    writeFileSync(join(ROOT, FILES.agents), withEol(text, localAgentsText.includes('\r\n') ? '\r\n' : '\n'));

    // ability_overrides：只补缺失的键，不动已有英雄
    const upOverrides = JSON.parse(await fetchText(FILES.overrides, blobs.get(FILES.overrides)?.sha));
    backup(FILES.overrides);
    const localOverrides = JSON.parse(readFileSync(join(ROOT, FILES.overrides), 'utf8'));
    let overrideAdded = 0;
    for (const agent of newAgents) {
      if (upOverrides[agent.name] && !localOverrides[agent.name]) {
        localOverrides[agent.name] = upOverrides[agent.name];
        overrideAdded++;
      }
    }
    if (overrideAdded) {
      writeFileSync(join(ROOT, FILES.overrides), `${JSON.stringify(localOverrides, null, 2)}\n`);
      written.push(FILES.overrides);
    }
  }

  // 4.2 新地图条目：追加到 localMaps.ts（封面缺失时尝试补）
  if (newMaps.length) {
    let text = readFileSync(join(ROOT, FILES.maps), 'utf8');
    backup(FILES.maps);
    for (const map of newMaps) {
      const close = text.lastIndexOf('\n];');
      const entry = `,\n  {\n    "displayName": "${map.name}",\n    "displayIcon": "${map.icon}"\n  }`;
      text = `${text.slice(0, close)}${entry}${text.slice(close)}`;
      const cover = map.icon.startsWith('/') ? `public${map.icon}` : null;
      if (cover && blobs.has(cover) && !existsSync(join(ROOT, cover))) {
        mkdirSync(dirname(join(ROOT, cover)), { recursive: true });
        writeFileSync(join(ROOT, cover), await fetchBlob(cover, blobs.get(cover)?.sha));
        written.push(cover);
      }
    }
    writeFileSync(join(ROOT, FILES.maps), withEol(text, localMapsText.includes('\r\n') ? '\r\n' : '\n'));
    written.push(FILES.maps);
  }

  // 4.3 地图资源改动：覆盖前备份
  for (const asset of changedAssets) {
    const dst = join(ROOT, toLocalMapPath(asset.path));
    mkdirSync(dirname(dst), { recursive: true });
    if (existsSync(dst)) backup(asset.path);
    writeFileSync(dst, await fetchBlob(asset.path, blobs.get(asset.path)?.sha));
    written.push(asset.path);
  }

  if (!JSON_OUT) {
    console.log(`\n[已合并] 写入 ${written.length} 个文件：`);
    for (const f of [...new Set(written)]) console.log(`  - ${f}`);
    console.log(`被覆盖文件的备份：${BACKUP_DIR}`);
    console.log('下一步：npm run build 并检查页面。');
  }
  return 0;
}

main().catch((err) => {
  if (JSON_OUT) console.log(JSON.stringify({ ok: false, error: String(err) }));
  else console.error(`[失败] ${err.message}`);
  process.exitCode = 2;
});
