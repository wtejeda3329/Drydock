#!/usr/bin/env node
/**
 * Cuts a release from Tej's own Terminal (npm asks for the 2FA code):  npm run release -- patch | minor | major | 0.2.0
 *   1. preflight: on main, clean tree, logged in to npm, CHANGELOG.md has notes under "## Unreleased"
 *   2. bump package.json (npm version, no git tag yet)
 *   3. build the package and the site (with its prerender, Storybook and the tarball channel) and run the install proof
 *      (scripts/verify-package.mjs): anything that can fail in the site build fails here, before npm has the version
 *   4. move the changelog notes under the new version with today's date
 *   5. commit "Release vX.Y.Z" and tag it
 *   6. npm publish (public)
 *   7. deploy the site built in step 3
 *   8. push main and the tag
 *   9. the GitHub Release, from the changelog's notes (scripts/github-release.mjs; if it can't, it says how to make it)
 * If a step fails after the commit, the message says how to resume by hand (only the steps still to do), and running
 * it again finishes that release rather than cutting a new one: from the publish if it never reached npm, or from the
 * deploy if it did.
 */
import {existsSync, readFileSync, writeFileSync} from 'node:fs'
import {execSync} from 'node:child_process'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {changedFiles, deployProblems, REMOTE_MAIN} from './deploy-check.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const sh = (cmd, opts = {}) => execSync(cmd, {cwd: root, stdio: 'inherit', ...opts})
const out = (cmd) => execSync(cmd, {cwd: root, stdio: ['ignore', 'pipe', 'inherit']}).toString().trim()
const die = (msg) => { console.error(`\n✗ ${msg}`); process.exit(1) }

const tarball = (version) => `./dist-package/drydock-design-system-${version}.tgz`
// npm's own registry, named every time: a project or user .npmrc (or npm_config_registry) could point npm elsewhere.
const NPM = '--registry=https://registry.npmjs.org/'
const COMMAND = {
    publish: (version) => `npm publish ${tarball(version)} --access public ${NPM}`,
    // By hand, or a resumed release in a new run: build the site again, then deploy it.
    deploy: () => 'npm run deploy',
    // This release's tag only: --tags pushed every local tag, and the repository is public (2026-12-17).
    push: (version) => `git push origin main v${version}`,
}
// The deploy in the run that built the site in step 3 (2026-12-17: the site build used to run only here, after the
// publish, so a prerender failure left a version on npm with the site behind it).
// It checks the checkout as `npm run deploy` does first: a gitignored file in public/ is in dist/ too.
// wrangler reads this config only (a stray .wrangler/deploy/config.json redirects it elsewhere) and no .env file (it loads
// .env and .env.local into its own environment, and one could point its API at another host: round 4).
const DEPLOY_BUILT = 'node scripts/deploy-check.mjs && npx wrangler deploy --config wrangler.jsonc --env-file /dev/null'

/**
 * What is left of the release the last commit cut, or null when there is none to finish and a new one starts from
 * the changelog. A release that stopped at publish (npm's security-key step stopped 0.3.3, 0.3.6 and 0.3.7 on
 * 2026-10-29) still needs all three steps; one that reached npm and stopped at the deploy or the push needs those two
 * (a deploy that already went through runs again: it is the same build). Pushed means origin/main is this commit,
 * which is what a release looks like when it is done.
 */
export function remainingSteps({pending, published, pushed}) {
    if (!pending) return null
    if (!published) return ['publish', 'deploy', 'push']
    if (!pushed) return ['deploy', 'push']
    return null
}

/** The "resume by hand" text for the steps still to do, and what running the release again would do. */
export function resumeText(version, left) {
    const again = remainingSteps({pending: version, published: !left.includes('publish'), pushed: false})
    const verbs = {publish: 'publishes', deploy: 'deploys', push: 'pushes'}
    const said = again.map((s) => verbs[s])
    return `\n  resume by hand:\n${left.map((s) => `    ${COMMAND[s](version)}`).join('\n')}\n  (or run 'npm run release' again: it ${said.length > 1 ? `${said.slice(0, -1).join(', ')} and ${said.at(-1)}` : said[0]} v${version})\n`
}

/** Steps 6–8, or the ones a stopped release has left. `run` and `fail` are the shell and die, swapped out in a dry run.
    `built`: dist/ was built for this version in this run, so the deploy only uploads it. */
export function finish(version, steps, {run = sh, fail = die, log = console.log, built = false} = {}) {
    const stopped = {
        publish: `npm publish failed — v${version} is committed and tagged locally.`,
        deploy: `the site deploy failed — v${version} is on npm.`,
        push: `the push failed — v${version} is on npm and the site is deployed.`,
    }
    for (const [i, step] of steps.entries()) {
        // 6. publish (npm prompts for the one-time code here), 7. site, 8. push
        try { run(step === 'deploy' && built ? DEPLOY_BUILT : COMMAND[step](version)) } catch { return fail(stopped[step] + resumeText(version, steps.slice(i))) }
    }
    log(`\n✓ v${version} released: npm, site and Storybook updated, main and tag pushed`)
    // 9. The GitHub Release: the version is out by now, so a failure here (no GitHub CLI, another account) only says how.
    try { run(`node scripts/github-release.mjs ${version}`) } catch { log(`\n▸ no GitHub Release for v${version} yet: node scripts/github-release.mjs ${version}`) }
}

