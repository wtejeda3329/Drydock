// `npm run deploy` puts this checkout live at drydock.design, and the release publishes it to npm: only what's
// committed on main, and nothing older than GitHub's main, goes (the security reviews, 2026-12-17: any worktree, on any
// branch, with any edits, could deploy; a file nobody committed, or a gitignored one in public/, went live with it; and
// local git settings could hide either). The release calls `deployProblems` before it builds and runs this again before
// its deploy; `npm run deploy` runs it before and after the build.
import {readFileSync} from 'node:fs'
import {execSync} from 'node:child_process'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {commercialFontFiles} from './commercial-fonts.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const git = (args) => execSync(`git ${args}`, {cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']})
/**
 * The packages in package-lock.json that run a script when installed, each looked at (2026-12-17). A new one stops the
 * deploy until it's looked at too and added here: a lockfile change is how a pull request would bring one in.
 */
const INSTALL_SCRIPTS = new Set(['core-js', 'esbuild', 'fsevents', 'workerd'])

/** What's wrong with package-lock.json: a package from anywhere but npmjs.org, one without an integrity, a new install script. */
export function lockfileProblems(lock = JSON.parse(readFileSync(path.join(root, 'package-lock.json'), 'utf8'))) {
    const problems = []
    for (const [where, p] of Object.entries(lock.packages ?? {})) {
        if (!where || p.link) continue
        const name = where.replace(/^.*node_modules\//, '')
        if (!p.resolved?.startsWith('https://registry.npmjs.org/')) problems.push(`package-lock.json gets ${name} from ${p.resolved ?? 'nowhere'}, not npmjs.org`)
        else if (!p.integrity) problems.push(`package-lock.json has no integrity for ${name}`)
        if (p.hasInstallScript && !INSTALL_SCRIPTS.has(name)) problems.push(`${name} runs a script when installed: look at it, then add it to INSTALL_SCRIPTS in scripts/deploy-check.mjs`)
    }
    return problems
}

/** GitHub's main, by its full name: a tag or branch called origin/main would answer to the short one. */
export const REMOTE_MAIN = 'refs/remotes/origin/main'

/** Every change git sees, untracked files included whatever this checkout's settings say, one entry each (`XY path`). */
export function changedFiles() {
    return git('-c status.showUntrackedFiles=all status --porcelain=v1 -z --untracked-files=all').split('\0').filter(Boolean)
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
    const links = git('ls-files -s').split('\n').filter((l) => l.startsWith('120000 ')).map((l) => l.split('\t')[1])
    if (links.length) problems.push(`symbolic links in the repository: ${links.join(', ')}`)
    // Config that runs on the maintainer's machine: a tracked copy would run whatever a merged pull request put in it.
    const config = git('ls-files -- .mcp.json .claude').split('\n').filter(Boolean)
    if (config.length) problems.push(`tool config is tracked: ${config.join(', ')} (keep it local: git rm --cached)`)
    problems.push(...lockfileProblems())
    // Ignored files the build copies or bundles. The commercial fonts are ignored on purpose (they're licensed) and the
    // build writes src/package/safelist.css itself.
    const fonts = new Set(commercialFontFiles().map((f) => `src/Assets/Fonts/${f}`))
    const ignored = git('ls-files -o -i --exclude-standard -- public src tokens skills docs')
        .split('\n')
        .filter((f) => f && f !== 'src/package/safelist.css' && !fonts.has(f))
    if (ignored.length) problems.push(`gitignored files the build would copy: ${ignored.join(', ')}`)
    if (process.env.DRYDOCK_OFFLINE_BUILD === '1') problems.push('DRYDOCK_OFFLINE_BUILD is set: that build is for looking at locally, never for the live site')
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
    const problems = deployProblems()
    if (problems.length) {
        console.error(`\nNot deploying:\n${problems.map((p) => `  - ${p}`).join('\n')}\n`)
        process.exit(1)
    }
}
