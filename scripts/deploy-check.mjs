// `npm run deploy` puts this checkout live at drydock.design, and the release publishes it to npm: only what's
// committed on main, and nothing older than GitHub's main, goes (the security reviews, 2026-12-17: any worktree, on any
// branch, with any edits, could deploy; a file nobody committed, or a gitignored one in public/, went live with it; and
// local git settings could hide either). The release calls `deployProblems` before it builds and runs this again before
// its deploy; `npm run deploy` runs it before and after the build.
import {existsSync, lstatSync, readdirSync, readFileSync} from 'node:fs'
import {execSync} from 'node:child_process'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {commercialFontFiles} from './commercial-fonts.mjs'
import {hiddenCharacters, hiddenMarkdown} from './hidden-text.mjs'
import {LICENSED_PICTURES, missingLicensedPictures} from './licensed-pictures.mjs'
import {PLUGIN_DIR, PLUGIN_FOLDER_FILES, pluginCopyProblems} from './plugin-folder.mjs'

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
 * Commands a package may not install under its own name. `npm run` puts node_modules/.bin first on the PATH, so a
 * package's `git` or `npm` would run in place of the real one inside every npm script, the deploy and the release (and
 * their logins and the 2FA prompt) included, with install scripts off (round 5). macOS's disk ignores case, so `GIT` is
 * `git` there. Wrangler's own package may install `wrangler`.
 */
const COMMANDS = new Set(['git', 'node', 'npm', 'npx', 'corepack', 'sh', 'bash', 'zsh', 'env', 'sudo', 'ssh', 'scp', 'gpg', 'gh', 'curl', 'wget', 'tar', 'security', 'open', 'op', 'wrangler'])
const OWN_COMMANDS = {wrangler: 'wrangler'}
const binNames = (bin, name) => (typeof bin === 'string' ? [name.split('/').pop()] : Object.keys(bin ?? {}))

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
        if (!where) continue
        // A link (a `file:` dependency, a workspace) installs a folder of this repository under any name, with none of
        // the checks below: npm ci took one whose `bin` replaced git (round 5). Drydock has none.
        if (p.link || !where.startsWith('node_modules/')) {
            problems.push(`package-lock.json installs ${where}${p.resolved ? ` from ${p.resolved}` : ''} as a link to a folder: Drydock installs packages from npmjs.org only`)
            continue
        }
        const name = p.name ?? where.replace(/^.*node_modules\//, '')
        const file = `https://registry.npmjs.org/${name}/-/${name.split('/').pop()}-${p.version}.tgz`
        if (!p.resolved?.startsWith('https://registry.npmjs.org/')) problems.push(`package-lock.json gets ${name} from ${p.resolved ?? 'nowhere'}, not npmjs.org`)
        else if (p.resolved !== file) problems.push(`package-lock.json's ${where} is ${p.resolved}, not ${name} ${p.version}`)
        else if (!p.integrity) problems.push(`package-lock.json has no integrity for ${name}`)
        let hooks = p.hasInstallScript
        const bins = binNames(p.bin, name)
        const manifest = installed && path.join(installed, where, 'package.json')
        if (manifest && existsSync(manifest)) {
            const pkg = JSON.parse(readFileSync(manifest, 'utf8'))
            if (pkg.name !== name) problems.push(`${where} holds ${pkg.name}, not ${name}`)
            hooks ||= INSTALL_HOOKS.some((h) => pkg.scripts?.[h]) || existsSync(path.join(installed, where, 'binding.gyp'))
            bins.push(...binNames(pkg.bin, name))
            // `directories.bin` makes a command of every file in that folder.
            const folder = typeof pkg.directories?.bin === 'string' && path.join(installed, where, pkg.directories.bin)
            if (folder && existsSync(folder) && lstatSync(folder).isDirectory()) bins.push(...readdirSync(folder).map((f) => f.replace(/\.[^.]*$/, '')))
        }
        if (hooks && !INSTALL_SCRIPTS.has(name)) problems.push(`${name} runs a script when installed: look at it, then add it to INSTALL_SCRIPTS in scripts/deploy-check.mjs`)
        for (const bin of new Set(bins.map((b) => b.toLowerCase())))
            if (COMMANDS.has(bin) && OWN_COMMANDS[bin] !== name) problems.push(`${name} installs a command called ${bin}: npm scripts would run it instead of the real ${bin}`)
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
        // `version` runs on `npm version` (the release's bump) and `publish` on `npm publish` (round 5).
        .filter((n) => ['install', 'preinstall', 'postinstall', 'prepare', 'prepublish', 'prepublishOnly', 'prepack', 'postpack', 'dependencies', 'version', 'publish'].includes(n) || (/^(pre|post)(.+)$/.test(n) && (n.replace(/^(pre|post)/, '') in scripts || LIFECYCLE.has(n.replace(/^(pre|post)/, '')))))
        .map((n) => `package.json has a "${n}" script, which npm runs by itself: Drydock has none on purpose`)
}

