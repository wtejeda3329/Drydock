#!/usr/bin/env node
/**
 * Makes a version's GitHub Release from its CHANGELOG.md section (the SEO audit, 2026-12-19, Tej's pick "GitHub
 * Releases": they show on the repository's page and in people's feeds, where 44 bare tags showed nothing). The notes
 * are the section as written, without the maintainer's working notes (scripts/public-text.mjs, as on drydock.design).
 *
 *   node scripts/github-release.mjs 0.8.1      one version (scripts/release.mjs runs this after its push)
 *   node scripts/github-release.mjs --all      every tagged version with notes that has no Release yet, oldest first
 *   add --dry-run to print what it would do
 *
 * Needs the GitHub CLI signed in to the account that owns the repository. A tag without a CHANGELOG section is skipped.
 */
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {public_} from './public-text.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const REPO = 'wtejeda3329/Drydock'
const OWNER = REPO.split('/')[0]
const gh = (args, input) => execFileSync('gh', args, {cwd: root, encoding: 'utf8', input, stdio: [input == null ? 'ignore' : 'pipe', 'pipe', 'pipe']})
const semver = (v) => v.split('.').map(Number)
const byVersion = (a, b) => { const [x, y] = [semver(a), semver(b)]; for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0 }

/**
 * The changelog's lines are wrapped at 120 characters, and GitHub shows a Release's line breaks as breaks: a line that
 * carries on the one above (not blank, not a new list item, heading, table row, quote or code) joins it with a space.
 */
export function unwrap(md) {
    const out = []
    let fence = false
    const starts = /^\s*([-*+]\s|\d+[.)]\s|#|\||>|```|~~~)/
    for (const line of md.split('\n')) {
        if (/^\s*(```|~~~)/.test(line)) { fence = !fence; out.push(line); continue }
        const prev = out.at(-1)
        const carries = !fence && line.trim() && prev != null && prev.trim() && !/^\s*(#|\||```|~~~)/.test(prev) && !starts.test(line)
        if (carries) out[out.length - 1] = `${prev} ${line.trim()}`
        else out.push(line)
    }
    return out.join('\n')
}

/** { '0.8.0': {date, notes}, … } from CHANGELOG.md's "## 0.8.0 — 2026-12-18" sections. */
export function changelogSections(text = readFileSync(path.join(root, 'CHANGELOG.md'), 'utf8')) {
    const sections = {}
    const parts = text.split(/^## /m).slice(1)
    for (const part of parts) {
        const m = /^(\d+\.\d+\.\d+)\s+—\s+(\d{4}-\d{2}-\d{2})\s*\n([\s\S]*)$/.exec(part)
        if (m) sections[m[1]] = {date: m[2], notes: unwrap(public_(m[3])).trim()}
    }
    return sections
}

function main() {
    const args = process.argv.slice(2)
    const dry = args.includes('--dry-run')
    const all = args.includes('--all')
    const one = args.find((a) => /^\d+\.\d+\.\d+$/.test(a))
    if (!all && !one) { console.error('usage: node scripts/github-release.mjs <version> | --all [--dry-run]'); process.exit(1) }

    const login = gh(['api', 'user', '--jq', '.login']).trim()
    if (login !== OWNER) { console.error(`✗ the GitHub CLI is signed in as ${login}, not ${OWNER}: gh auth switch --user ${OWNER}`); process.exit(1) }

    const sections = changelogSections()
    const tags = new Set(execFileSync('git', ['tag', '-l', 'v*'], {cwd: root, encoding: 'utf8'}).split('\n').filter(Boolean))
    const made = new Set(JSON.parse(gh(['release', 'list', '--repo', REPO, '--limit', '200', '--json', 'tagName'])).map((r) => r.tagName))
    const latest = Object.keys(sections).sort(byVersion).at(-1)
    const versions = all ? Object.keys(sections).filter((v) => tags.has(`v${v}`) && !made.has(`v${v}`)).sort(byVersion) : [one]

    for (const v of versions) {
        const section = sections[v]
        if (!section) { console.log(`– v${v}: no CHANGELOG.md section, skipped`); continue }
        if (!tags.has(`v${v}`)) { console.log(`– v${v}: no tag here, skipped`); continue }
        if (made.has(`v${v}`)) { console.log(`– v${v}: already has a Release`); continue }
        if (/\bTej\b/.test(section.notes)) { console.error(`✗ v${v}'s notes still name Tej in a working note: widen public_() in scripts/public-text.mjs`); process.exit(1) }
        const body = `${section.notes}\n\nnpm: https://www.npmjs.com/package/drydock-design-system/v/${v}\n`
        const flags = ['release', 'create', `v${v}`, '--repo', REPO, '--verify-tag', '--title', `v${v}`, '--notes-file', '-', `--latest=${v === latest}`]
        if (dry) { console.log(`would make v${v} (${section.date}, ${section.notes.length} characters${v === latest ? ', latest' : ''})`); continue }
        gh(flags, body)
        console.log(`✓ v${v}`)
    }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main()
