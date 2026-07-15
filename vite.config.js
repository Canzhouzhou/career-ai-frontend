import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'
import path from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        // 本地调试：默认走本机后端 8080；如需走 docker nginx，可设置 VITE_PROXY_TARGET=http://localhost
        target: process.env.VITE_PROXY_TARGET || 'http://localhost:8080',
        changeOrigin: true,
        secure: false,
        configure: (proxy, _options) => {
          proxy.on('proxyReq', (proxyReq, req, _res) => {
            // 确保请求头被正确传递
            console.log('代理请求:', req.method, req.url)
          })
        },
      },
    },
  },
  build: {
    // 输出到后端的static目录
    outDir: path.resolve(__dirname, '../src/main/resources/static'),
    emptyOutDir: true, // 构建前清空输出目录
    assetsDir: 'assets',
    rollupOptions: {
      output: {
        manualChunks: {
          'element-plus': ['element-plus'],
          'vue-vendor': ['vue', 'vue-router', 'pinia'],
        },
      },
    },
  },
})
