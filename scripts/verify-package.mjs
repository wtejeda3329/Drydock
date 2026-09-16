#!/usr/bin/env node
/**
 * The install proof (`npm run verify:package`, also run by `npm run release`): creates a fresh Vite + React 19 +
 * Tailwind v4 project in dist-package/verify/, installs the freshly packed tarball with its peers, type-checks and
 * builds it, then opens the built page in a browser and checks that a component, a text style, a token colour, a hover
 * state and a packaged font all resolve. Exits non-zero on any failure. Screenshot: dist-package/verify/consumer.png.
 */
import {existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {execSync, spawn} from 'node:child_process'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const pkgDir = path.join(root, 'dist-package')
const tgz = readdirSync(pkgDir).find((f) => f.endsWith('.tgz'))
if (!tgz) throw new Error('no tarball in dist-package/ — run npm run build:package first')
const dir = path.join(pkgDir, 'verify')
rmSync(dir, {recursive: true, force: true})
mkdirSync(path.join(dir, 'src'), {recursive: true})
const w = (f, s) => writeFileSync(path.join(dir, f), s)
w('package.json', JSON.stringify({name: 'drydock-verify', private: true, type: 'module', version: '0.0.0'}, null, 2))
w('index.html', `<!doctype html><html lang="en" data-brand="drydock" data-theme="dark" data-density="normal"><head><meta charset="UTF-8"/><link rel="icon" href="data:,"/><title>verify</title></head><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>`)
w('vite.config.ts', `import {defineConfig} from 'vite'\nimport react from '@vitejs/plugin-react'\nimport tailwindcss from '@tailwindcss/vite'\nexport default defineConfig({plugins: [react(), tailwindcss()]})\n`)
w('tsconfig.json', JSON.stringify({compilerOptions: {target: 'ES2022', lib: ['ES2022', 'DOM'], module: 'ESNext', moduleResolution: 'bundler', jsx: 'react-jsx', strict: true, skipLibCheck: true, noEmit: true, types: ['vite/client']}, include: ['src']}, null, 2))
w('src/index.css', `@import "drydock-design-system/drydock.css";\n`)
w('src/main.tsx', `import './index.css'
import {createRoot} from 'react-dom/client'
import {Button, Chip, TextField, Tooltip} from 'drydock-design-system'
import {ArrowRightIcon} from '@phosphor-icons/react'
createRoot(document.getElementById('root')!).render(
    <main className="p-xl flex flex-col gap-md">
        <h1 className="header-2xl-bold text-text-primary" data-test="title">Drydock Verify</h1>
        <p className="body-xl text-text-primary">Installed from the tarball.</p>
        <div className="flex gap-md items-center">
            <Button hierarchy="primary" size="md" trailingIcon={ArrowRightIcon} data-test="button">Primary Button</Button>
            <Button hierarchy="secondary" size="md">Secondary</Button>
            <Chip>A Chip</Chip>
            <Tooltip content="Hello"><Button hierarchy="tertiary" size="sm">Hover Me</Button></Tooltip>
        </div>
        <div className="max-w-[320px]"><TextField label="Email" placeholder="you@example.com" /></div>
        <div className="p-md rounded-lg bg-surface-primary-elevation-3 primary-shadow-lg body-lg text-text-primary" data-test="card">A card on elevation 3.</div>
    </main>
)
`)
const run = (cmd) => execSync(cmd, {cwd: dir, stdio: 'inherit'})
console.log(`\n▸ installing ${tgz} + peers`)
run(`npm install --no-audit --no-fund --loglevel=error "${path.join(pkgDir, tgz)}" react@19 react-dom@19 @base-ui/react@1 @phosphor-icons/react@2 tailwindcss@4 @tailwindcss/vite@4 vite@7 @vitejs/plugin-react@5 typescript@5 @types/react@19 @types/react-dom@19`)
if (!existsSync(path.join(dir, 'node_modules/drydock-design-system/dist/index.d.ts'))) throw new Error('the installed package has no dist/index.d.ts')
// The index: it must name the version it shipped with and describe components the package actually exports.
console.log('▸ reading drydock.json')
const manifest = JSON.parse(readFileSync(path.join(dir, 'node_modules/drydock-design-system/drydock.json'), 'utf8'))
const manifestProblems = []
if (manifest.version !== JSON.parse(readFileSync(path.join(pkgDir, 'package.json'), 'utf8')).version) manifestProblems.push(`drydock.json says ${manifest.version}, the package says otherwise`)
if (!manifest.tokens.colors.includes('primary-action')) manifestProblems.push('drydock.json is missing the primary-action colour')
if (!manifest.textStyles.includes('header-2xl-bold')) manifestProblems.push('drydock.json is missing header-2xl-bold')
if (!manifest.components.Button?.props?.hierarchy) manifestProblems.push('drydock.json does not describe Button.hierarchy')
for (const name of Object.keys(manifest.components)) {
    if (!existsSync(path.join(dir, 'node_modules/drydock-design-system', manifest.components[name].types))) manifestProblems.push(`drydock.json points ${name} at ${manifest.components[name].types}, which is not in the package`)
}
if (manifestProblems.length) { console.error('\n✗ drydock.json is wrong:\n  - ' + manifestProblems.slice(0, 5).join('\n  - ')); process.exit(1) }
console.log(`  ${Object.keys(manifest.components).length} components, ${manifest.tokens.colors.length} colours, ${manifest.textStyles.length} text styles — every types path resolves`)

// The plugin: a consumer's eslint.config.js loads it from the package and it catches one of each rule.
console.log('▸ linting with the packaged plugin')
writeFileSync(path.join(dir, 'eslint.config.mjs'), `import drydock from 'drydock-design-system/eslint'\nexport default [drydock.configs.recommended]\n`)
writeFileSync(path.join(dir, 'lint-fixture.jsx'), [
    "export const Bad = ({tone}) => (",
    "    <div className=\"bg-[#ff0000] py-md\">",
    "        <span className=\"font-bold\">x</span>",
    "        <span className={`text-${tone}-action`}>y</span>",
    "    </div>",
    ")",
].join('\n'))
run('npm install --no-audit --no-fund --loglevel=error eslint@9')
const lint = JSON.parse(execSync('npx eslint -f json lint-fixture.jsx || true', {cwd: dir, encoding: 'utf8'}))
const caught = new Set((lint[0]?.messages ?? []).map((m) => m.ruleId))
const wanted = ['drydock/no-raw-values', 'drydock/spacing-axis', 'drydock/use-text-styles', 'drydock/literal-class-names']
const missed = wanted.filter((r) => !caught.has(r))
if (missed.length) { console.error(`\n✗ the packaged ESLint plugin missed: ${missed.join(', ')}`); process.exit(1) }
console.log(`  all four rules fired from drydock-design-system/eslint`)

console.log('▸ type-checking'); run('npx tsc -p tsconfig.json')
console.log('▸ building'); run('npx vite build --logLevel error')

console.log('▸ rendering')
const {chromium, webkit} = await import('playwright')
const srv = spawn('npx', ['vite', 'preview', '--port', '4179', '--strictPort'], {cwd: dir, stdio: 'ignore'})
await new Promise((r) => setTimeout(r, 2500))
let browser
try {
    try { browser = await chromium.launch({channel: 'chrome', headless: true}) } catch { try { browser = await chromium.launch({headless: true}) } catch { browser = await webkit.launch({headless: true}) } }
    const page = await browser.newPage({viewport: {width: 900, height: 420}})
    const errors = []; page.on('pageerror', (e) => errors.push(String(e))); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
    await page.goto('http://localhost:4179/', {waitUntil: 'networkidle'})
    const info = await page.evaluate(() => {
        const cs = (el) => getComputedStyle(el)
        const t = document.querySelector('[data-test="title"]'), b = document.querySelector('[data-test="button"]'), c = document.querySelector('[data-test="card"]')
        const probe = document.createElement('div'); probe.style.background = 'var(--dd-primary-action)'; document.body.appendChild(probe)
        const tokenBg = cs(probe).backgroundColor; probe.remove()
        return {titleSize: cs(t).fontSize, titleWeight: cs(t).fontWeight, buttonBg: cs(b).backgroundColor, tokenBg, cardShadow: cs(c).boxShadow !== 'none', fonts: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family)}
    })
    await page.hover('[data-test="button"]'); await page.waitForTimeout(300)
    const hoverBg = await page.evaluate(() => getComputedStyle(document.querySelector('[data-test="button"]')).backgroundColor)
    await page.screenshot({path: path.join(dir, 'consumer.png')})
    const fail = []
    if (info.titleSize !== '32px' || info.titleWeight !== '700') fail.push(`header-2xl-bold did not apply (${info.titleSize} / ${info.titleWeight})`)
    if (info.buttonBg !== info.tokenBg) fail.push(`button background ${info.buttonBg} is not --dd-primary-action ${info.tokenBg}`)
    if (hoverBg === info.buttonBg) fail.push('button has no hover state')
    if (!info.cardShadow) fail.push('primary-shadow-lg did not apply')
    if (!info.fonts.includes('IBM Plex Sans')) fail.push(`packaged font not loaded (loaded: ${info.fonts.join(', ') || 'none'})`)
    if (errors.length) fail.push(`page errors: ${errors.slice(0, 3).join(' | ')}`)
    if (fail.length) { console.error('\n✗ package verification failed:\n  - ' + fail.join('\n  - ')); process.exit(1) }
    console.log(`\n✓ package verified — ${tgz} installs, type-checks, builds and renders (dist-package/verify/consumer.png)`)
} finally {
    await browser?.close(); srv.kill()
}