function main() {
    const bump = process.argv[2]
    // It goes into a shell command (npm version): one of npm's words or a plain version, nothing else.
    const usage = 'usage: npm run release -- patch | minor | major | <version>'
    if (bump && !/^(patch|minor|major|\d+\.\d+\.\d+)$/.test(bump)) die(usage)

    // 1. preflight
    if (out('git rev-parse --abbrev-ref HEAD') !== 'main') die('release from main')
    // What the deploy checks, before anything is built: main, committed, nothing untracked, hidden, symlinked or
    // gitignored going into the build, and not behind GitHub's main (it fetches it). A main that's behind would be
    // published and deployed, then refused at the push; ahead is fine: the release pushes your commits with it. Checked
    // before a stopped release is finished too: its site would be deployed over a newer one.
    const problems = deployProblems()
    if (problems.length) die(`not releasing:\n${problems.map((p) => `  - ${p}`).join('\n')}`)
    try { out(`npm whoami ${NPM}`) } catch { die('not logged in to npm — run: npm login') }
    const tagAt = (v) => {
        try { return out(`git rev-parse --verify --quiet v${v}^{commit}`) } catch { return '' }
    }
    const tagOnGitHub = (v) => out(`git ls-remote --tags origin refs/tags/v${v}`) !== ''

    // A release that stopped part way is finished, not re-cut: running again used to bump, leaving tagged versions that
    // never reached npm; and one that reached npm used to fall through to the changelog check below, which a release
    // always fails (it leaves "_Nothing yet._"), so the deploy and the push were never done.
    const pending = out('git log -1 --format=%s').match(/^Release v(\d+\.\d+\.\d+)$/)?.[1]
    const onNpm = (v) => {
        try { return out(`npm view drydock-design-system@${v} version ${NPM}`) === v } catch { return false }
    }
    const pushed = () => {
        try { return out(`git rev-parse --verify --quiet ${REMOTE_MAIN}`) === out('git rev-parse HEAD') } catch { return false }
    }
    const left = pending ? remainingSteps({pending, published: onNpm(pending), pushed: pushed()}) : null
    if (left) {
        // The tag the push sends must be this commit's: an older v<version> made by hand would go out as the release.
        if (tagAt(pending) !== out('git rev-parse HEAD')) die(`the tag v${pending} isn't on this release commit: look at it (git show v${pending}) before going on`)
        console.log(left.includes('publish')
            ? `\n▸ v${pending} is committed and tagged but isn't on npm yet: finishing it`
            : `\n▸ v${pending} is on npm but the release stopped before the end: deploying and pushing it`)
        // Not on npm yet: build the site (and the package with it) before publishing, as a new release does.
        if (left.includes('publish')) {
            sh('node scripts/build-site.mjs')
            sh('node scripts/verify-package.mjs')
            if (!existsSync(path.join(root, tarball(pending)))) die(`the build made no ${tarball(pending)}`)
            if (changedFiles().length) die('the build changed files in the repository (git status): the package would ship what nobody committed. Look at them first')
        }
        finish(pending, left, {built: left.includes('publish')})
        process.exit(0)
    }
    const changelogPath = path.join(root, 'CHANGELOG.md')
    const changelog = readFileSync(changelogPath, 'utf8')
    const m = changelog.match(/## Unreleased\n([\s\S]*?)(?=\n## |\s*$)/)
    const notes = m?.[1].trim()
    // "_Nothing yet._" is what a release leaves behind; the old pattern missed its
    // inner full stop, so 0.3.7 and 0.3.8 went out with no notes.
    if (!notes || /^(-\s*)?_?nothing yet\.?_?\.?$/i.test(notes)) die('write the release notes under "## Unreleased" in CHANGELOG.md first')

    // 2. bump
    if (!bump) die(usage)
    // --ignore-scripts: npm version runs a `version` script otherwise, with this shell's logins (round 5).
    sh(`npm version ${bump} --no-git-tag-version --ignore-scripts`)
    const version = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8')).version
    const undoBump = () => sh('git checkout -- package.json package-lock.json')
    if (tagAt(version) || tagOnGitHub(version)) {
        undoBump()
        die(`a tag v${version} already exists (here or on GitHub): pick another version`)
    }
    console.log(`\n▸ releasing v${version}`)

    // 3. build + prove: the site build runs the package build first, then the site, its prerender and Storybook. If
    // either fails, the bump goes back, so the tree is as it was and running the release again starts over.
    try {
        sh('node scripts/build-site.mjs')
        sh('node scripts/verify-package.mjs')
    } catch {
        undoBump()
        die(`the build or the install proof failed (above): nothing was committed or published, and package.json is back at ${JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8')).version}. Fix it, then run the release again.`)
    }
    // What the build packed is what's committed, plus the bump: a file it (or anything else) changed meanwhile would
    // ship in the tarball without ever being committed.
    // Read whole (the shared `out` trims, which ate the first entry's leading space and stopped every release).
    const changed = changedFiles().filter((l) => !/^ M package(-lock)?\.json$/.test(l))
    if (changed.length) {
        undoBump()
        die(`the build changed files in the repository, so the package would ship what nobody committed:\n${changed.map((l) => `  ${l}`).join('\n')}\nLook at them, then run the release again.`)
    }

    // 4. changelog
    const today = new Date().toISOString().slice(0, 10)
    writeFileSync(changelogPath, changelog.replace('## Unreleased\n', `## Unreleased\n\n_Nothing yet._\n\n## ${version} — ${today}\n`).replace(/## Unreleased\n\n_Nothing yet\._\n\n## (\d[^\n]*)\n\s*_Nothing yet\._\n/, '## Unreleased\n\n_Nothing yet._\n\n## $1\n'))

    // 5. commit + tag
    sh('git add package.json package-lock.json CHANGELOG.md')
    sh(`git -c user.email=171380556+wtejeda3329@users.noreply.github.com commit -q -m "Release v${version}"`)
    sh(`git tag v${version}`)

    finish(version, ['publish', 'deploy', 'push'], {built: true})
}

// Run as a script (`npm run release`); imported, it only lends its functions (a dry run of the resume paths).
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main()
