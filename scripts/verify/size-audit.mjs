#!/usr/bin/env node
/**
 * Measures every sized component at every size (Anchors → Size Scale → Audit) and prints the heights per brand.
 *   node scripts/verify/size-audit.mjs [storybook-url] [out-dir]
 * Default URL http://localhost:6006 (npm run storybook). Writes size-audit.json and one screenshot per brand to
 * out-dir when given. The heights are what sits in a row: a button, a chip, a field's box, a bar's tray.
 */
import {chromium} from 'playwright'
import {mkdirSync, writeFileSync} from 'node:fs'
import path from 'node:path'

const base = process.argv[2] ?? 'http://localhost:6006'
const out = process.argv[3]
const BRANDS = ['combjelly', 'drydock', 'lyfeboat', 'swaytide']

const browser = await chromium.launch({channel: 'chrome'})
const page = await browser.newPage({viewport: {width: 2200, height: 900}, deviceScaleFactor: 1})
const results = {}
for (const brand of BRANDS) {
    await page.goto(`${base}/iframe.html?id=anchors-size-scale--audit&viewMode=story&globals=brand:${brand};theme:dark;density:normal`)
    await page.waitForSelector('[data-measure]')
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(800)
    results[brand] = await page.evaluate(() =>
        Object.fromEntries(
            [...document.querySelectorAll('[data-measure]')].map((box) => {
                const target = box.getAttribute('data-target')
                const el = target ? box.querySelector(target) : box.firstElementChild
                return [box.getAttribute('data-measure'), el ? Math.round(el.getBoundingClientRect().height * 10) / 10 : null]
            }),
        ),
    )
    if (out) {
        mkdirSync(out, {recursive: true})
        await page.screenshot({path: path.join(out, `size-audit-${brand}.png`), fullPage: true})
    }
}
await browser.close()
if (out) writeFileSync(path.join(out, 'size-audit.json'), JSON.stringify(results, null, 2) + '\n')

// One table: component | size | height per brand.
const keys = Object.keys(results[BRANDS[0]])
console.log(['component', 'size', ...BRANDS].join('\t'))
for (const key of keys) {
    const [name, size] = key.split('|')
    console.log([name, size, ...BRANDS.map((b) => results[b][key] ?? '-')].join('\t'))
}
