/**
 * 生成地图选择器封面（压缩用）。
 *
 * 用法（在项目根目录）：
 *   node "scripts/gen-map-covers.mjs"
 *   node "scripts/gen-map-covers.mjs" --src D:\path\to\orig --width 800 --height 450 --quality 70
 *
 * 说明：
 * - 默认从 --src 读取原图（默认 D:\app\deepseekharness\工作区\valpoint-audit\map-covers-orig），
 *   输出覆盖 public/maps/covers/*.webp。
 * - 固定 800x450 裁切居中（cover 语义），质量 70。原图保留在 --src，随时可回滚。
 */
import { readdirSync, statSync, mkdirSync } from 'node:fs';
import { join, extname, basename } from 'node:path';
import { createRequire } from 'node:module';

// sharp 只在生成图片时需要，不进入项目依赖：优先用本机已装的，找不到再报错提示。
const require = createRequire(import.meta.url);
let sharp;
try {
  sharp = require('sharp');
} catch {
  sharp = require('D:/dsh-plugins/cf-audit/node_modules/sharp');
}

const args = process.argv.slice(2);
const getArg = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

const src = getArg('src', 'D:\\app\\deepseekharness\\工作区\\valpoint-audit\\map-covers-orig');
const out = getArg('out', 'public/maps/covers');
const width = Number(getArg('width', 800));
const height = Number(getArg('height', 450));
const quality = Number(getArg('quality', 70));

mkdirSync(out, { recursive: true });

const files = readdirSync(src).filter((f) => /\.(webp|png|jpe?g)$/i.test(f));
let before = 0;
let after = 0;
const rows = [];

for (const file of files) {
  const from = join(src, file);
  const to = join(out, `${basename(file, extname(file))}.webp`);
  const srcSize = statSync(from).size;
  await sharp(from).resize(width, height, { fit: 'cover', position: 'centre' }).webp({ quality }).toFile(to);
  const dstSize = statSync(to).size;
  before += srcSize;
  after += dstSize;
  rows.push([file, srcSize, dstSize]);
}

rows.sort((a, b) => b[1] - a[1]);
for (const [file, a, b] of rows) {
  console.log(`${file}: ${(a / 1024).toFixed(0)} KB -> ${(b / 1024).toFixed(0)} KB`);
}
console.log(`合计 ${(before / 1024 / 1024).toFixed(2)} MB -> ${(after / 1024).toFixed(0)} KB（${files.length} 张，${width}x${height} q${quality}）`);
