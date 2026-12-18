#!/usr/bin/env node
/**
 * Pictures drydock.design shows under a licence that doesn't allow sharing the file: the Elevation page's crumpled
 * paper, a stock photo (Texture's `crumpled` and the shadow grid's overlay). The repository is public, so they are not
 * in git: they live only on the machine that builds drydock.design, and .gitignore keeps them out. The site imports them
 * through import.meta.glob, so a clone without them builds and draws no paper; the deploy check stops a deploy without
 * them, so drydock.design never loses them.
 *
 *   node scripts/licensed-pictures.mjs     lists what's missing; exits 1 if any are
 */
import {existsSync} from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

/** Every licensed picture, by its path in the repository (kept out of git on purpose). */
export const LICENSED_PICTURES = ['src/site/graphics/textures/crumpled.jpg', 'src/Assets/images/jpegs and pngs/Crumpled.png']

/** The licensed pictures that aren't on this machine. */
export const missingLicensedPictures = () => LICENSED_PICTURES.filter((f) => !existsSync(path.join(root, f)))

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const missing = missingLicensedPictures()
    if (!missing.length) console.log('✓ every licensed picture is here')
    else {
        console.error(`Missing (licensed, so not in this repository; the site builds without them and draws no paper):\n${missing.map((f) => `  - ${f}`).join('\n')}`)
        process.exit(1)
    }
}
