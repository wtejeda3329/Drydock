// `npm run deploy` puts this checkout live at drydock.design: only what's committed on main, and nothing older than
// GitHub's main, goes (the security review, 2026-12-17: any worktree, on any branch, with any edits, could deploy; and
// a file nobody committed, or a gitignored one in public/, went live with it). A release's own deploy runs after its
// commit, on main, so it passes.
import {execSync} from 'node:child_process'
import {commercialFontFiles} from './commercial-fonts.mjs'

const out = (cmd) => execSync(cmd, {encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']}).trim()
const problems = []
if (out('git rev-parse HEAD') !== out('git rev-parse refs/heads/main')) problems.push("this checkout isn't main: land it first (git merge --ff-only), then deploy from main")
if (out('git status --porcelain')) problems.push('there are uncommitted or untracked files: commit them, or move them out of the repository')
// Ignored files the build copies or bundles. The commercial fonts are ignored on purpose (they're licensed) and the
// build writes src/package/safelist.css itself.
const fonts = new Set(commercialFontFiles().map((f) => `src/Assets/Fonts/${f}`))
const ignored = out('git ls-files -o -i --exclude-standard -- public src tokens skills docs')
    .split('\n')
    .filter((f) => f && f !== 'src/package/safelist.css' && !fonts.has(f))
if (ignored.length) problems.push(`gitignored files the build would copy: ${ignored.join(', ')}`)
try {
    execSync('git fetch --quiet origin main', {stdio: 'ignore'})
    try { execSync('git merge-base --is-ancestor origin/main HEAD', {stdio: 'ignore'}) } catch { problems.push("GitHub's main has commits this one doesn't: deploying would take the site back. Pull first (git pull --ff-only)") }
} catch {
    problems.push("couldn't reach GitHub to check main: deploy again when you're online")
}
if (problems.length) {
    console.error(`\nNot deploying:\n${problems.map((p) => `  - ${p}`).join('\n')}\n`)
    process.exit(1)
}
