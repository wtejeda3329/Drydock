// The Claude Code plugin's own folder, plugins/drydock-design-system/ (the directory round, 2026-12-21, Tej's pick
// "Build the Folder"): Anthropic's plugin directory takes a folder with its own .claude-plugin/plugin.json, README and
// LICENSE, and sends a version to a reviewer when the plugin's root holds hundreds of files, big files or a lockfile,
// which the repository's root did. The marketplace (.claude-plugin/marketplace.json) points at this folder.
//
// The folder's plugin.json and README.md are its own. The skill and the license are copies, written from the originals
// by `node scripts/plugin-folder.mjs`: the deploy check refuses a deploy or a release while a copy differs, so the
// plugin never installs an older skill than the package ships. Copies, not links: the directory refuses symbolic links.
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

export const PLUGIN_DIR = 'plugins/drydock-design-system'
/** Each copy in the plugin's folder, and the file it's written from. */
export const PLUGIN_COPIES = {
    [`${PLUGIN_DIR}/skills/drydock-design-system/SKILL.md`]: 'skills/drydock-design-system/SKILL.md',
    [`${PLUGIN_DIR}/LICENSE`]: 'LICENSE',
}
/**
 * Every file the plugin's folder may hold: its own three and the copies. The icon is the site's iPhone icon drawn at
 * 1024 (the favicon's mark on the site's dark ground), which the directory takes as the listing's icon the first time
 * the plugin is submitted, and never again.
 */
export const PLUGIN_FOLDER_FILES = new Set([`${PLUGIN_DIR}/.claude-plugin/plugin.json`, `${PLUGIN_DIR}/.claude-plugin/icon.png`, `${PLUGIN_DIR}/README.md`, ...Object.keys(PLUGIN_COPIES)])

const read = (file) => (existsSync(path.join(root, file)) ? readFileSync(path.join(root, file), 'utf8') : null)

/** A copy that's missing or differs from its original, in plain words; empty when they all match. */
export function pluginCopyProblems() {
    return Object.entries(PLUGIN_COPIES)
        .filter(([copy, from]) => read(copy) !== read(from))
        .map(([copy, from]) => `${copy} isn't the same as ${from}: run node scripts/plugin-folder.mjs and commit it`)
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    for (const [copy, from] of Object.entries(PLUGIN_COPIES)) {
        const text = read(from)
        if (text === null) throw new Error(`${from} is missing`)
        if (read(copy) === text) continue
        mkdirSync(path.dirname(path.join(root, copy)), {recursive: true})
        writeFileSync(path.join(root, copy), text)
        console.log(`wrote ${copy}`)
    }
}
