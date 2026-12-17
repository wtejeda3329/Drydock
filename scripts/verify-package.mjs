#!/usr/bin/env node
/**
 * The install proof (`npm run verify:package`, also run by `npm run release`): creates a fresh Vite + React 19 +
 * Tailwind v4 project in dist-package/verify/, installs the freshly packed tarball with its peers, type-checks it (as a
 * bundler project and as a NodeNext one) and builds it, then opens the built page in a browser and checks that a
 * component, a text style, a token colour, a hover state and a packaged font all resolve. Exits non-zero on any
 * failure. Screenshot: dist-package/verify/consumer.png.
 */
import {existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {execSync, spawn} from 'node:child_process'
import os from 'node:os'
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
        <h1 className="header-4xl-bold text-text-primary" data-test="title">Drydock Verify</h1>
        <p className="body-md text-text-primary">Installed from the tarball.</p>
        <div className="flex gap-md items-center">
            <Button hierarchy="primary" size="md" trailingIcon={ArrowRightIcon} data-test="button">Primary Button</Button>
            <Button hierarchy="secondary" size="md">Secondary</Button>
            <Chip>A Chip</Chip>
            <Tooltip content="Hello"><Button hierarchy="tertiary" size="sm">Hover Me</Button></Tooltip>
        </div>
        <div className="max-w-[320px]"><TextField label="Email" placeholder="you@example.com" /></div>
        <div className="p-md rounded-lg bg-surface-primary-elevation-3 primary-shadow-lg body-sm text-text-primary" data-test="card">A card on elevation 3.</div>
    </main>
)
`)
// A release runs this on the maintainer's machine, where the npm, GitHub and Cloudflare logins are, and it installs and
// runs other people's code (the security review, 2026-12-17). So: the tools are the exact versions this repository's
// own lockfile has (their dependencies still resolve fresh), no install scripts run, and the tools get a short list of
// environment variables (no tokens, no ssh agent) and an empty home folder, from npmjs.org only. A tool that goes
// looking for the real home folder by other means can still find it: only a separate machine or container stops that.
const lock = JSON.parse(readFileSync(path.join(root, 'package-lock.json'), 'utf8')).packages
const pinned = (name, range) => `${name}@${lock[`node_modules/${name}`]?.version ?? range}`
const sandbox = path.join(os.tmpdir(), `drydock-verify-home-${process.pid}`)
mkdirSync(sandbox, {recursive: true})
const passed = Object.fromEntries(['PATH', 'TMPDIR', 'LANG', 'LC_ALL', 'TERM', 'SHELL', 'USER', 'LOGNAME'].filter((k) => process.env[k] !== undefined).map((k) => [k, process.env[k]]))
const env = {...passed, HOME: sandbox, USERPROFILE: sandbox, XDG_CONFIG_HOME: path.join(sandbox, '.config'), npm_config_userconfig: path.join(sandbox, '.npmrc'), npm_config_registry: 'https://registry.npmjs.org/', npm_config_cache: process.env.npm_config_cache || path.join(os.homedir(), '.npm')}
process.on('exit', () => rmSync(sandbox, {recursive: true, force: true}))
const run = (cmd) => execSync(cmd, {cwd: dir, stdio: 'inherit', env})
console.log(`\n▸ installing ${tgz} + peers`)
const peers = [['react', '19'], ['react-dom', '19'], ['@base-ui/react', '1'], ['@phosphor-icons/react', '2'], ['tailwindcss', '4'], ['@tailwindcss/vite', '4'], ['vite', '7'], ['@vitejs/plugin-react', '5'], ['typescript', '5'], ['@types/react', '19'], ['@types/react-dom', '19']]
run(`npm install --ignore-scripts --no-audit --no-fund --loglevel=error "${path.join(pkgDir, tgz)}" ${peers.map(([n, r]) => pinned(n, r)).join(' ')}`)
if (!existsSync(path.join(dir, 'node_modules/drydock-design-system/dist/index.d.ts'))) throw new Error('the installed package has no dist/index.d.ts')
// The index: it must name the version it shipped with and describe components the package actually exports.
console.log('▸ reading drydock.json')
const manifest = JSON.parse(readFileSync(path.join(dir, 'node_modules/drydock-design-system/drydock.json'), 'utf8'))
const manifestProblems = []
if (manifest.version !== JSON.parse(readFileSync(path.join(pkgDir, 'package.json'), 'utf8')).version) manifestProblems.push(`drydock.json says ${manifest.version}, the package says otherwise`)
if (!manifest.tokens.colors.includes('primary-action')) manifestProblems.push('drydock.json is missing the primary-action colour')
if (!manifest.textStyles.includes('header-4xl-bold')) manifestProblems.push('drydock.json is missing header-4xl-bold')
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
run(`npm install --ignore-scripts --no-audit --no-fund --loglevel=error ${pinned('eslint', '9')}`)
const lint = JSON.parse(execSync('npx eslint -f json lint-fixture.jsx || true', {cwd: dir, encoding: 'utf8', env}))
const caught = new Set((lint[0]?.messages ?? []).map((m) => m.ruleId))
const wanted = ['drydock/no-raw-values', 'drydock/spacing-axis', 'drydock/use-text-styles', 'drydock/literal-class-names']
const missed = wanted.filter((r) => !caught.has(r))
if (missed.length) { console.error(`\n✗ the packaged ESLint plugin missed: ${missed.join(', ')}`); process.exit(1) }
console.log(`  all four rules fired from drydock-design-system/eslint`)
// The cases the rules used to miss (review, 2026-12-11): each line must draw its rule, and the last line none.
const cases = [
    ['drydock/no-raw-values', "export const a = cn('flex', {'bg-[#ff0000]': on})"],
    ['drydock/use-text-styles', "export const b = clsx({'font-bold py-md': on})"],
    ['drydock/literal-class-names', 'export const c = cn({[`bg-${tone}-action`]: on})'],
    ['drydock/spacing-axis', 'export const d = <div className="gap-y-md" />'],
    ['drydock/spacing-axis', 'export const e = <div className="space-x-density-sm" />'],
    ['drydock/no-raw-values', 'export const f = <div className="w-[320px] bg-[#f00]/50" />'],
    ['drydock/no-raw-values', 'export const g = <div className="w-[320px] text-[#f00]!" />'],
    ['drydock/no-raw-values', 'export const h = <div className="w-[320px] [color:#f00]" />'],
    ['drydock/literal-class-names', 'export const i = `rounded-pill bg-${tone}-action`'],
    [null, 'export const j = brand.colors[`text-on-${tone}`] ?? <div className="gap-y-density-md gap-x-md bg-primary-action/50" />'],
]
writeFileSync(path.join(dir, 'lint-cases.jsx'), cases.map(([, code]) => code).join('\n'))
const found = JSON.parse(execSync('npx eslint -f json lint-cases.jsx || true', {cwd: dir, encoding: 'utf8', env}))[0]?.messages ?? []
const wrongCases = cases.flatMap(([want, code], i) => {
    const got = found.filter((m) => m.line === i + 1).map((m) => m.ruleId)
    return (want ? got.includes(want) : got.length === 0) ? [] : [`${code}  → wanted ${want ?? 'nothing'}, got ${got.join(', ') || 'nothing'}`]
})
if (wrongCases.length) { console.error('\n✗ the packaged ESLint plugin got these wrong:\n  - ' + wrongCases.join('\n  - ')); process.exit(1) }
console.log(`  and the ${cases.length} cases it used to get wrong`)

console.log('▸ type-checking'); run('npx tsc -p tsconfig.json')

// The same package read the way Node reads it. A project on moduleResolution node16 / nodenext resolves the .d.ts files
// as ES modules ("type": "module"), where an extensionless relative specifier finds nothing: every component reads as
// not exported (TS2305) while the bundler check above passes. One file, its own config; the @ts-expect-error fails the
// check if a prop type has quietly become `any`. No icon is imported: @phosphor-icons/react's own index has the same
// extensionless specifiers (2.1.10), so under NodeNext its named icons are missing; that is Phosphor's to fix.
mkdirSync(path.join(dir, 'nodenext'), {recursive: true})
w('nodenext/consumer.tsx', `import {Button, Chip, TextField, Tooltip, type ButtonProps} from 'drydock-design-system'
const primary: ButtonProps['hierarchy'] = 'primary'
export const App = () => (
    <div>
        <Button hierarchy={primary} size="md">Go</Button>
        <Chip>A Chip</Chip>
        <Tooltip content="Hello"><TextField label="Email" /></Tooltip>
        {/* @ts-expect-error not a hierarchy */}
        <Button hierarchy="loud">No</Button>
    </div>
)
`)
w('tsconfig.nodenext.json', JSON.stringify({compilerOptions: {target: 'ES2022', lib: ['ES2022', 'DOM'], module: 'NodeNext', moduleResolution: 'NodeNext', jsx: 'react-jsx', strict: true, skipLibCheck: true, noEmit: true}, files: ['nodenext/consumer.tsx']}, null, 2))
console.log('▸ type-checking as NodeNext'); run('npx tsc -p tsconfig.nodenext.json')
console.log('▸ building'); run('npx vite build --logLevel error')

console.log('▸ rendering')
const {chromium, webkit} = await import('playwright')
const srv = spawn('npx', ['vite', 'preview', '--port', '4179', '--strictPort'], {cwd: dir, stdio: 'ignore', env})
await new Promise((r) => setTimeout(r, 2500))
let browser
try {
    // Playwright's bundled Chromium, never `channel: 'chrome'`, which drives the Chrome on this Mac.
    try { browser = await chromium.launch({ headless: true }) } catch { browser = await webkit.launch({headless: true}) }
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
    if (info.titleSize !== '32px' || info.titleWeight !== '700') fail.push(`header-4xl-bold did not apply (${info.titleSize} / ${info.titleWeight})`)
    if (info.buttonBg !== info.tokenBg) fail.push(`button background ${info.buttonBg} is not --dd-primary-action ${info.tokenBg}`)
    if (hoverBg === info.buttonBg) fail.push('button has no hover state')
    if (!info.cardShadow) fail.push('primary-shadow-lg did not apply')
    if (!info.fonts.includes('IBM Plex Sans')) fail.push(`packaged font not loaded (loaded: ${info.fonts.join(', ') || 'none'})`)
    if (errors.length) fail.push(`page errors: ${errors.slice(0, 3).join(' | ')}`)
    // exitCode, not exit(): exit() skips the finally, which left the headless browser and the preview server running
    if (fail.length) { console.error('\n✗ package verification failed:\n  - ' + fail.join('\n  - ')); process.exitCode = 1 }
    else console.log(`\n✓ package verified — ${tgz} installs, type-checks, builds and renders (dist-package/verify/consumer.png)`)
} finally {
    await browser?.close(); srv.kill()
}
