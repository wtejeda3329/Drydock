// `npm run deploy` puts this checkout live at drydock.design: only what's committed on main goes (the security review,
// 2026-12-17: any worktree, on any branch, with any edits, could deploy). A release's own deploy runs after its commit,
// on main, so it passes.
import {execSync} from 'node:child_process'

const out = (cmd) => execSync(cmd, {encoding: 'utf8'}).trim()
const problems = []
if (out('git rev-parse HEAD') !== out('git rev-parse refs/heads/main')) problems.push("this checkout isn't main: land it first (git merge --ff-only), then deploy from main")
if (out('git status --porcelain --untracked-files=no')) problems.push('there are uncommitted changes: commit them, or set them aside')
if (problems.length) {
    console.error(`\nNot deploying:\n${problems.map((p) => `  - ${p}`).join('\n')}\n`)
    process.exit(1)
}
