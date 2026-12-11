import {defineConfig} from 'vite';
import {createApi} from './server/store.js';

export default defineConfig({
  plugins:[{
    name:'rebirth-store-api',
    configureServer(server){server.middlewares.use(createApi());},
    configurePreviewServer(server){server.middlewares.use(createApi());},
  }],
});
