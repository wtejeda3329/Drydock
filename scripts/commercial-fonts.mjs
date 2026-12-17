#!/usr/bin/env node
/**
 * The commercial faces that src/styles/fonts-commercial.css loads (Refrigerator Deluxe, Paris Script, Hamilton Script,
 * Charlotte, Snowbell, Excon; Futura is the device's own, never a file) are licensed, so they are not in git and never ship in the package. They live
 * only on the machine that builds drydock.design; .gitignore keeps them out. This lists the ones missing from
 * src/Assets/Fonts/.
 *
 *   node scripts/commercial-fonts.mjs     lists what's missing; exits 1 if any are
 *
 * scripts/build-site.mjs stops without them, so drydock.design never deploys in fallback faces. A clone without the
 * licenses builds anyway with DRYDOCK_ALLOW_MISSING_FONTS=1: each brand that uses one falls back to the next face in
 * its stack.
 */
import {existsSync, readFileSync} from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

/** Every font file fonts-commercial.css names (licensed faces, kept out of git on purpose). */
export function commercialFontFiles() {
    const css = readFileSync(path.join(root, 'src/styles/fonts-commercial.css'), 'utf8')
    return [...new Set([...css.matchAll(/url\('\.\.\/Assets\/Fonts\/([^']+)'\)/g)].map((m) => m[1]))]
}

/** The font files fonts-commercial.css names that aren't in src/Assets/Fonts/. */
export function missingCommercialFonts() {
    return commercialFontFiles().filter((f) => !existsSync(path.join(root, 'src/Assets/Fonts', f)))
}

/** DRYDOCK_ALLOW_MISSING_FONTS=1: build in the fallback faces instead of stopping. */
export const allowMissingFonts = () => process.env.DRYDOCK_ALLOW_MISSING_FONTS === '1'

/** The message for a missing face; `fallbackHint: false` leaves out DRYDOCK_ALLOW_MISSING_FONTS where it doesn't apply. */
export function explainMissingFonts(missing, {fallbackHint = true} = {}) {
    return [
        `${missing.length} commercial font file${missing.length === 1 ? ' is' : 's are'} missing from src/Assets/Fonts/:`,
        ...missing.map((f) => `  - ${f}`),
        'They are licensed, so they are not in this repository. Each brand that uses one falls back to the next face in its stack.',
        ...(fallbackHint ? ['To build anyway: DRYDOCK_ALLOW_MISSING_FONTS=1.'] : []),
        'To build with them: put your own licensed copies at those paths (.gitignore keeps them out of git).',
    ].join('\n')
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const missing = missingCommercialFonts()
    if (!missing.length) console.log('✓ every commercial font is in src/Assets/Fonts/')
    else {
        console.error(explainMissingFonts(missing))
        process.exit(1)
    }
}
