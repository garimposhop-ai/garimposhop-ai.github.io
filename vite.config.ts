import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
import viteCompression from "vite-plugin-compression";
import {imagetools} from "vite-imagetools"

// https://vitejs.dev/config/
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
	plugins: [
		preact({
			prerender: {
				enabled: true,
				renderTarget: '#app',
				additionalPrerenderRoutes: ['/404'],
				previewMiddlewareEnabled: true,
				previewMiddlewareFallback: '/500',
			},
		}),
		viteCompression({ algorithm: "brotliCompress" }), // gera .br
    	viteCompression({ algorithm: "gzip" }),           // gera .gzc
		imagetools()
	],
	/*
	Blocked request. This host ("rk322x-box.tail656388.ts.net") is not allowed.
	To allow this host, add "rk322x-box.tail656388.ts.net" to `server.allowedHosts` in vite.config.js.

	Esse erro vem do Vite: ele bloqueia requisições de hosts que não estão explicitamente permitidos. Isso é uma medida de segurança contra host header attacks.	
	*/
  server: {
    host: true, // escuta em todas as interfaces
    port: 5173,      // porta padrão, pode mudar se quiser
    allowedHosts: true
	/*[
      "*"
		//'rk322x-box.tail656388.ts.net', // libera esse host específico
      //'localhost',                    // libera localhost
      //'127.0.0.1'                     // libera loopback
      // você pode adicionar outros domínios/IPs conforme necessário
	  ]*/
	}
});
