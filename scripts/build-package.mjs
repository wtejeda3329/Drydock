#!/usr/bin/env node
/**
 * Builds the installable Drydock package into dist-package/ and packs it:
 *   dist/            ES modules + .d.ts (vite.lib.config.ts, tsconfig.lib.json)
 *   drydock.css      the Tailwind v4 stylesheet (imports tailwindcss, declares its own @source, tokens, fonts, text styles)
 *   drydock.compiled.css  the prebuilt stylesheet for projects without Tailwind (vite.css.config.ts)
 *   styles/, fonts/  base rules, the open-license faces (commercial faces never ship — Tej's rule), the utilities
 *   generated/, tokens/   the token pipeline's outputs and sources (the Tailwind v3 preset as .cjs)
 *   skills/          the Drydock agent skill
 *   docs/components/ every component's usage guide (its Storybook docs page as Markdown); drydock.json points at them
 *   eslint/          the ESLint plugin that enforces the house rules (drydock-design-system/eslint)
 *   drydock.json     the machine-readable index: tokens, text styles, components and their props, house rules
 *   README.md        docs/DRYDOCK-INSTALL.md
 *   LICENSE          MIT (Will Tejeda) — the copyright notice must travel with every copy
 * Run: node scripts/build-package.mjs  →  dist-package/drydock-design-system-<version>.tgz
 */
import {cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync} from 'node:fs'
import {execFileSync, execSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import ts from 'typescript'
import {hiddenCharacters, hiddenMarkdown} from './hidden-text.mjs'
import {commercialFontFiles} from './commercial-fonts.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const out = path.join(root, 'dist-package')
const run = (cmd) => execSync(cmd, {cwd: root, stdio: 'inherit'})
const rootPkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'))
// What the package copies from the source tree (tokens/, skills/, the usage guides) is what git tracks: a stray or
// gitignored file there (a key, a .env, a draft) never ships (the security review, 2026-12-17). Outside a checkout,
// everything is copied as before.
let tracked = null
try {
    tracked = new Set(execSync('git ls-files -z -- tokens skills src/Components', {cwd: root, stdio: ['ignore', 'pipe', 'ignore']}).toString().split('\0').filter(Boolean).map((f) => path.join(root, f)))
} catch { /* not a checkout */ }
const skipped = []
const isTracked = (file) => {
    // A symlink ships the file it points at (a guide is read through it): never follow one (the security review).
    if (lstatSync(file).isSymbolicLink()) throw new Error(`${path.relative(root, file)} is a symbolic link: the package never follows one`)
    if (!tracked || tracked.has(file) || statSync(file).isDirectory()) return true
    skipped.push(path.relative(root, file))
    return false
}
let commit = 'unknown'
try { commit = execSync('git rev-parse --short HEAD', {cwd: root, stdio: ['ignore', 'pipe', 'ignore']}).toString().trim() } catch { /* not a checkout */ }

rmSync(out, {recursive: true, force: true})
mkdirSync(out, {recursive: true})

// The generated stylesheets, the preset and the text styles ship as committed, so they must be what the tokens build:
// a hand edit there (a rule after a token, a font inlined through `?inline`, code in the preset, which runs when a
// project requires it) shipped as is (round 5). node build.mjs writes the same bytes from the same tokens.
const GENERATED = ['generated/drydock.css', 'generated/tailwind.theme.css', 'generated/tailwind.preset.js', 'src/styles/utilities.css']
const generatedBefore = GENERATED.map((f) => readFileSync(path.join(root, f), 'utf8'))
execSync('node build.mjs', {cwd: root, stdio: ['ignore', 'ignore', 'inherit']})
const handEdited = GENERATED.filter((f, i) => readFileSync(path.join(root, f), 'utf8') !== generatedBefore[i])
if (handEdited.length) throw new Error(`${handEdited.join(', ')} weren't what node build.mjs makes from tokens/, and they ship as they are. It has rebuilt them: see git diff, and commit what the tokens make`)

/**
 * The package is `"type": "module"`, so a consumer on moduleResolution node16 / nodenext resolves the .d.ts files as
 * ES modules, where a relative specifier must name its file: `export * from './Components/UI/Button/Button'` resolves
 * to nothing, and every component reads as not exported (TS2305). tsc writes the specifiers as the source spelled them
 * (extensionless, which the bundler resolution in tsconfig.lib.json allows), so they are rewritten here to what the
 * JS beside them is called: './x.js', or './x/index.js' when x is a folder. The TypeScript parser finds the specifiers
 * (import / export declarations and `import('…')` types), so a path quoted in a doc comment is left alone, and a
 * specifier that matches no emitted declaration stops the build rather than shipping a broken one.
 */
function fullySpecifyDeclarations(dir) {
    const files = readdirSync(dir, {recursive: true}).map((f) => path.join(dir, f)).filter((f) => f.endsWith('.d.ts'))
    for (const file of files) {
        const text = readFileSync(file, 'utf8')
        const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, false, ts.ScriptKind.TS)
        const specifiers = []
        const visit = (node) => {
            if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) specifiers.push(node.moduleSpecifier)
            else if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument) && ts.isStringLiteral(node.argument.literal)) specifiers.push(node.argument.literal)
            ts.forEachChild(node, visit)
        }
        visit(sf)
        let next = text
        for (const lit of specifiers.sort((a, b) => b.getStart(sf) - a.getStart(sf))) {
            const spec = lit.text
            if (!/^\.\.?(?:\/|$)/.test(spec) || /\.(?:[cm]?js|json)$/.test(spec)) continue
            const target = path.resolve(path.dirname(file), spec)
            const fixed = existsSync(`${target}.d.ts`) ? `${spec}.js` : existsSync(path.join(target, 'index.d.ts')) ? `${spec.replace(/\/$/, '')}/index.js` : null
            if (!fixed) throw new Error(`${path.relative(out, file)}: '${spec}' matches no emitted declaration`)
            const start = lit.getStart(sf)
            next = next.slice(0, start) + text[start] + fixed + text[start] + next.slice(lit.getEnd())
        }
        if (next !== text) writeFileSync(file, next)
    }
}

