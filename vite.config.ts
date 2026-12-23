import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3208,
    strictPort: true,
    hmr: {
      timeout: 60000,
    },
    proxy: {
      // 开发环境：将 /wiki/ 请求代理到 VitePress 开发服务器
      // 注意：使用 /wiki/ 而非 /wiki，避免匹配到 /wiki.html
      '/wiki/': {
        target: 'http://localhost:5173',
        changeOrigin: true,
      },
    },
  },
  appType: 'mpa', // 多页应用模式，禁用 SPA 路由回退
  build: {
    rollupOptions: {
      input: {
        board: resolve(__dirname, 'board.html'),
        main: resolve(__dirname, 'index.html'), // 共享库 (默认首页)
        personal: resolve(__dirname, 'user.html'), // 个人库
        admin: resolve(__dirname, 'admin.html'),
        notFound: resolve(__dirname, '404.html'), // 404 页面
      },
      output: {
        // 把几个大且稳定的三方库拆成独立 chunk：
        // - 首屏不再被单个「Lightbox-xxx.js」等共享块拖走全部体积
        // - 打补丁时这些文件名/哈希不变，浏览器缓存可复用
        // 注意：ali-oss / cos-js-sdk-v5 / qiniu-js 已是动态 import，不能在这里指定名字，
        // 否则会把它们并回静态 chunk 重新变成首屏加载。
        manualChunks(id: string) {
          if (!id.includes('node_modules')) return undefined;
          const p = id.replace(/\\/g, '/');
          if (/\/node_modules\/(react|react-dom|scheduler)\//.test(p)) return 'vendor-react';
          if (p.includes('/node_modules/lucide-react/')) return 'vendor-icons';
          if (p.includes('/node_modules/@supabase/')) return 'vendor-supabase';
          if (p.includes('/node_modules/leaflet/')) return 'vendor-leaflet';
          return undefined;
        },
      },
    },
  },
});
