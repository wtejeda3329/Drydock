#!/usr/bin/env node
/**
 * Add open-license typefaces to the Builder's self-hosted library.
 *
 *   node scripts/fetch-builder-fonts.mjs "Family Name:tag,tag" ["Other Family:tag" ...]
 *   tags: sans | serif | slab | script | handwritten | display | condensed | rounded | geometric | mono | blackletter | retro
 *   (a face can carry several — "Bebas Neue:display,condensed,sans")
 *
 * For each Google Fonts family it downloads the latin woff2 for weights 400/500/600/700 (whatever the family
 * offers; single-weight display faces get their one weight), writes them to src/site/builder/fonts/, appends
 * @font-face rules to src/site/builder/fonts.css and registers the family in fonts/manifest.json — which is
 * what typefaces.ts reads. Google Fonts serves woff2 only to a browser UA, hence the Chrome header.
 * Every Google Fonts family is open-license (SIL OFL, Apache or UFL); check google/fonts on GitHub if you need
 * the exact one. Families hosted elsewhere (Chomsky) are added by hand with `source` + `url` in the manifest.
 */
import {readFileSync, writeFileSync} from 'node:fs'
import {dirname, resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const FONTS = resolve(ROOT, 'src/site/builder/fonts')
const CSS = resolve(ROOT, 'src/site/builder/fonts.css')
const MANIFEST = resolve(FONTS, 'manifest.json')
const UA = {'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0 Safari/537.36'}
const TAGS = ['sans', 'serif', 'slab', 'script', 'handwritten', 'display', 'condensed', 'rounded', 'geometric', 'mono', 'blackletter', 'retro']

const args = process.argv.slice(2)
if (!args.length) {
    console.error('usage: node scripts/fetch-builder-fonts.mjs "Family Name:tag,tag" ...')
    process.exit(1)
}
const wanted = args.map((a) => {
    const i = a.lastIndexOf(':')
    const name = a.slice(0, i).trim()
    const tags = a.slice(i + 1).split(',').map((t) => t.trim()).filter(Boolean)
    if (!name || !tags.length || tags.some((t) => !TAGS.includes(t))) throw new Error(`bad argument "${a}" — expected "Family Name:tag,tag" with tags from ${TAGS.join('|')}`)
    return {name, tags}
})

const catalogueRes = await fetch('https://fonts.google.com/metadata/fonts', {headers: UA})
const catalogue = JSON.parse((await catalogueRes.text()).replace(/^\)\]\}'\s*/, '')).familyMetadataList
const manifest = JSON.parse(readFileSync(MANIFEST, 'utf8'))
let css = readFileSync(CSS, 'utf8')
const slug = (n) => n.replace(/[^A-Za-z0-9]/g, '')
const face = (name, weight, file) => `@font-face {\n    font-family: '${name}';\n    font-style: normal;\n    font-weight: ${weight};\n    font-display: swap;\n    src: url('./fonts/${file}') format('woff2');\n}\n`

for (const {name, tags} of wanted) {
    if (manifest[name]) { console.log(`have    ${name}`); continue }
    const family = catalogue.find((f) => f.family === name)
    if (!family) { console.log(`MISSING ${name} — not on Google Fonts (check the spelling on fonts.google.com)`); continue }
    const available = Object.keys(family.fonts).filter((w) => !w.endsWith('i')).map(Number)
    let weights = [400, 500, 600, 700].filter((w) => available.includes(w))
    if (!weights.includes(400)) weights = [...new Set([available.find((w) => w >= 400) ?? available.at(-1), ...weights])].sort((a, b) => a - b)
    const url = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(name).replace(/%20/g, '+')}:wght@${weights.join(';')}&display=swap`
    const res = await fetch(url, {headers: UA})
    if (!res.ok) { console.log(`FAIL    ${name} — css2 ${res.status}`); continue }
    const text = await res.text()
    const got = []
    for (const m of text.matchAll(/\/\* (\w[\w-]*) \*\/\s*@font-face \{([^}]*)\}/g)) {
        if (m[1] !== 'latin') continue
        const weight = m[2].match(/font-weight:\s*(\d+)/)?.[1]
        const src = m[2].match(/url\(([^)]+\.woff2)\)/)?.[1]
        if (!weight || !src || got.includes(weight)) continue
        const file = `${slug(name)}-${weight}.woff2`
        const bin = await fetch(src, {headers: UA})
        if (!bin.ok) { console.log(`FAIL    ${name} ${weight} — woff2 ${bin.status}`); continue }
        writeFileSync(resolve(FONTS, file), Buffer.from(await bin.arrayBuffer()))
        css += face(name, weight, file)
        got.push(weight)
    }
    if (!got.length) { console.log(`FAIL    ${name} — no latin faces in the css2 response`); continue }
    manifest[name] = {tags, weights: got.sort()}
    console.log(`added   ${name} ${got.join('/')}`)
}
writeFileSync(CSS, css)
writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + '\n')
console.log(`manifest: ${Object.keys(manifest).length} families`)