/**
 * Next.js's App Router renders a file as a Server Component unless it says 'use client', and a module that calls
 * createContext or a hook fails there: a page that imported Button failed `next build` with "createContext is not a
 * function" (2026-12-18, the SEO pass's review: Next is the scaffold most new projects start from). Every module that
 * imports React itself, Base UI or Phosphor is client code and now says so, as Base UI's own modules do, so every
 * component renders from a Server Component. The directive covers a whole module, so what those modules export besides
 * components is client-only too: the style helpers (buttonStyles, glassSurface, textLinkStyles), DatePicker's date
 * keys and the constants beside them can't be called from a Server Component (the README says to use them in a
 * 'use client' file). The modules without React (the barrel, cn, the logo and the drawings) stay server-safe. A
 * bundler that isn't Next reads the line as a plain string.
 */
function markClientModules(dir) {
    const CLIENT = /from ?["'](?:react|@base-ui\/react[^"']*|@phosphor-icons\/react[^"']*)["']/
    let marked = 0
    for (const f of readdirSync(dir, {recursive: true}).map((f) => path.join(dir, f)).filter((f) => f.endsWith('.js'))) {
        const text = readFileSync(f, 'utf8')
        if (!CLIENT.test(text) || /^['"]use client['"]/.test(text)) continue
        writeFileSync(f, `'use client';\n${text}`)
        marked++
    }
    if (!marked) throw new Error('no module was marked \'use client\': did the library build change shape? (scripts/build-package.mjs)')
}

/**
 * A usage guide's Storybook blocks are gone in Markdown, which leaves their headings over nothing ("## Playground",
 * "## API Reference", "## Matrix"): a heading followed only by blank lines or a --- and then a heading of its level or
 * above, or by the end, goes.
 * Code fences are left alone.
 */
function dropEmptyHeadings(md) {
    const lines = md.split('\n')
    const level = (l) => /^(#{1,6}) /.exec(l)?.[1].length ?? 0
    for (let changed = true; changed; ) {
        changed = false
        let fence = false
        for (let i = 0; i < lines.length; i++) {
            if (/^\s*(```|~~~)/.test(lines[i])) fence = !fence
            const l = !fence && level(lines[i])
            if (!l) continue
            let j = i + 1
            // Blank lines and a thematic break (---) between sections are not content.
            while (j < lines.length && (!lines[j].trim() || /^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/.test(lines[j]))) j++
            if (j === lines.length || (level(lines[j]) && level(lines[j]) <= l)) {
                lines.splice(i, j - i)
                changed = true
                break
            }
        }
    }
    return lines.join('\n')
}

// 1. the safelist: every @utility in the utilities stylesheet, so the compiled CSS carries all the text styles
const utilities = readFileSync(path.join(root, 'src/styles/utilities.css'), 'utf8')
const names = [...utilities.matchAll(/^@utility ([\w-]+)/gm)].map((m) => m[1])
writeFileSync(path.join(root, 'src/package/safelist.css'), `/* generated by scripts/build-package.mjs — every composite utility, so the compiled stylesheet has them all */\n${names.map((n) => `@source inline("${n}");`).join('\n')}\n`)

// 2. JS, then types beside it (the lib build empties its folder first), then the compiled CSS
run('npx vite build -c vite.lib.config.ts')
markClientModules(path.join(out, 'dist'))
run('npx tsc -p tsconfig.lib.json')
fullySpecifyDeclarations(path.join(out, 'dist'))
run('npx vite build -c vite.css.config.ts')
for (const f of readdirSync(out)) if (f.endsWith('.js') && f !== 'dist') rmSync(path.join(out, f)) // Vite's stub chunk for a CSS-only entry

// 2b. every component's usage guide (its Storybook docs page, as Markdown), so an agent in any project can read when
// and how a component is meant to be used, not only its props (Tej, 2026-10-31). Storybook's blocks go; its
// internal links point at the live Storybook instead.
const guides = path.join(out, 'docs/components')
mkdirSync(guides, {recursive: true})
const walk = (dir) => readdirSync(dir, {withFileTypes: true}).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]))
for (const f of walk(path.join(root, 'src/Components')).filter((f) => f.endsWith('.mdx') && isTracked(f))) {
    const md = readFileSync(f, 'utf8')
        // Only the page's own imports, at the top: the examples' imports inside code fences stay.
        .replace(/^(?:(?:import .*|\s*)\n)+/, '')
        .replace(/^<(Meta|Canvas|Controls|ArgTypes|Story|Stories|Primary)\b[^>]*\/>[ \t]*\n?/gm, '')
        .replace(/\]\(\?path=/g, '](https://drydock.design/storybook/?path=')
        // MDX comments show nothing in Storybook, so a line in one would reach agents unseen (the security review).
        .replace(/\{\/\*[\s\S]*?\*\/\}/g, '')
    // So would an expression, an export, an HTML comment or element, or a link definition (round 4): a guide is prose.
    const hides = hiddenMarkdown(md, {mdx: true})
    if (hides.length) throw new Error(`${path.relative(root, f)} has what Storybook doesn't show but agents would read (${hides.join(', ')}), counted from its first line after the page's imports`)
    const text = dropEmptyHeadings(md).replace(/\n{3,}/g, '\n\n').trim().replace(/(?:\n+\s*(?:-{3,}|\*{3,}|_{3,})\s*)+$/, '')
    writeFileSync(path.join(guides, `${path.basename(f, '.mdx')}.md`), text + '\n')
}

// The size scale's migration map: which size to write where an app used the sizes from before the control scale.
cpSync(path.join(root, 'docs/size-scale-migration.md'), path.join(out, 'docs/size-scale-migration.md'))

// 3. the machine-readable index — after the types, since it reads them
run('node scripts/build-manifest.mjs dist-package')

// the ESLint plugin, stamped with this version so a rule's error names the Drydock it came from
mkdirSync(path.join(out, 'eslint'), {recursive: true})
writeFileSync(path.join(out, 'eslint/index.js'), readFileSync(path.join(root, 'src/eslint/index.js'), 'utf8').replace(/version: '[^']*'/, `version: '${rootPkg.version}'`))

// 4. stylesheets, fonts, tokens, skill, docs
mkdirSync(path.join(out, 'styles'), {recursive: true})
for (const f of ['base.css', 'utilities.css']) cpSync(path.join(root, 'src/styles', f), path.join(out, 'styles', f))
const fontsCss = readFileSync(path.join(root, 'src/styles/fonts.css'), 'utf8')
mkdirSync(path.join(out, 'fonts'), {recursive: true})
const fontFiles = [...fontsCss.matchAll(/url\('\.\.\/Assets\/Fonts\/([^']+)'\)/g)].map((m) => m[1])
// Only open faces git tracks: a line in fonts.css naming a licensed face on this machine (gitignored, so a pull request
// adding the line shows no font) would publish it to npm, where nothing can be taken back (round 4). The compiled
// stylesheet inlines the same files, from the same fonts.css.
// Names are compared in any case, and each face is copied from git by its exact path, never from the disk: a Mac's disk
// ignores case, so `FUTURA.TTC` opened the licensed Futura.ttc beside a tracked file of that name elsewhere (round 5).
const COMMERCIAL = new Set(commercialFontFiles().map((f) => f.toLowerCase()))
let trackedFonts = null
try {
    trackedFonts = new Set(execSync('git ls-files -z -- src/Assets/Fonts', {cwd: root, stdio: ['ignore', 'pipe', 'ignore']}).toString().split('\0').filter(Boolean))
} catch { /* not a checkout */ }
const notOpen = fontFiles.filter((f) => COMMERCIAL.has(path.basename(f).toLowerCase()) || (trackedFonts && !trackedFonts.has(`src/Assets/Fonts/${f}`)) || f.includes('/') || f.includes('..'))
if (notOpen.length) throw new Error(`src/styles/fonts.css names fonts the package can't ship (licensed, untracked or outside src/Assets/Fonts): ${[...new Set(notOpen)].join(', ')}`)
if (/url\(/.test(fontsCss.replace(/url\('\.\.\/Assets\/Fonts\/[^']+'\)/g, ''))) throw new Error('src/styles/fonts.css loads a file from somewhere other than src/Assets/Fonts')
const fromGit = (f) => (trackedFonts ? execFileSync('git', ['cat-file', 'blob', `:src/Assets/Fonts/${f}`], {cwd: root, maxBuffer: 1 << 28}) : readFileSync(path.join(root, 'src/Assets/Fonts', f)))
for (const f of new Set(fontFiles)) writeFileSync(path.join(out, 'fonts', f), fromGit(f))
// The OFL travels with the faces (its section 2), and each face's copyright line with it.
for (const f of ['OFL.txt', 'LICENSES.md']) writeFileSync(path.join(out, 'fonts', f), fromGit(f))
writeFileSync(path.join(out, 'styles/fonts.css'), fontsCss.replace(/url\('\.\.\/Assets\/Fonts\//g, "url('../fonts/"))
writeFileSync(path.join(out, 'drydock.css'), `/* Drydock Design System — the Tailwind v4 stylesheet. Import it once from your main CSS:
     @import "drydock-design-system/drydock.css";
   It imports Tailwind, registers the component sources (so the classes they use are generated), the tokens for every
   brand and theme, the open-license fonts and the composite text styles. Projects without Tailwind use
   drydock.compiled.css instead. Built from Drydock ${commit}. */
@import "tailwindcss";
@source "./dist";
@import "./generated/drydock.css";
@import "./generated/tailwind.theme.css";
@import "./styles/base.css";
@import "./styles/fonts.css";
@import "./styles/utilities.css";
`)
mkdirSync(path.join(out, 'generated'), {recursive: true})
for (const f of ['drydock.css', 'tailwind.theme.css']) cpSync(path.join(root, 'generated', f), path.join(out, 'generated', f))
cpSync(path.join(root, 'generated/tailwind.preset.js'), path.join(out, 'generated/tailwind.preset.cjs'))
cpSync(path.join(root, 'tokens'), path.join(out, 'tokens'), {recursive: true, filter: (src) => !src.includes(`${path.sep}snapshots`) && isTracked(src)})
cpSync(path.join(root, 'skills'), path.join(out, 'skills'), {recursive: true, filter: isTracked})
if (skipped.length) console.warn(`\n▸ not in the package (not tracked by git; commit them to ship them):\n${skipped.map((f) => `  ${f}`).join('\n')}\n`)
cpSync(path.join(root, 'docs/DRYDOCK-INSTALL.md'), path.join(out, 'README.md'))
cpSync(path.join(root, 'LICENSE'), path.join(out, 'LICENSE'))

// 6. package.json
const pkg = {
    name: rootPkg.name,
    version: rootPkg.version,
    // DRAFT (2026-12-17, the SEO pass; Tej to confirm): npm's search reads the description and the keywords.
    description: 'A multi-brand design system for React 19: one set of design tokens from Figma variables to Tailwind v4, six brands in light and dark, three densities, accessible components on Base UI, and an agent skill for AI coding tools.',
    homepage: 'https://drydock.design',
    // npm's page links to the source (Tej's pick "Add It Now", 2026-12-17: release only once the repository is public).
    repository: {type: 'git', url: 'git+https://github.com/wtejeda3329/Drydock.git'},
    type: 'module',
    license: 'MIT',
    author: 'Will Tejeda',
    keywords: ['design-system', 'design-tokens', 'tokens', 'multi-brand', 'white-label', 'theming', 'themes', 'dark-mode', 'density', 'react', 'react-19', 'components', 'component-library', 'ui-kit', 'base-ui', 'tailwind', 'tailwindcss', 'tailwind-v4', 'figma', 'figma-variables', 'accessible', 'a11y', 'eslint-plugin', 'ai', 'llm', 'agent-skill', 'claude-code', 'cursor', 'drydock'],
    sideEffects: ['**/*.css'],
    // Only these ship (with package.json, README.md and LICENSE, which npm always adds), whatever else is in the folder.
    files: ['dist', 'docs', 'eslint', 'fonts', 'generated', 'styles', 'skills/*/SKILL.md', 'tokens/**/*.json', 'drydock.css', 'drydock.compiled.css', 'drydock.json'],
    main: './dist/index.js',
    module: './dist/index.js',
    types: './dist/index.d.ts',
    exports: {
        // `default` too, so require() (Node 22.12+ loads ES modules that way) and tools that don't read `import` find it.
        '.': {types: './dist/index.d.ts', import: './dist/index.js', default: './dist/index.js'},
        './drydock.json': './drydock.json',
        './eslint': './eslint/index.js',
        './drydock.css': './drydock.css',
        './drydock.compiled.css': './drydock.compiled.css',
        './styles/*': './styles/*',
        './generated/*': './generated/*',
        './tokens/*': './tokens/*',
        './fonts/*': './fonts/*',
        './skills/*': './skills/*',
        './docs/*': './docs/*',
        './package.json': './package.json',
    },
    // The floors are what the components need, not what was current when they were written: Tailwind 4.1 brought the
    // `pointer-coarse:` variant they use, and dist imports only Phosphor's *Icon-suffixed names (ArrowRightIcon), which
    // the early 2.1 releases do not export; 2.1.10 is the version installed and tested here.
    peerDependencies: {
        react: '^19.0.0',
        'react-dom': '^19.0.0',
        '@base-ui/react': '^1.8.0',
        '@phosphor-icons/react': '^2.1.10',
        tailwindcss: '^4.1.0',
    },
    peerDependenciesMeta: {tailwindcss: {optional: true}},
    dependencies: {
        'class-variance-authority': rootPkg.dependencies['class-variance-authority'],
        clsx: rootPkg.dependencies.clsx,
        'tailwind-merge': rootPkg.dependencies['tailwind-merge'],
    },
    drydock: {commit, builtAt: new Date().toISOString()},
}
writeFileSync(path.join(out, 'package.json'), JSON.stringify(pkg, null, 2) + '\n')

// Agents read every text file here: none may hold characters that hide or reorder text (bidi controls, zero-width marks,
// tag characters), which a reviewer reading the source would never see (the security reviews, 2026-12-17), and no
// Markdown file (the README, the skill, the guides, the migration map) may hold Markdown that renders as nothing (round 5).
const hiddenIn = walk(out)
    .filter((f) => /\.(md|json|css|js|cjs|ts|txt)$/i.test(f))
    .map((f) => [f, [...hiddenCharacters(readFileSync(f, 'utf8')), ...(/\.md$/i.test(f) ? hiddenMarkdown(readFileSync(f, 'utf8')) : [])]])
    .filter(([, found]) => found.length)
if (hiddenIn.length) throw new Error(`text that doesn't show but reaches agents in: ${hiddenIn.map(([f, found]) => `${path.relative(out, f)} (${found.slice(0, 2).join(', ')})`).join('; ')}`)

// 6. pack
execSync('npm pack --silent', {cwd: out, stdio: 'inherit'})
const tgz = readdirSync(out).find((f) => f.endsWith('.tgz'))
if (!existsSync(path.join(out, tgz))) throw new Error('npm pack produced no tarball')
// What npm would publish, read back from the tarball: no licensed face under any name or folder.
const packed = execSync(`tar -tzf ${JSON.stringify(tgz)}`, {cwd: out, encoding: 'utf8'}).split('\n').filter(Boolean)
const licensed = packed.filter((f) => COMMERCIAL.has(path.basename(f).toLowerCase()))
// And by its bytes: no file in it, and nothing inlined in its CSS or JS (`data:…;base64,`), is a font this checkout
// keeps out of git, under any name (round 5: `url(…Futura.ttc?inline)` put the licensed face in drydock.compiled.css).
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex')
const keptOut = new Map()
for (const dir of ['src/Assets/Fonts', 'DrydockKit/Sources/DrydockKit/Resources/Fonts']) {
    let files = []
    try {
        files = execSync(`git ls-files -z -o -- ${dir}`, {cwd: root, stdio: ['ignore', 'pipe', 'ignore']}).toString().split('\0').filter(Boolean)
    } catch { /* not a checkout */ }
    for (const f of files) if (/\.(?:ttf|otf|ttc|woff2?)$/i.test(f)) keptOut.set(sha(readFileSync(path.join(root, f))), f)
}
for (const f of packed) {
    const file = path.join(out, f.replace(/^package\//, ''))
    if (!existsSync(file) || !statSync(file).isFile()) continue
    const bytes = readFileSync(file)
    if (keptOut.has(sha(bytes))) licensed.push(`${f} (${keptOut.get(sha(bytes))})`)
    if (!/\.(?:css|js|cjs|mjs|json)$/i.test(f)) continue
    const text = bytes.toString('utf8')
    for (const m of text.matchAll(/;base64,([A-Za-z0-9+/=]+)/g)) if (keptOut.has(sha(Buffer.from(m[1], 'base64')))) licensed.push(`${f} (${keptOut.get(sha(Buffer.from(m[1], 'base64')))}, inlined)`)
    // Shipped CSS loads only the open faces beside it: no data: URL, no other file.
    if (/\.css$/i.test(f)) for (const m of text.matchAll(/url\(\s*(['"]?)([^'")]*)\1\s*\)/g)) if (!/^\.\.?\/fonts\/[\w.-]+\.(?:ttf|otf|woff2?)$/.test(m[2]) || !packed.includes(`package/fonts/${path.basename(m[2])}`)) licensed.push(`${f} (loads ${m[2].slice(0, 60)})`)
}
if (licensed.length) {
    rmSync(path.join(out, tgz))
    throw new Error(`the tarball held licensed fonts, or CSS loading something other than its open fonts (${licensed.join(', ')}): it was deleted`)
}
if (!existsSync(path.join(out, 'dist/index.d.ts'))) throw new Error('no dist/index.d.ts — the types did not build')
console.log(`\npackage → dist-package/${tgz}`)
