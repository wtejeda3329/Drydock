import {defineConfig} from 'vite'
import tailwindcss from '@tailwindcss/vite'

/**
 * The compiled stylesheet for projects without Tailwind (`npm run build:package`): src/package/compiled.css → 
 * dist-package/drydock.compiled.css, with the open-license fonts copied to dist-package/fonts/. It contains Tailwind's
 * preflight, the tokens, every utility the components use and every composite text style (safelisted).
 */
export default defineConfig({
    publicDir: false,
    plugins: [tailwindcss()],
    base: './',
    build: {
        outDir: 'dist-package',
        emptyOutDir: false,
        cssMinify: false,
        rollupOptions: {
            input: 'src/package/compiled.css',
            output: {assetFileNames: (a) => (a.names?.[0] ?? a.name ?? '').endsWith('.css') ? 'drydock.compiled.css' : 'fonts/[name][extname]'},
        },
    },
})
