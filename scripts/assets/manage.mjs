#!/usr/bin/env node
/**
 * ValPoint 本地资产库工具。
 *
 * 用法：
 *   node scripts/assets/manage.mjs sync-icons [--cache <dir>] [--refresh] [--only <id,id>]
 *   node scripts/assets/manage.mjs inventory [--write]
 *   node scripts/assets/manage.mjs verify
 *
 * 运行时资产仍由 public/ 提供；清单只记录本地基准、来源和校验值。
 */

import { createHash } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const MANIFEST_PATH = path.join(ROOT, 'assets', 'manifests', 'local-assets.json');
const OVERRIDE_PATH = path.join(ROOT, 'src', 'data', 'ability_overrides.json');
const LOCAL_AGENTS_PATH = path.join(ROOT, 'src', 'data', 'localAgents.ts');
const SKILLS_DIR = path.join(ROOT, 'public', 'abilities', 'skills');
const SKILL_SOURCE_PREFIX = 'https://game.gtimg.cn/images/val/agamezlk/agentskill/';
const REMOTE_SKILL_RE = /^https:\/\/game\.gtimg\.cn\/images\/val\/agamezlk\/agentskill\/(\d{2}_[cqex])\.png$/;
const LOCAL_SKILL_RE = /^\/abilities\/skills\/(\d{2}_[cqex])\.png\?v=([0-9a-f]{8})$/;
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const VISUAL_SPEC = {
  pageBackground: '#0f1923',
  markerBackground: '#1f2326',
  popupBackground: '#1f2326',
  accent: '#ff4655',
  mapSvg: { viewBox: '0 0 1100 1000', format: 'svg', background: 'transparent' },
  mapCover: { width: 800, height: 450, format: 'webp', background: 'opaque' },
  agentAvatar: {
    width: 256,
    height: 256,
    format: 'png',
    alpha: true,
    note: '透明底方形头像；页面圆角和深灰底由 UI 添加，不烘焙进图片',
  },
  skillIcon: {
    format: 'png',
    alpha: true,
    note: '透明底浅灰/白色技能字形；源尺寸不统一，未人工复核前不强行重采样',
  },
};

const SOURCES = [
  {
    id: 'xiongaox-valpoint',
    url: 'https://github.com/xiongaox/ValPoint',
    role: '当前视觉基准参考；地图 SVG、头像和旧技能文件与其 main 字节一致（本仓库另有通用头像/技能文件）',
    license: '仓库元数据为 MIT；素材本身的再分发授权未确认',
  },
  {
    id: 'official-public-content-catalog',
    url: 'https://valorant.dyn.riotcdn.net/x/content-catalog/PublicContentCatalog-release-08.09.zip',
    role: '官方发布渠道候选；包内为 PNG/JSON，需清洗后才能作为本库素材',
    license: '官方文档写明 public content free to use；素材适用范围以官方条款为准',
  },
  {
    id: 'official-val-content-v1',
    url: 'https://developer.riotgames.com/apis#val-content-v1',
    role: '官方 API 候选；匿名请求返回 401，需要 API key，字段覆盖未确认',
    license: '受 Riot API 条款约束；未确认再分发权限',
  },
  {
    id: 'valorant-api',
    url: 'https://valorant-api.com/',
    role: '第三方公开 API 候选；已确认有 30 个角色头像和技能图标字段；地图字段不含战术 SVG',
    license: '第三方非官方项目，许可与素材再分发权限未确认',
  },
  {
    id: 'valorant-dragon',
    url: 'https://github.com/noxelisdev/Valorant_DDragon',
    role: '第三方镜像候选；含 Characters/Maps/Abilities PNG；体积大、原始文件链接不稳定',
    license: '仓库未声明 license；素材权利未确认',
  },
  {
    id: 'valorant-gs',
    url: 'https://valorant.gs/',
    role: '社区地图标注候选；有 27 张地图 minimap 与 callouts 数据，供版式/标注研究',
    license: '站点条款声明素材版权归 Riot、仅作 reference；要求署名且不要批量再发布',
  },
];

