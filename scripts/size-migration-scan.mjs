#!/usr/bin/env node
/**
 * Lists every sized Drydock component in an app and what its size becomes on the control scale, so the move keeps
 * each control looking as it did (docs/size-scale-migration.md has the reasoning; this is the same table, applied).
 *   node scripts/size-migration-scan.mjs [--write] <app-src-dir> [more dirs…]
 * `--write` applies the edits in place (a literal size is replaced; a missing one is added after the tag name) and
 * leaves the "check by hand" ones alone. Review the diff after.
 * ⚠️ Run it ONCE per app, on code still on the old sizes: it cannot tell an old `sm` from a new one, so a second run
 * would map the new sizes again. Prints file:line, the component, its size today (or "default") and the size to write. "keep" means the old size
 * lands on the same name; "→ x" means change it to x; "unchanged" means the component isn't on the control scale.
 */
import {readdirSync, readFileSync, statSync, writeFileSync} from 'node:fs'
import path from 'node:path'

/** Old size → new size, per component. `default` is what to write where the app passes no size today. */
export const MIGRATION = {
    Button: {map: {xs: 'xs', sm: 'sm', md: 'md', lg: 'xl'}, default: 'md'},
    IconButton: {map: {xs: 'xs', sm: 'sm', md: 'md', lg: 'xl'}, default: 'md'},
    ToolbarButton: {map: {xs: 'xs', sm: 'sm', md: 'md', lg: 'xl'}, default: null},
    ToolbarIconButton: {map: {xs: 'xs', sm: 'sm', md: 'md', lg: 'xl'}, default: null},
    ToolbarToggle: {map: {xs: 'xs', sm: 'sm', md: 'md', lg: 'xl'}, default: null},
    Chip: {map: {xs: 'xs', sm: 'sm', md: 'lg', lg: '2xl'}, default: 'md'},
    FilterRow: {map: {xs: 'xs', sm: 'sm', md: 'lg', lg: '2xl'}, default: 'md'},
    // Trays keep their items: the tabs, segments and tools look as they did; the tray around them is slimmer.
    // ToolTabBar / ToolTab are PillTabBar / PillTab since 2026-12-09, after this move: code still on the old sizes
    // imports them by the old names, so the old names are what to look for.
    ToolTabBar: {map: {xs: 'md', sm: 'lg', md: 'xl', lg: '3xl'}, default: 'lg', vertical: 'keep'},
    ToolTab: {map: {xs: 'sm', sm: 'md', md: 'lg', lg: '2xl'}, default: null},
    SegmentedControl: {map: {sm: 'lg', md: 'xl', lg: '3xl'}, default: 'md'},
    Toolbar: {map: {xs: 'sm', sm: 'md', md: 'lg', lg: '2xl'}, default: 'sm'},
    ClassicTabBar: {map: {sm: 'lg', md: 'xl', lg: '2xl', display: 'display'}, default: 'sm'},
    ClassicTab: {map: {sm: 'lg', md: 'xl', lg: '2xl', display: 'display'}, default: null},
    SearchBar: {map: {sm: 'xs', md: 'sm', lg: 'md'}, default: 'md'},
    TextField: {map: {sm: 'lg', md: 'lg', lg: 'xl', display: 'display'}, default: 'md'},
    Dropdown: {map: {sm: 'lg', md: 'lg', lg: 'xl', display: 'display'}, default: 'sm'},
    VerificationCode: {map: {sm: 'md', md: 'xl', lg: '3xl'}, default: 'md'},
    Stepper: {map: {sm: 'sm', md: 'lg'}, default: 'md'},
    StepperPill: {map: {sm: 'sm', md: 'lg'}, default: 'md'},
}
const ROWS = new Set(['MenuItem', 'Menu', 'MenuSurface', 'Accordion', 'Checkbox', 'Radio', 'Toggle'])

function* files(dir) {
    for (const name of readdirSync(dir)) {
        if (name === 'node_modules' || name.startsWith('.') || name === 'dist') continue
        const full = path.join(dir, name)
        if (statSync(full).isDirectory()) yield* files(full)
        else if (/\.(tsx|jsx)$/.test(name) && !/\.stories\./.test(name)) yield full
    }
}

