import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSecurityPlugin } from './viteSecurityPlugin';

export default defineConfig({
    plugins: [react(), viteSecurityPlugin()],
    // Define o caminho base relativo para funcionar em qualquer subpasta do GitHub Pages:
    base: './',
});