/** The only files that may hold binary: fonts and pictures. */
const BINARY = /\.(?:ttf|otf|ttc|woff2?|png|jpe?g|gif|webp|avif|ico)$/i

/** Text that shows nothing to a reviewer but reaches agents, in every tracked text file (scripts/hidden-text.mjs). */
export function hiddenTextProblems() {
    const problems = []
    for (const f of git('ls-files -z').split('\0').filter(Boolean)) {
        const file = path.join(root, f)
        if (!existsSync(file) || !lstatSync(file).isFile()) continue // a submodule is a folder (refused above), a link too
        if (BINARY.test(f)) continue
        const bytes = readFileSync(file)
        // git calls a file with a NUL binary and shows no line of it in a diff, so one NUL hid a file's text from the
        // reviewer and, by the same rule, from this scan (round 5).
        if (bytes.includes(0)) {
            problems.push(`${f}: a NUL byte (git shows the file as binary, so a reviewer sees none of its lines)`)
            continue
        }
        const text = bytes.toString('utf8')
        const found = hiddenCharacters(text)
        // Markdown that ships or steers an agent (the changelog's draft notes are for the maintainer, and don't ship).
        // Any case: on a Mac's disk `NOTES.MD` opens as Markdown too (round 5).
        if (/\.mdx$/i.test(f)) found.push(...hiddenMarkdown(guideBody(text), {mdx: true}))
        else if (/\.(md|markdown|mdown|mkdn?)$/i.test(f) && f !== 'CHANGELOG.md') found.push(...hiddenMarkdown(text))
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

/** Dot-paths that are Drydock's own. Any other is some tool's config: npm's, git's, GitHub's, an editor's or an agent's. */
const DOT_PATHS = new Set(['.gitignore', '.storybook'])
/**
 * The agent files Drydock tracks on purpose (the SEO audit, 2026-12-19, Tej's pick "Claude Code Plugin File"; the
 * plugin's own folder since the directory round, 2026-12-21, his pick "Build the Folder"): the Claude Code marketplace
 * (`/plugin marketplace add wtejeda3329/Drydock`) and the plugin it installs, plugins/drydock-design-system/. Whoever
 * installs it gets whatever that folder holds, so it may hold the skill and nothing else: one plugin, that folder as its
 * source, a plugin.json that describes it and adds no component of its own (hooks, servers, commands, agents), and only
 * the files PLUGIN_FOLDER_FILES names, the skill and the license being copies of the originals (scripts/plugin-folder.mjs).
 */
const PLUGIN_FILE = '.claude-plugin/marketplace.json'
const PLUGIN_MANIFEST = `${PLUGIN_DIR}/.claude-plugin/plugin.json`
const PLUGIN_KEYS = new Set(['name', 'source', 'description', 'homepage', 'repository', 'license', 'keywords', 'category', 'author', 'version', 'tags'])
const MANIFEST_KEYS = new Set(['name', 'description', 'author', 'homepage', 'repository', 'license', 'keywords', 'version', '$schema'])
function pluginProblems(files) {
    let manifest
    try { manifest = JSON.parse(readFileSync(path.join(root, PLUGIN_FILE), 'utf8')) } catch (e) { return [`${PLUGIN_FILE} isn't valid JSON: ${e.message}`] }
    const problems = []
    const plugins = Array.isArray(manifest.plugins) ? manifest.plugins : []
    if (plugins.length !== 1) problems.push(`${PLUGIN_FILE} must list exactly one plugin (the skill)`)
    for (const p of plugins) {
        if (p.source !== `./${PLUGIN_DIR}`) problems.push(`${PLUGIN_FILE}: the plugin's source must be its own folder, "./${PLUGIN_DIR}"`)
        const extra = Object.keys(p).filter((k) => !PLUGIN_KEYS.has(k))
        if (extra.length) problems.push(`${PLUGIN_FILE}: the plugin may describe the skill only, not add ${extra.join(', ')}`)
    }
    const extraKeys = Object.keys(manifest).filter((k) => !['name', 'description', 'owner', 'plugins', '$schema'].includes(k))
    if (extraKeys.length) problems.push(`${PLUGIN_FILE}: unexpected ${extraKeys.join(', ')}`)
    const inFolder = files.filter((f) => f.toLowerCase().startsWith('plugins/'))
    const strays = inFolder.filter((f) => !PLUGIN_FOLDER_FILES.has(f))
    if (strays.length) problems.push(`the plugin installs everything in its folder, and these aren't the skill's: ${strays.join(', ')}`)
    for (const f of PLUGIN_FOLDER_FILES) if (!files.includes(f)) problems.push(`the plugin's folder is missing ${f}`)
    if (files.includes(PLUGIN_MANIFEST)) {
        let own
        try { own = JSON.parse(readFileSync(path.join(root, PLUGIN_MANIFEST), 'utf8')) } catch (e) { own = null; problems.push(`${PLUGIN_MANIFEST} isn't valid JSON: ${e.message}`) }
        if (own) {
            const extra = Object.keys(own).filter((k) => !MANIFEST_KEYS.has(k))
            if (extra.length) problems.push(`${PLUGIN_MANIFEST} may describe the skill only, not add ${extra.join(', ')}`)
            if (own.name !== plugins[0]?.name) problems.push(`${PLUGIN_MANIFEST}'s name must be the marketplace's plugin name, ${plugins[0]?.name}`)
        }
    }
    problems.push(...pluginCopyProblems())
    return problems
}
/**
 * GitHub's community files, which it reads only from .github/: the issue forms (and their config.yml) and the pull
 * request template. They are forms and text, nothing GitHub runs. Only these names: anything else under .github/
 * (workflows above all, which GitHub would run) is still refused, as is any other spelling of these.
 */
const GITHUB_FILES = /^\.github\/(ISSUE_TEMPLATE\/[a-z0-9_-]+\.(yml|md)|pull_request_template\.md)$/
/** What agents and npm read as instructions wherever it sits; CLAUDE.md is the maintainer's at the root only. */
const AGENT_FILES = /(^|\/)(agents|gemini|claude\.local|claude|copilot-instructions)\.md$|(^|\/)npm-shrinkwrap\.json$/i

/**
 * Tracked config that runs on, or steers, the machine that checks the repository out: a merged pull request would run
 * whatever it put there. npm reads .npmrc (its script-shell runs on every npm run), Vite and wrangler load .env files
 * (a committed .env.local pointed wrangler's API, and so the maintainer's Cloudflare login, at another host, round 4),
 * agents and editors read their own folders and files, and GitHub runs .github/workflows. A dot-path is allowed by name,
 * and every name is matched in any case: macOS's disk ignores case, so a tracked `.NPMRC` was npm's `.npmrc` (round 5).
 * Two files whose names differ only in case are one file there, whichever was written last.
 */
export function configProblems(files = git('ls-files -z').split('\0').filter(Boolean)) {
    const problems = []
    const config = files.filter((f) => f !== PLUGIN_FILE && !PLUGIN_FOLDER_FILES.has(f) && !GITHUB_FILES.test(f) && (f.split('/').some((s, i) => s.startsWith('.') && !(i === 0 && DOT_PATHS.has(s))) || (AGENT_FILES.test(f) && f !== 'CLAUDE.md')))
    if (config.length) problems.push(`tool or agent config is tracked: ${config.join(', ')} (read it, then keep it local: git rm --cached. One of Drydock's own goes in DOT_PATHS in scripts/deploy-check.mjs)`)
    if (files.includes(PLUGIN_FILE)) problems.push(...pluginProblems(files))
    const seen = new Map()
    for (const f of files) seen.set(f.toLowerCase(), [...(seen.get(f.toLowerCase()) ?? []), f])
    const twins = [...seen.values()].filter((names) => names.length > 1)
    if (twins.length) problems.push(`files whose names differ only in case (on a Mac one replaces the other): ${twins.map((n) => n.join(' and ')).join('; ')}`)
    return problems
}

/**
 * What to look at before `npm ci` (README): the lockfile, npm's automatic scripts and tracked tool config, the things
 * that run on this machine during an install. Needs nothing installed.
 */
export function installProblems() {
    return [...configProblems(), ...lockfileProblems(), ...hookProblems()]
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
    problems.push(...configProblems(), ...lockfileProblems(), ...hookProblems(), ...hiddenTextProblems())
    // Ignored files the build copies or bundles. The commercial fonts and the licensed pictures are ignored on purpose
    // and the build writes src/package/safelist.css itself.
    const licensed = new Set([...commercialFontFiles().map((f) => `src/Assets/Fonts/${f}`), ...LICENSED_PICTURES])
    const ignored = git('ls-files -o -i --exclude-standard -- public src tokens skills docs')
        .split('\n')
        .filter((f) => f && f !== 'src/package/safelist.css' && !licensed.has(f))
    if (ignored.length) problems.push(`gitignored files the build would copy: ${ignored.join(', ')}`)
    // A clone builds without the licensed pictures and draws no paper; drydock.design never deploys that way.
    const pictures = missingLicensedPictures()
    if (pictures.length) problems.push(`licensed pictures missing (scripts/licensed-pictures.mjs): ${pictures.join(', ')}`)
    const FLAGS = ['DRYDOCK_OFFLINE_BUILD', 'DRYDOCK_ALLOW_MISSING_FONTS', 'VITE_ANALYTICS_ANY_HOST']
    for (const name of FLAGS) if (process.env[name]) problems.push(`${name} is set: that build is for looking at locally, never for the live site`)
    // Vite also reads them from the .env files a production build loads: a gitignored .env.production.local turned
    // analytics on for every host (round 5). Only the names are looked for.
    for (const file of ['.env', '.env.local', '.env.production', '.env.production.local'].filter((f) => existsSync(path.join(root, f)))) {
        const text = readFileSync(path.join(root, file), 'utf8')
        for (const name of FLAGS) if (new RegExp(`^\\s*(?:export\\s+)?${name}\\s*=\\s*['"]?[^'"\\s#]`, 'm').test(text)) problems.push(`${name} is set in ${file}: that build is for looking at locally, never for the live site`)
    }
    if (fetch) {
        try {
            git('fetch --quiet origin main')
            let shared = true
            try {
                git(`merge-base HEAD ${REMOTE_MAIN}`)
            } catch {
                shared = false
            }
            // After a history rewrite, a checkout of the old history shares no commit with GitHub's: a pull can't fast-forward,
            // and git's own hints (pull, rebase, merge, push --force) would each publish the old history again (round 5).
            if (!shared) problems.push("GitHub's main and this checkout share no history: the repository's history was rewritten. Clone it again and carry any work over as patches. Never rebase onto it, merge unrelated histories or force-push: each publishes the old history")
            else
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
