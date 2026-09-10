#!/usr/bin/env node
/**
 * Cuts a release from Tej's own Terminal (npm asks for the 2FA code):  npm run release -- patch | minor | major | 0.2.0
 *   1. preflight: on main, clean tree, logged in to npm, CHANGELOG.md has notes under "## Unreleased"
 *   2. bump package.json (npm version, no git tag yet)
 *   3. build the package and run the install proof (scripts/verify-package.mjs)
 *   4. move the changelog notes under the new version with today's date
 *   5. commit "Release vX.Y.Z" and tag it
 *   6. npm publish (public)
 *   7. build + deploy the site (Storybook and the tarball channel follow the package)
 *   8. push main and the tag
 * If a step fails after the commit, the message says how to resume by hand.
 */
import {readFileSync, writeFileSync} from 'node:fs'
import {execSync} from 'node:child_process'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const sh = (cmd, opts = {}) => execSync(cmd, {cwd: root, stdio: 'inherit', ...opts})
const out = (cmd) => execSync(cmd, {cwd: root, stdio: ['ignore', 'pipe', 'inherit']}).toString().trim()
const die = (msg) => { console.error(`\n✗ ${msg}`); process.exit(1) }

const bump = process.argv[2]
if (!bump) die('usage: npm run release -- patch | minor | major | <version>')

// 1. preflight
if (out('git rev-parse --abbrev-ref HEAD') !== 'main') die('release from main')
if (out('git status --porcelain')) die('commit or stash your changes first — the release commit must contain only the version bump and the changelog')
try { out('npm whoami') } catch { die('not logged in to npm — run: npm login') }
const changelogPath = path.join(root, 'CHANGELOG.md')
const changelog = readFileSync(changelogPath, 'utf8')
const m = changelog.match(/## Unreleased\n([\s\S]*?)(?=\n## |\s*$)/)
const notes = m?.[1].trim()
if (!notes || /^(-\s*)?(nothing yet|_nothing yet_)\.?$/i.test(notes)) die('write the release notes under "## Unreleased" in CHANGELOG.md first')

// 2. bump
sh(`npm version ${bump} --no-git-tag-version`)
const version = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8')).version
console.log(`\n▸ releasing v${version}`)

// 3. build + prove
sh('node scripts/build-package.mjs')
sh('node scripts/verify-package.mjs')

// 4. changelog
const today = new Date().toISOString().slice(0, 10)
writeFileSync(changelogPath, changelog.replace('## Unreleased\n', `## Unreleased\n\n_Nothing yet._\n\n## ${version} — ${today}\n`).replace(/## Unreleased\n\n_Nothing yet\._\n\n## (\d[^\n]*)\n\s*_Nothing yet\._\n/, '## Unreleased\n\n_Nothing yet._\n\n## $1\n'))

// 5. commit + tag
sh('git add package.json package-lock.json CHANGELOG.md')
sh(`git -c user.email=171380556+wtejeda3329@users.noreply.github.com commit -q -m "Release v${version}"`)
sh(`git tag v${version}`)

const tgz = `./dist-package/drydock-design-system-${version}.tgz`
const resume = `\n  resume by hand:\n    npm publish ${tgz} --access public\n    npm run deploy\n    git push origin main --tags\n`
// 6. publish (npm prompts for the one-time code here)
try { sh(`npm publish ${tgz} --access public`) } catch { die(`npm publish failed — v${version} is committed and tagged locally.${resume}`) }
// 7. site
try { sh('npm run deploy') } catch { die(`the site deploy failed — v${version} is on npm.${resume}`) }
// 8. push
sh('git push origin main --tags')
console.log(`\n✓ v${version} released: npm, site and Storybook updated, main and tag pushed`)