/** The opening tag starting at `i` (just after `<Name`), braces respected so `onClick={() => x > 1}` doesn't end it. */
function openTag(src, i) {
    let depth = 0
    for (let j = i; j < src.length; j++) {
        const c = src[j]
        if (c === '{') depth++
        else if (c === '}') depth--
        else if (c === '>' && depth === 0) return src.slice(i, j)
    }
    return src.slice(i)
}

const names = [...Object.keys(MIGRATION), ...ROWS].sort((a, b) => b.length - a.length)
const tagRe = new RegExp(`<(${names.join('|')})\\b`, 'g')

/**
 * The Drydock components a file imports, by the name it uses for them: only those tags are Drydock's. An app can have
 * its own component with the same name (Dock's editor has its own `Toolbar`), and that one is none of our business.
 * From the package, or by path from Drydock's own components (the site inside the Drydock repo).
 */
function drydockImports(src) {
    const local = new Map()
    for (const m of src.matchAll(/import\s*\{([^}]*)\}\s*from\s*['"]([^'"]+)['"]/g)) {
        if (m[2] !== 'drydock-design-system' && !m[2].includes('/Components/UI/')) continue
        for (const part of m[1].split(',')) {
            const [imported, alias] = part.replace(/\btype\s+/, '').trim().split(/\s+as\s+/)
            if (imported) local.set((alias ?? imported).trim(), imported.trim())
        }
    }
    return local
}
const write = process.argv.includes('--write')
const dirs = process.argv.slice(2).filter((a) => a !== '--write')
if (!dirs.length) {
    console.error('usage: node scripts/size-migration-scan.mjs <app-src-dir> [more dirs…]')
    process.exit(1)
}
const counts = {change: 0, keep: 0, unchanged: 0, check: 0}
for (const dir of dirs) {
    for (const file of files(dir)) {
        const src = readFileSync(file, 'utf8')
        /** [start, end, replacement] edits for --write, applied back to front. */
        const edits = []
        const imported = drydockImports(src)
        for (const m of src.matchAll(tagRe)) {
            const name = m[1]
            if (imported.get(name) !== name) continue // not Drydock's (or imported under another name)
            const tag = openTag(src, m.index + m[0].length)
            const line = src.slice(0, m.index).split('\n').length
            const where = `${path.relative(process.cwd(), file)}:${line}`
            if (ROWS.has(name)) continue
            const rule = MIGRATION[name]
            const literal = /\bsize=["']([a-z0-9]+)["']/.exec(tag)
            const dynamic = /\bsize=\{/.test(tag)
            if (rule.vertical && /orientation=["']vertical["']/.test(tag)) {
                console.log(`${where}\t${name}\tvertical\tunchanged (tiles aren't on the scale)`)
                counts.unchanged++
                continue
            }
            if (dynamic) {
                console.log(`${where}\t${name}\t{…}\tcheck by hand: ${Object.entries(rule.map).map(([a, b]) => `${a}→${b}`).join(' ')}`)
                counts.check++
                continue
            }
            // A chip inside a FilterRow takes the row's size: writing one on it would override the row.
            if (name === 'Chip' && !literal && src.lastIndexOf('<FilterRow', m.index) > src.lastIndexOf('</FilterRow>', m.index)) continue
            const old = literal ? literal[1] : rule.default
            if (old == null) continue // takes its size from the bar or toolbar around it
            const next = rule.map[old]
            if (!next) {
                console.log(`${where}\t${name}\t${old}\tcheck by hand (no mapping for ${old})`)
                counts.check++
            } else if (next === old) {
                counts.keep++
            } else {
                console.log(`${where}\t${name}\t${literal ? old : `default (${old})`}\t→ size="${next}"`)
                counts.change++
                const tagStart = m.index + m[0].length
                if (literal) {
                    const at = tagStart + literal.index
                    edits.push([at, at + literal[0].length, `size="${next}"`])
                } else {
                    edits.push([tagStart, tagStart, ` size="${next}"`])
                }
            }
        }
        if (write && edits.length) {
            let out = src
            for (const [start, end, text] of edits.sort((a, b) => b[0] - a[0])) out = out.slice(0, start) + text + out.slice(end)
            writeFileSync(file, out)
        }
    }
}
console.log(`\n${counts.change} ${write ? 'changed' : 'to change'}, ${counts.keep} already right, ${counts.check} to check by hand, ${counts.unchanged} unchanged`)
