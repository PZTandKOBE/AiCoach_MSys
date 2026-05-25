import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  css: {
    preprocessorOptions: {
      scss: {
        // 明确告诉 Vite 使用现代 Sass 编译器，彻底消灭 legacy-js-api 警告
        api: 'modern-compiler'
      }
    }
  },
  server: {
    port: 5173,
    host: true,
    proxy: {
      // 代理 Spring Boot 主业务后端请求
      '/api/v1': {
        target: 'http://localhost:8081', 
        changeOrigin: true,
        rewrite: (path) => path 
      },
      // 代理 FastAPI AI 微服务请求
      '/api/ai/v1': {
        target: 'http://121.37.230.81:8000', 
        changeOrigin: true,
        rewrite: (path) => path 
      }
    }
  }
});