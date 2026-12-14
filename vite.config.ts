import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
  plugins: [svelte({ configFile: false, emitCss: false }), {
    name: 'toolbar-fragment',
    generateBundle(_, bundle) {
      const entry = bundle['toolbar.js'];
      if (entry?.type !== 'chunk') throw new Error('Missing toolbar bundle');
      const code = entry.code.replace(/<\/script/gi, '<\\/script');
      this.emitFile({ type: 'asset', fileName: 'toolbar.html', source: `<script>${code}</script>` });
      delete bundle['toolbar.js'];
    }
  }],
  build: {
    lib: { entry: 'src/main.ts', name: 'Toolbar', formats: ['iife'], fileName: () => 'toolbar.js' }
  }
});