function sha256(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

function toPosix(filePath) {
  return filePath.split(path.sep).join('/');
}

function parsePng(buffer, label) {
  if (buffer.length < 24 || !buffer.subarray(0, 8).equals(PNG_SIGNATURE)) {
    throw new Error(`${label}: 不是 PNG 文件`);
  }
  if (buffer.toString('ascii', 12, 16) !== 'IHDR') {
    throw new Error(`${label}: PNG 缺少 IHDR`);
  }
  const width = buffer.readUInt32BE(16);
  const height = buffer.readUInt32BE(20);
  if (!width || !height) throw new Error(`${label}: PNG 尺寸无效`);
  return { width, height };
}

async function pathExists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function readJson(filePath) {
  return JSON.parse(await fs.readFile(filePath, 'utf8'));
}

async function writeJson(filePath, value) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

async function readManifest() {
  return readJson(MANIFEST_PATH);
}

async function listFiles(dir, extension) {
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch (error) {
    if (error && error.code === 'ENOENT') return [];
    throw error;
  }
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(extension))
    .map((entry) => entry.name)
    .sort();
}

function skillIdFromUrl(url, label) {
  let match = REMOTE_SKILL_RE.exec(url);
  if (!match) match = LOCAL_SKILL_RE.exec(url);
  if (!match) throw new Error(`${label}: 不支持的技能图标 URL: ${url}`);
  return match[1];
}

async function fileRecord(relativePath, extra) {
  const fullPath = path.join(ROOT, relativePath);
  const buffer = await fs.readFile(fullPath);
  const record = {
    path: toPosix(relativePath),
    bytes: buffer.length,
    sha256: sha256(buffer),
    ...extra,
  };
  return { record, buffer };
}

async function buildInventory(sourceUrls = new Map()) {
  const previous = await readManifest().catch(() => null);
  const previousSkills = new Map(
    (previous?.assets?.abilitySkills || []).map((entry) => [entry.id, entry]),
  );
  const assets = {
    mapSvgs: [],
    mapCovers: [],
    agentAvatars: [],
    abilitySkills: [],
    abilityFallbacks: [],
  };

  for (const side of ['attack', 'defense']) {
    for (const name of await listFiles(path.join(ROOT, 'public', 'maps', side), '.svg')) {
      const relativePath = `public/maps/${side}/${name}`;
      const { record, buffer } = await fileRecord(relativePath, {
        id: name.replace(/\.svg$/, ''),
        url: `/maps/${side}/${name}`,
        side,
      });
      const text = buffer.toString('utf8');
      if (!/<svg[\s>]/i.test(text) || !/viewBox=["']0 0 1100 1000["']/.test(text)) {
        throw new Error(`${relativePath}: 不是预期的 1100x1000 SVG`);
      }
      assets.mapSvgs.push(record);
    }
  }

  for (const name of await listFiles(path.join(ROOT, 'public', 'maps', 'covers'), '.webp')) {
    const relativePath = `public/maps/covers/${name}`;
    const { record } = await fileRecord(relativePath, {
      id: name.replace(/\.webp$/, ''),
      url: `/maps/covers/${name}`,
    });
    assets.mapCovers.push(record);
  }

  for (const name of await listFiles(path.join(ROOT, 'public', 'agents'), '.png')) {
    const relativePath = `public/agents/${name}`;
    const { record, buffer } = await fileRecord(relativePath, {
      id: name.replace(/\.png$/, ''),
      url: `/agents/${name}`,
    });
    const info = parsePng(buffer, relativePath);
    assets.agentAvatars.push({ ...record, ...info });
  }

  for (const name of await listFiles(path.join(ROOT, 'public', 'abilities'), '.png')) {
    const relativePath = `public/abilities/${name}`;
    const { record, buffer } = await fileRecord(relativePath, {
      id: name.replace(/\.png$/, ''),
      url: `/abilities/${name}`,
    });
    const info = parsePng(buffer, relativePath);
    assets.abilityFallbacks.push({ ...record, ...info });
  }

  for (const name of await listFiles(SKILLS_DIR, '.png')) {
    const id = name.replace(/\.png$/, '');
    if (!/^\d{2}_[cqex]$/.test(id)) throw new Error(`意外的技能图标文件名: ${name}`);
    const relativePath = `public/abilities/skills/${name}`;
    const { record, buffer } = await fileRecord(relativePath, {
      id,
      url: `/abilities/skills/${name}`,
      sourceUrl:
        sourceUrls.get(id) ||
        previousSkills.get(id)?.sourceUrl ||
        `${SKILL_SOURCE_PREFIX}${name}`,
    });
    const info = parsePng(buffer, relativePath);
    assets.abilitySkills.push({ ...record, ...info });
  }

  // 旧数据兼容：把仍然保存线上旧热链的技能图标映射到同名站内文件。
  const localAgents = await fs.readFile(LOCAL_AGENTS_PATH, 'utf8');
  const missingReferences = [];
  const seen = new Set();
  for (const match of localAgents.matchAll(/["'](\/(?:agents|abilities)\/[^"']+\.png)["']/g)) {
    const url = match[1];
    if (seen.has(url)) continue;
    seen.add(url);
    const publicPath = path.join(ROOT, 'public', decodeURIComponent(url.slice(1)));
    if (!(await pathExists(publicPath))) missingReferences.push(url);
  }
  const knownGaps = missingReferences
    .slice()
    .sort()
    .map((url) => ({
      url,
      file: decodeURIComponent(url.slice(1)),
      reason: '基准中原有的缺失回退文件；主技能图标已走 override 本地路径，不回退到这些文件',
    }));

  const digestInput = Object.entries(assets)
    .flatMap(([kind, entries]) => entries.map((entry) => `${kind}:${entry.path}:${entry.sha256}`))
    .sort()
    .join('\n');

  return {
    schemaVersion: 1,
    libraryVersion: sha256(digestInput).slice(0, 12),
    generator: 'scripts/assets/manage.mjs',
    reference: {
      repo: 'https://github.com/xiongaox/ValPoint',
      checked: 'main 树与当前仓库逐项比对：地图 SVG、30 个英雄头像和 122 个旧技能图标字节一致；封面是本仓库按 800x450 WebP 重编码的版本',
    },
    visualSpec: VISUAL_SPEC,
    sources: SOURCES,
    assets,
    knownGaps,
  };
}

function parseArgs(argv) {
  const args = { _: [] };
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (token === '--write' || token === '--refresh') {
      args[token.slice(2)] = true;
    } else if (token === '--cache' || token === '--only') {
      args[token.slice(2)] = argv[index + 1];
      index += 1;
    } else {
      args._.push(token);
    }
  }
  return args;
}

