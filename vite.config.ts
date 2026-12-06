import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// base 使用相对路径：可直接部署到 GitHub Pages 的项目子路径（/repo-name/）而无需改动配置。
// 若部署在用户/组织主页根路径，保持 './' 同样可用。
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 1200,
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
