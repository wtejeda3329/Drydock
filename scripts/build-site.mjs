#!/usr/bin/env node
/**
 * Assembles dist/ for deployment (`npm run build:site`; `npm run deploy` then runs `wrangler deploy`):
 *   dist/                the site (tsc -b && vite build), each route prerendered with sitemap.xml, llms.txt,
 *                        llms-full.txt, _redirects and 404.html (scripts/prerender-site.mjs)
 *   dist/storybook/      the component reference (storybook build)
 *   dist/package/        the installable package: <name>-<version>.tgz, <name>.tgz (latest) and index.json
 * The site holds only the version being built: dist/ is rebuilt from scratch, so each deploy replaces the tarball and
 * the alias, and the previous version's file is gone. A version npm already has is npm's own file, byte for byte. The site's tarball is therefore always the LATEST release, never a
 * pinned one; a project that pins a version installs it from npm (docs/DRYDOCK-INSTALL.md says so).
 */
import {cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {execSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import os from 'node:os'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {allowMissingFonts, explainMissingFonts, missingCommercialFonts} from './commercial-fonts.mjs'
import {storybookDocsIds} from './guide-pages.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const run = (cmd) => execSync(cmd, {cwd: root, stdio: 'inherit'})
const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'))

// The commercial fonts aren't in git (scripts/commercial-fonts.mjs). Without them the site still builds, in fallback
// faces, so stop unless that's asked for: drydock.design never deploys without its brand faces.
const missingFonts = missingCommercialFonts()
if (missingFonts.length) {
    console.error(`\n${explainMissingFonts(missingFonts)}\n`)
    if (!allowMissingFonts()) process.exit(1)
}

run('node scripts/build-package.mjs')
run('npx tsc -b && npx vite build')
run('node scripts/prerender-site.mjs') // every route as real HTML, sitemap.xml, llms.txt, _redirects, 404.html
run('npx storybook build --quiet')

const dist = path.join(root, 'dist')
rmSync(path.join(dist, 'storybook'), {recursive: true, force: true})
cpSync(path.join(root, 'storybook-static'), path.join(dist, 'storybook'), {recursive: true})
// Wrangler uploads everything in dist/ but what .assetsignore names: never an .env or .npmrc (copied from public/), a key
// or a log, whatever the build left there (the security review, 2026-12-17).
writeFileSync(path.join(dist, '.assetsignore'), ['.env*', '.dev.vars*', '.npmrc', '.git', '.claude', '.idea', '.vscode', '.DS_Store', '*.local', '*.sw?', 'logs', '*.pem', '*.key', '*.p12', '*.log', ''].join('\n'))
// Storybook copies public/ into its build: the site's own _headers and robots.txt only mean something at the root, and
// project.json is Storybook's telemetry summary, which nothing reads.
for (const file of ['_headers', '_redirects', 'robots.txt', 'project.json']) rmSync(path.join(dist, 'storybook', file), {force: true})
// Storybook's page says "storybook - Storybook" until its script names the story: a link preview and a reader without
// scripts see that, so the static title says what it is (the manager still retitles each story as it opens).
const sbIndex = path.join(dist, 'storybook/index.html')
const sbHtml = readFileSync(sbIndex, 'utf8')
if (!/<title>[^<]*<\/title>/.test(sbHtml)) throw new Error('storybook-static/index.html has no <title>: update scripts/build-site.mjs')
writeFileSync(sbIndex, sbHtml.replace(/<title>[^<]*<\/title>/, () => '<title>Component Reference · Drydock Design System</title>'))
// Its link-preview picture (.storybook/main.ts names it) is one the prerender made, so it's in dist/ already.
{
    const image = sbHtml.match(/<meta property="og:image" content="https:\/\/drydock\.design(\/[^"]+)"/)?.[1]
    if (!image || !existsSync(path.join(dist, image))) throw new Error(`Storybook's og:image (${image}) is not a picture in dist/: see .storybook/main.ts and scripts/og-images.mjs`)
}
// Every usage guide's page (/docs/<component>, scripts/guide-pages.mjs) links its Storybook page, read from the .mdx
// before Storybook was built: each must be in the built index, or the link opens Storybook's "not found".
{
    const entries = JSON.parse(readFileSync(path.join(dist, 'storybook/index.json'), 'utf8')).entries
    const missing = Object.entries(storybookDocsIds(root)).filter(([, id]) => !entries[id])
    if (missing.length) throw new Error(`a usage guide's page links a Storybook page that doesn't exist: ${missing.map(([n, id]) => `${n} → ${id}`).join(', ')} (scripts/guide-pages.mjs, storybookDocsIds)`)
}

const tgz = readdirSync(path.join(root, 'dist-package')).find((f) => f.endsWith('.tgz'))
if (!tgz) throw new Error('no package tarball in dist-package/')
mkdirSync(path.join(dist, 'package'), {recursive: true})
// A version npm already has is served as npm has it, byte for byte: a deploy between releases rebuilt the tarball from
// main and served it under the released number, so the site's 0.7.7 and npm's 0.7.7 were different files (the security
// review, 2026-12-17). A version npm doesn't have yet (a release builds before it publishes) is the file just built,
// which is the one the release then publishes. index.json says which, with the file's integrity either way.
const integrityOf = (file) => `sha512-${createHash('sha512').update(readFileSync(file)).digest('base64')}`
let served = path.join(root, 'dist-package', tgz)
let source = 'build'
// npm's own registry, named every time: a .npmrc or npm_config_registry (`npm run` exports a project's) could point
// npm elsewhere, and the integrity check would then compare that registry's file with itself.
const NPM = 'https://registry.npmjs.org/'
let published = null
try {
    published = JSON.parse(execSync(`npm view ${pkg.name}@${pkg.version} dist --json --registry=${NPM}`, {cwd: os.tmpdir(), stdio: ['ignore', 'pipe', 'ignore']}).toString() || 'null')
} catch (e) {
    // npm answers a version it doesn't have with E404 (a release builds before it publishes). Anything else is no answer.
    let code
    try { code = JSON.parse(e.stdout?.toString() || '{}').error?.code } catch { /* not JSON */ }
    if (code !== 'E404') {
        if (process.env.DRYDOCK_OFFLINE_BUILD !== '1') throw new Error(`couldn't ask npm whether ${pkg.name}@${pkg.version} is published (${code ?? 'no answer'}). Build online, or set DRYDOCK_OFFLINE_BUILD=1 for a build to look at locally (a deploy refuses it)`)
        console.warn(`\n▸ DRYDOCK_OFFLINE_BUILD: /package/ serves the file just built\n`)
    }
}
if (published && !String(published.tarball ?? '').startsWith(`${NPM}${pkg.name}/-/`)) throw new Error(`npm's answer for ${pkg.name}@${pkg.version} points outside npmjs.org: ${published.tarball}`)
if (published?.integrity) {
    const tmp = mkdtempSync(path.join(os.tmpdir(), 'drydock-npm-'))
    execSync(`npm pack ${pkg.name}@${pkg.version} --pack-destination . --silent --registry=${NPM}`, {cwd: tmp, stdio: ['ignore', 'ignore', 'inherit']})
    served = path.join(tmp, readdirSync(tmp).find((f) => f.endsWith('.tgz')))
    if (integrityOf(served) !== published.integrity) throw new Error(`npm's ${pkg.name}@${pkg.version} doesn't match its own integrity`)
    source = 'npm'
}
cpSync(served, path.join(dist, 'package', tgz))
cpSync(served, path.join(dist, 'package', `${pkg.name}.tgz`)) // the latest alias, unpinned
const built = JSON.parse(readFileSync(path.join(root, 'dist-package/package.json'), 'utf8'))
const index = {name: pkg.name, version: pkg.version, latest: `${pkg.name}.tgz`, file: tgz, source, integrity: integrityOf(served), ...(source === 'build' ? {drydock: built.drydock} : {})}
writeFileSync(path.join(dist, 'package/index.json'), JSON.stringify(index, null, 2) + '\n')
console.log(`\nsite → dist/ (storybook at /storybook/, package at /package/${tgz}, ${source === 'npm' ? "npm's published file" : 'the file just built'})`)
