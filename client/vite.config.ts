import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 5173,
    proxy: {
      // Cấu hình Proxy quan trọng
      '/api': {
        target: 'http://localhost:3000', // Trỏ đúng về cổng server đang chạy
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path // Giữ nguyên đường dẫn /api
      },
      // Cấu hình Proxy cho ảnh upload
      '/uploads': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        secure: false
      }
    }
  }
});