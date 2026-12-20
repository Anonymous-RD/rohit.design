import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  css: {
    preprocessorOptions: {
      scss: {
        silenceDeprecations: ['legacy-js-api', 'slash-div', 'import', 'global-builtin', 'color-functions'],
      },
    },
  },
  server: {
    port: 5173,
    open: false,
  },
});