async function collectOverrideUrls(overrides) {
  const urls = [];
  for (const [agent, value] of Object.entries(overrides)) {
    const iconUrl = value?.iconUrl;
    if (!iconUrl) continue;
    for (const [slot, url] of Object.entries(iconUrl)) {
      urls.push({ agent, slot, url });
    }
  }
  return urls;
}

async function writeAtomic(filePath, buffer) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  const tempPath = `${filePath}.tmp-${process.pid}`;
  await fs.writeFile(tempPath, buffer);
  try {
    await fs.rename(tempPath, filePath);
  } catch (error) {
    await fs.writeFile(filePath, buffer);
    await fs.rm(tempPath, { force: true });
    if (error && error.code !== 'EEXIST' && error.code !== 'EPERM') throw error;
  }
}

async function downloadOrReadSource(sourceUrl, cacheDir) {
  const cacheFile = cacheDir ? path.join(cacheDir, path.basename(sourceUrl)) : null;
  if (cacheFile && (await pathExists(cacheFile))) {
    return { buffer: await fs.readFile(cacheFile), from: 'cache' };
  }
  const response = await fetch(sourceUrl, {
    redirect: 'follow',
    signal: AbortSignal.timeout(30000),
    headers: {
      accept: 'image/png,image/*;q=0.8,*/*;q=0.1',
      'user-agent': 'ValPointAssetSync/1.0',
    },
  });
  if (!response.ok) throw new Error(`${sourceUrl} -> HTTP ${response.status}`);
  const buffer = Buffer.from(await response.arrayBuffer());
  return { buffer, from: 'network' };
}

