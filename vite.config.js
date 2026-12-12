import { defineConfig } from 'vite'

export default defineConfig({
        base: "/",
          build: {
    rollupOptions: {
      output: {
        entryFileNames: 'assets/[name].[hash].js',
        chunkFileNames: 'assets/[name].[hash].js',
        assetFileNames: 'assets/[name].[hash].[ext]'
      }
    }
  },
    server: {
    host: true,   // escuta em todas as interfaces
    port: 5173,        // porta padrão
    allowedHosts: true
    /*[
      'rk322x-box.tail656388.ts.net', // libera esse host específico
      'localhost',
      '127.0.0.1'
    ]*/
  }
})
