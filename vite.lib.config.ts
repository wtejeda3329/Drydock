import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'

/**
 * The library build (`npm run build:package`): src/index.ts → dist-package/dist as ES modules, one file per source
 * module so consumers tree-shake, with React, Base UI, Phosphor and the class helpers left external (they are peer /
 * regular dependencies of the package). Types come from tsc (tsconfig.lib.json) into the same folder.
 */
export default defineConfig({
    publicDir: false,
    plugins: [react()],
    build: {
        outDir: 'dist-package/dist',
        emptyOutDir: true,
        sourcemap: false, // no source maps: the compiled modules are readable as they are
        minify: false,
        lib: {entry: 'src/index.ts', formats: ['es']},
        rollupOptions: {
            external: [/^react($|\/)/, /^react-dom($|\/)/, /^@base-ui\/react/, /^@phosphor-icons\/react/, 'class-variance-authority', 'clsx', 'tailwind-merge'],
            output: {preserveModules: true, preserveModulesRoot: 'src', entryFileNames: '[name].js'},
        },
    },
})