async function syncIcons(args) {
  const overrides = await readJson(OVERRIDE_PATH);
  const previous = await readManifest().catch(() => null);
  const urls = await collectOverrideUrls(overrides);
  const byId = new Map();
  const sourceUrls = new Map();
  for (const { agent, slot, url } of urls) {
    const id = skillIdFromUrl(url, `${agent}.${slot}`);
    byId.set(id, url);
    if (REMOTE_SKILL_RE.test(url)) sourceUrls.set(id, url);
  }
  for (const entry of previous?.assets?.abilitySkills || []) {
    if (entry.sourceUrl && !sourceUrls.has(entry.id)) sourceUrls.set(entry.id, entry.sourceUrl);
  }

  let only = null;
  if (args.only) only = new Set(args.only.split(',').filter(Boolean));
  const ids = [...byId.keys()].sort().filter((id) => !only || only.has(id));
  if (ids.length === 0) throw new Error('未找到技能图标 URL');

  const cacheDir = args.cache ? path.resolve(args.cache) : null;
  let written = 0;
  let cached = 0;
  let fetched = 0;
  const hashes = new Map();
  for (const id of ids) {
    const name = `${id}.png`;
    const dest = path.join(SKILLS_DIR, name);
    const sourceUrl = sourceUrls.get(id) || `${SKILL_SOURCE_PREFIX}${name}`;
    let buffer;
    if (!args.refresh && (await pathExists(dest))) {
      buffer = await fs.readFile(dest);
    } else {
      const result = await downloadOrReadSource(sourceUrl, cacheDir);
      buffer = result.buffer;
      parsePng(buffer, `${id} (source ${sourceUrl})`);
      await writeAtomic(dest, buffer);
      written += 1;
      if (result.from === 'cache') cached += 1;
      else fetched += 1;
    }
    const info = parsePng(buffer, dest);
    if (info.width < 16 || info.height < 16) throw new Error(`${name}: 尺寸异常 ${info.width}x${info.height}`);
    hashes.set(id, sha256(buffer));
  }
  for (const { id, url } of [...byId.entries()].map(([id, url]) => ({ id, url }))) {
    if (hashes.has(id)) continue;
    const dest = path.join(SKILLS_DIR, `${id}.png`);
    const buffer = await fs.readFile(dest);
    parsePng(buffer, dest);
    hashes.set(id, sha256(buffer));
  }

  for (const { agent, slot, url } of urls) {
    const id = skillIdFromUrl(url, `${agent}.${slot}`);
    const hash = hashes.get(id);
    if (!hash) throw new Error(`缺少技能图标哈希: ${id}`);
    overrides[agent].iconUrl[slot] = `/abilities/skills/${id}.png?v=${hash.slice(0, 8)}`;
  }
  await writeJson(OVERRIDE_PATH, overrides);
  const manifest = await buildInventory(sourceUrls);
  await writeJson(MANIFEST_PATH, manifest);
  const totalBytes = manifest.assets.abilitySkills.reduce((sum, item) => sum + item.bytes, 0);
  console.log(
    `sync-icons ok: ids=${ids.length} written=${written} cache=${cached} network=${fetched} total=${manifest.assets.abilitySkills.length} bytes=${totalBytes} libraryVersion=${manifest.libraryVersion}`,
  );
}

