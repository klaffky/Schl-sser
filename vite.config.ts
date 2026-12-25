import {defineConfig} from 'vite';
import {viteSingleFile} from 'vite-plugin-singlefile';
export default defineConfig({plugins:[{name:'nur-quelle',transformIndexHtml:{order:'pre',handler:h=>h.replace(/<!--nur-quelle-->[\s\S]*?<!--\/nur-quelle-->\n?/,'')}},viteSingleFile()],build:{target:'es2022',assetsInlineLimit:1e8,chunkSizeWarningLimit:4000}});
