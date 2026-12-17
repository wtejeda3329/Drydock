// `npm run deploy` puts this checkout live at drydock.design, and the release publishes it to npm: only what's
// committed on main, and nothing older than GitHub's main, goes (the security reviews, 2026-12-17: any worktree, on any
// branch, with any edits, could deploy; a file nobody committed, or a gitignored one in public/, went live with it; and
// local git settings could hide either). The release calls `deployProblems` before it builds and runs this again before
// its deploy; `npm run deploy` runs it before and after the build.
import {existsSync, lstatSync, readFileSync} from 'node:fs'
import {execSync} from 'node:child_process'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {commercialFontFiles} from './commercial-fonts.mjs'
import {hiddenCharacters, hiddenMarkdown} from './hidden-text.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const git = (args) => execSync(`git ${args}`, {cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']})
/**
 * The packages in package-lock.json that run a script when installed, each looked at (2026-12-17). A new one stops the
 * deploy until it's looked at too and added here: a lockfile change is how a pull request would bring one in.
 */
const INSTALL_SCRIPTS = new Set(['core-js', 'esbuild', 'fsevents', 'workerd'])

/** The scripts npm runs by itself when a package is installed. */
const INSTALL_HOOKS = ['preinstall', 'install', 'postinstall']

/**
 * What's wrong with package-lock.json: a package from anywhere but npmjs.org, one without an integrity, one whose file
 * is another package's (a lockfile can name any tarball under any folder: round 4 put a package with an install script
 * at node_modules/vite/node_modules/esbuild), or a new install script, as the lockfile says or, once installed, as the
 * package itself says.
 */
