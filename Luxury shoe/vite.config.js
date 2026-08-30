import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        about: resolve(__dirname, 'about.html'),
        checkout: resolve(__dirname, 'checkout.html'),
        collections: resolve(__dirname, 'collections.html'),
        contact: resolve(__dirname, 'contact.html')
      }
    }
  }
});