async function verify() {
  const errors = [];
  const warnings = [];
  let manifest;
  try {
    manifest = await readManifest();
  } catch (error) {
    console.error(`FAILED: 读取资产清单失败: ${error.message}`);
    process.exitCode = 1;
    return;
  }
  const assets = manifest.assets || {};
  const groups = ['mapSvgs', 'mapCovers', 'agentAvatars', 'abilitySkills', 'abilityFallbacks'];
  const byPath = new Map();
  for (const group of groups) {
    for (const entry of assets[group] || []) {
      const fullPath = path.join(ROOT, entry.path);
      byPath.set(entry.path, entry);
      let buffer;
      try {
        buffer = await fs.readFile(fullPath);
      } catch {
        errors.push(`缺失文件: ${entry.path}`);
        continue;
      }
      if (buffer.length !== entry.bytes) errors.push(`字节数不一致: ${entry.path}`);
      if (sha256(buffer) !== entry.sha256) errors.push(`哈希不一致: ${entry.path}`);
      if (group === 'mapSvgs') {
        if (!/<svg[\s>]/i.test(buffer.toString('utf8'))) errors.push(`不是 SVG: ${entry.path}`);
      } else if (group !== 'mapCovers') {
        try {
          const info = parsePng(buffer, entry.path);
          if (entry.width && entry.height && (info.width !== entry.width || info.height !== entry.height)) {
            errors.push(`PNG 尺寸与清单不一致: ${entry.path}`);
          }
        } catch (error) {
          errors.push(error.message);
        }
      }
    }
  }
  const expected = {
    mapSvgs: 26,
    mapCovers: 13,
    agentAvatars: 31,
    abilitySkills: 120,
    abilityFallbacks: 123,
  };
  for (const [group, count] of Object.entries(expected)) {
    if ((assets[group] || []).length !== count) {
      errors.push(`数量异常: ${group} 期望 ${count}，实际 ${(assets[group] || []).length}`);
    }
  }

  const overrides = await readJson(OVERRIDE_PATH);
  const urls = await collectOverrideUrls(overrides);
  const skillById = new Map((assets.abilitySkills || []).map((entry) => [entry.id, entry]));
  const usedIds = new Set();
  for (const { agent, slot, url } of urls) {
    const match = LOCAL_SKILL_RE.exec(url);
    if (!match) {
      errors.push(`override 仍有非本地/不合规图标 URL: ${agent}.${slot}`);
      continue;
    }
    const [, id, version] = match;
    usedIds.add(id);
    const entry = skillById.get(id);
    if (!entry) errors.push(`override 引用了清单外图标: ${id}`);
    else if (entry.sha256.slice(0, 8) !== version) errors.push(`版本参数不匹配: ${id}`);
  }
  if (usedIds.size !== 120) errors.push(`override 唯一图标数异常: ${usedIds.size}`);
  if (urls.some(({ url }) => url.includes('game.gtimg.cn'))) errors.push('override 仍含 gtimg 热链');

  // 参考数据与旧回退文件的存在性检查。
  const localAgents = await fs.readFile(LOCAL_AGENTS_PATH, 'utf8');
  const knownGaps = new Set((manifest.knownGaps || []).map((entry) => entry.url));
  const seenRefs = new Set();
  let unresolved = 0;
  for (const match of localAgents.matchAll(/["'](\/(?:agents|abilities)\/[^"']+\.png)["']/g)) {
    const url = match[1];
    if (seenRefs.has(url)) continue;
    seenRefs.add(url);
    const fullPath = path.join(ROOT, 'public', decodeURIComponent(url.slice(1)));
    if (!(await pathExists(fullPath))) {
      if (knownGaps.has(url)) unresolved += 1;
      else errors.push(`localAgents 引用了不存在且未登记的文件: ${url}`);
    }
  }

  if (manifest.libraryVersion !== sha256(
    Object.entries(assets)
      .flatMap(([kind, entries]) => entries.map((entry) => `${kind}:${entry.path}:${entry.sha256}`))
      .sort()
      .join('\n'),
  ).slice(0, 12)) {
    errors.push('libraryVersion 与文件哈希不一致');
  }

  if (errors.length) {
    console.error(`assets:verify FAILED (${errors.length})`);
    for (const error of errors.slice(0, 30)) console.error(` - ${error}`);
    if (errors.length > 30) console.error(` - ... 其余 ${errors.length - 30} 项`);
    process.exitCode = 1;
    return;
  }
  const counts = groups.map((group) => `${group}=${assets[group].length}`).join(', ');
  console.log(
    `assets:verify OK — ${counts}; refs=${urls.length}; uniqueSkillRefs=${usedIds.size}; knownGaps=${unresolved}; libraryVersion=${manifest.libraryVersion}`,
  );
  if (warnings.length) for (const warning of warnings) console.warn(`WARN ${warning}`);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const command = args._[0];
  if (command === 'sync-icons') return syncIcons(args);
  if (command === 'inventory') {
    const manifest = await buildInventory();
    if (args.write) await writeJson(MANIFEST_PATH, manifest);
    console.log(
      `inventory ${args.write ? 'written' : 'dry-run'}: maps=${manifest.assets.mapSvgs.length}+${manifest.assets.mapCovers.length} agents=${manifest.assets.agentAvatars.length} skills=${manifest.assets.abilitySkills.length} fallbacks=${manifest.assets.abilityFallbacks.length} gaps=${manifest.knownGaps.length} libraryVersion=${manifest.libraryVersion}`,
    );
    return;
  }
  if (command === 'verify') return verify();
  console.error('用法: node scripts/assets/manage.mjs <sync-icons|inventory|verify> [options]');
  process.exitCode = 1;
}

main().catch((error) => {
  console.error(error?.stack || String(error));
  process.exitCode = 1;
});