export function lockfileProblems(lock = JSON.parse(readFileSync(path.join(root, 'package-lock.json'), 'utf8')), installed = path.join(root)) {
    const problems = []
    // npm ci reads npm-shrinkwrap.json before package-lock.json, and still installs from a version 1 lockfile, which
    // has no `packages` for this check to read (round 4 installed a stranger's tarball through each).
    if (installed && existsSync(path.join(installed, 'npm-shrinkwrap.json'))) problems.push('there is an npm-shrinkwrap.json: npm installs from it instead of package-lock.json. Delete it')
    if (!(lock.lockfileVersion >= 3) || !lock.packages) problems.push(`package-lock.json is version ${lock.lockfileVersion ?? 'unknown'}: only version 3 is read here. Regenerate it with this npm`)
    for (const [where, p] of Object.entries(lock.packages ?? {})) {
        if (!where || p.link) continue
        const name = p.name ?? where.replace(/^.*node_modules\//, '')
        const file = `https://registry.npmjs.org/${name}/-/${name.split('/').pop()}-${p.version}.tgz`
        if (!p.resolved?.startsWith('https://registry.npmjs.org/')) problems.push(`package-lock.json gets ${name} from ${p.resolved ?? 'nowhere'}, not npmjs.org`)
        else if (p.resolved !== file) problems.push(`package-lock.json's ${where} is ${p.resolved}, not ${name} ${p.version}`)
        else if (!p.integrity) problems.push(`package-lock.json has no integrity for ${name}`)
        let hooks = p.hasInstallScript
        const manifest = path.join(installed, where, 'package.json')
        if (installed && existsSync(manifest)) {
            const pkg = JSON.parse(readFileSync(manifest, 'utf8'))
            if (pkg.name !== name) problems.push(`${where} holds ${pkg.name}, not ${name}`)
            hooks ||= INSTALL_HOOKS.some((h) => pkg.scripts?.[h]) || existsSync(path.join(installed, where, 'binding.gyp'))
        }
        if (hooks && !INSTALL_SCRIPTS.has(name)) problems.push(`${name} runs a script when installed: look at it, then add it to INSTALL_SCRIPTS in scripts/deploy-check.mjs`)
    }
    return problems
}

/**
 * Scripts in Drydock's own package.json that npm runs without being asked: on install (install, prepare, …) or before
 * and after another script (`predeploy` runs ahead of `npm run deploy`). A pull request adding one would run it on the
 * maintainer's machine.
 */
const LIFECYCLE = new Set(['install', 'uninstall', 'publish', 'pack', 'version', 'test', 'start', 'stop', 'restart', 'shrinkwrap', 'prepare', 'prepublish', 'prepublishOnly', 'prepack', 'postpack', 'dependencies'])
export function hookProblems(pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'))) {
    const scripts = pkg.scripts ?? {}
    return Object.keys(scripts)
        .filter((n) => ['install', 'preinstall', 'postinstall', 'prepare', 'prepublish', 'prepublishOnly', 'prepack', 'postpack', 'dependencies'].includes(n) || (/^(pre|post)(.+)$/.test(n) && (n.replace(/^(pre|post)/, '') in scripts || LIFECYCLE.has(n.replace(/^(pre|post)/, '')))))
        .map((n) => `package.json has a "${n}" script, which npm runs by itself: Drydock has none on purpose`)
}

/** Text that shows nothing to a reviewer but reaches agents, in every tracked text file (scripts/hidden-text.mjs). */
export function hiddenTextProblems() {
    const problems = []
    for (const f of git('ls-files -z').split('\0').filter(Boolean)) {
        const file = path.join(root, f)
        if (!existsSync(file) || !lstatSync(file).isFile()) continue // a submodule is a folder (refused above), a link too
        const bytes = readFileSync(file)
        if (bytes.subarray(0, 8000).includes(0)) continue // a font, an image
        const text = bytes.toString('utf8')
        const found = hiddenCharacters(text)
        // Markdown that ships or steers an agent (the changelog's draft notes are for the maintainer, and don't ship).
        if (f.endsWith('.mdx')) found.push(...hiddenMarkdown(guideBody(text), {mdx: true}))
        else if (f.endsWith('.md') && f !== 'CHANGELOG.md') found.push(...hiddenMarkdown(text))
        if (found.length) problems.push(`${f}: ${found.slice(0, 3).join(', ')}${found.length > 3 ? ` and ${found.length - 3} more` : ''}`)
    }
    return problems.length ? [`text that doesn't show but reaches agents: ${problems.join('; ')}`] : []
}
/** A usage guide without its own imports and Storybook blocks (blanked, so line numbers hold): what the package ships. */
export function guideBody(text) {
    return text
        .replace(/^(?:(?:import .*|\s*)\n)+/, (head) => head.replace(/[^\n]/g, ''))
        .replace(/^<(Meta|Canvas|Controls|ArgTypes|Story|Stories|Primary)\b[^>]*\/>[ \t]*$/gm, '')
}

/** GitHub's main, by its full name: a tag or branch called origin/main would answer to the short one. */
export const REMOTE_MAIN = 'refs/remotes/origin/main'

/** Every change git sees, untracked files included whatever this checkout's settings say, one entry each (`XY path`). */
export function changedFiles() {
    // Settings that let status skip a file: untracked files hidden, timestamps trusted (core.trustctime off let a same-size
    // edit with its mtime put back pass, round 4), a file monitor's answer, and submodules ignored by .gitmodules.
    const strict = '-c status.showUntrackedFiles=all -c core.trustctime=true -c core.checkStat=default -c core.fsmonitor=false -c core.ignoreStat=false'
    return git(`${strict} status --porcelain=v1 -z --untracked-files=all --ignore-submodules=none`).split('\0').filter(Boolean)
}

/**
 * What to look at before `npm ci` (README): the lockfile, npm's automatic scripts and tracked tool config, the things
 * that run on this machine during an install. Needs nothing installed.
 */
export function installProblems() {
    const config = git('ls-files -- .npmrc "*/.npmrc" npm-shrinkwrap.json .yarnrc .yarnrc.yml').split('\n').filter(Boolean)
    return [...(config.length ? [`npm config is tracked: ${config.join(', ')}`] : []), ...lockfileProblems(), ...hookProblems()]
}

/** What stops a deploy (or a release) from this checkout, in plain words; empty when it may go. */
export function deployProblems({fetch = true} = {}) {
    const problems = []
    if (git('rev-parse HEAD').trim() !== git('rev-parse refs/heads/main').trim()) problems.push("this checkout isn't main: land it first (git merge --ff-only), then deploy from main")
    if (changedFiles().length) problems.push('there are uncommitted or untracked files: commit them, or move them out of the repository')
    // Files git was told to stop looking at (assume-unchanged: a lowercase tag; skip-worktree: S) can hold edits that
    // status never shows.
    const hidden = git('ls-files -v').split('\n').filter((l) => /^([a-z]|S) /.test(l)).map((l) => l.slice(2))
    if (hidden.length) problems.push(`git is told to ignore changes to: ${hidden.join(', ')} (git update-index --no-assume-unchanged --no-skip-worktree <file>)`)
    // A committed symlink ships the file it points at (Vite copies the target into dist/; a guide is read through it).
    // A submodule brings another repository's files, which the pull request's diff shows as one commit id.
    const entries = git('ls-files -s').split('\n')
    const links = entries.filter((l) => l.startsWith('120000 ')).map((l) => l.split('\t')[1])
    if (links.length) problems.push(`symbolic links in the repository: ${links.join(', ')}`)
    const submodules = entries.filter((l) => l.startsWith('160000 ')).map((l) => l.split('\t')[1])
    if (submodules.length) problems.push(`submodules in the repository: ${submodules.join(', ')}`)
    // Config that runs on the maintainer's machine: a tracked copy would run whatever a merged pull request put in it.
    // Editors and agents read these from the folder, and npm reads .npmrc (its script-shell runs on every npm run). Vite
    // and wrangler load .env files: a committed .env.local pointed wrangler's API at another host, and it sent the
    // maintainer's Cloudflare login there (round 4).
    const config = git('ls-files -- .mcp.json .claude .cursor .vscode .idea .npmrc .yarnrc .yarnrc.yml AGENTS.md CLAUDE.local.md "*/CLAUDE.md" "*/AGENTS.md" "*/.npmrc" ".env" ".env.*" "*/.env" "*/.env.*" ".dev.vars*" "*/.dev.vars*" npm-shrinkwrap.json .gitmodules')
        .split('\n')
        .filter(Boolean)
    if (config.length) problems.push(`tool config is tracked: ${config.join(', ')} (keep it local: git rm --cached)`)
    problems.push(...lockfileProblems(), ...hookProblems(), ...hiddenTextProblems())
    // Ignored files the build copies or bundles. The commercial fonts are ignored on purpose (they're licensed) and the
    // build writes src/package/safelist.css itself.
    const fonts = new Set(commercialFontFiles().map((f) => `src/Assets/Fonts/${f}`))
    const ignored = git('ls-files -o -i --exclude-standard -- public src tokens skills docs')
        .split('\n')
        .filter((f) => f && f !== 'src/package/safelist.css' && !fonts.has(f))
    if (ignored.length) problems.push(`gitignored files the build would copy: ${ignored.join(', ')}`)
    for (const name of ['DRYDOCK_OFFLINE_BUILD', 'DRYDOCK_ALLOW_MISSING_FONTS', 'VITE_ANALYTICS_ANY_HOST'])
        if (process.env[name]) problems.push(`${name} is set: that build is for looking at locally, never for the live site`)
    if (fetch) {
        try {
            git('fetch --quiet origin main')
            try {
                git(`merge-base --is-ancestor ${REMOTE_MAIN} HEAD`)
            } catch {
                problems.push("GitHub's main has commits this one doesn't: deploying would take the site back. Pull first (git pull --ff-only)")
            }
        } catch {
            problems.push("couldn't reach GitHub to check main: try again when you're online")
        }
    }
    return problems
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const before = process.argv.includes('--before-install')
    const problems = before ? installProblems() : deployProblems()
    if (problems.length) {
        console.error(`\n${before ? 'Not installing yet' : 'Not deploying'}:\n${problems.map((p) => `  - ${p}`).join('\n')}\n`)
        process.exit(1)
    }
    if (before) console.log('✓ the lockfile, npm scripts and npm config look as they should: npm ci --ignore-scripts')
}
