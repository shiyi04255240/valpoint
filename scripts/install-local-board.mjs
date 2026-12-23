import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const root = process.argv[2] || 'D:/app/valoplant/ValoPlant Local/app/web';
const output = 'public/board-local';
function install(file) {
  const src = path.join(root, file);
  if (fs.statSync(src).isDirectory()) {
    for (const name of fs.readdirSync(src)) install(file + '/' + name);
    return;
  }
  if (file.startsWith('assets/assets/audio/') || /\.(mp3|ogg|wav|aac|flac|m4a|mp4|webm)$/i.test(file)) return;
  const dest = path.join(output, file);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (!/\.(html|js)$/.test(file)) return fs.copyFileSync(src, dest);
  let code = fs.readFileSync(src, 'utf8');
  if (file === 'index.html') {
    code = code
      .replace('platform.name.toLowerCase()', "(platform.name || '').toLowerCase()")
      .replace('<base href="/">', '<base href="/board-local/">')
      .replace(
        /<script>performance.mark\('vp-navigation'\);.*?<\/script>/,
        `<script>
history.replaceState(null,'','/zh/private');
performance.mark('vp-navigation');
window.__valoplantReady=import('/board-local/local/store.js').then(store=>store.ready);
</script>`,
      )
      .replace(/<link [^>]*(alternate|canonical|workspace\.css)[^>]*>/g, '')
      .replace(
        '<head>',
        `<head><meta name="robots" content="noindex"><meta http-equiv="Content-Security-Policy" content="connect-src 'self' data: blob:; img-src 'self' data: blob:; media-src 'none'; frame-src 'none'; font-src 'self' data:; script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:">`,
      );
    assert(code.includes('store.ready') && code.includes('base href="/board-local/"'));
  }
  if (file === 'local/store.js') {
    code = code.replace(
      /export const workspace = createWorkspaceStore\(.*?\);/,
      'export const workspace = createWorkspaceStore();',
    );
    assert(code.includes('export const workspace = createWorkspaceStore();'));
  }
  if (file.startsWith('vendor/firebasejs/'))
    code = code.replaceAll("from '/local/", "from '/board-local/local/");
  fs.writeFileSync(dest, code);
}
for (const file of [
  'index.html',
  'local/store.js',
  'local/firebasejs',
  'local-config.js',
  'main.dart.js',
  'assets',
  'js',
  'canvaskit',
  'vendor',
  'favicon.png',
  'icons',
  'manifest.json',
  'version.json',
])
  install(file);
