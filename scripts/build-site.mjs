#!/usr/bin/env node
/**
 * Assembles dist/ for deployment (`npm run build:site`; `npm run deploy` then runs `wrangler deploy`):
 *   dist/                the site (tsc -b && vite build), each route prerendered with sitemap.xml, llms.txt,
 *                        llms-full.txt, _redirects and 404.html (scripts/prerender-site.mjs)
 *   dist/storybook/      the component reference (storybook build)
 *   dist/package/        the installable package: <name>-<version>.tgz, <name>.tgz (latest) and index.json
 * The site holds only the version being built: dist/ is rebuilt from scratch, so each deploy replaces the tarball and
 * the alias, and the previous version's file is gone. The site's tarball is therefore always the LATEST release, never a
 * pinned one; a project that pins a version installs it from npm (docs/DRYDOCK-INSTALL.md says so).
 */
import {cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {execSync} from 'node:child_process'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {allowMissingFonts, explainMissingFonts, missingCommercialFonts} from './commercial-fonts.mjs'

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
// Storybook copies public/ into its build: the site's own _headers and robots.txt only mean something at the root, and
// project.json is Storybook's telemetry summary, which nothing reads.
for (const file of ['_headers', '_redirects', 'robots.txt', 'project.json']) rmSync(path.join(dist, 'storybook', file), {force: true})
// Storybook's page says "storybook - Storybook" until its script names the story: a link preview and a reader without
// scripts see that, so the static title says what it is (the manager still retitles each story as it opens).
const sbIndex = path.join(dist, 'storybook/index.html')
const sbHtml = readFileSync(sbIndex, 'utf8')
if (!/<title>[^<]*<\/title>/.test(sbHtml)) throw new Error('storybook-static/index.html has no <title>: update scripts/build-site.mjs')
writeFileSync(sbIndex, sbHtml.replace(/<title>[^<]*<\/title>/, () => '<title>Component Reference · Drydock</title>'))

const tgz = readdirSync(path.join(root, 'dist-package')).find((f) => f.endsWith('.tgz'))
if (!tgz) throw new Error('no package tarball in dist-package/')
mkdirSync(path.join(dist, 'package'), {recursive: true})
cpSync(path.join(root, 'dist-package', tgz), path.join(dist, 'package', tgz))
cpSync(path.join(root, 'dist-package', tgz), path.join(dist, 'package', `${pkg.name}.tgz`)) // the latest alias, unpinned
const built = JSON.parse(readFileSync(path.join(root, 'dist-package/package.json'), 'utf8'))
writeFileSync(path.join(dist, 'package/index.json'), JSON.stringify({name: pkg.name, version: pkg.version, latest: `${pkg.name}.tgz`, file: tgz, drydock: built.drydock}, null, 2) + '\n')
console.log(`\nsite → dist/ (storybook at /storybook/, package at /package/${tgz})`)
