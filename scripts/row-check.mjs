#!/usr/bin/env node
// Row check for an app on the control height scale (docs/size-scale-migration.md, "Then line up every row").
//
//   node scripts/row-check.mjs <base-url> <path,path,...> [--state storage.json] [--widths 1440,1024,390]
//
// For every page at every width it lists:
//   - neighbouring controls of different heights: two controls whose middles line up within 6px and whose edges
//     are within 96px, with heights more than 1px apart (one row, one size; Tej, 2026-11-01);
//   - controls drawn off their declared size: an element whose `h-[Npx]` / `w-[Npx]` on the scale renders at another
//     size (`min-` sizes: smaller than N).
// A control is a button, link, input, tab list, toolbar, combobox or radio group, or a box holding a visible input
// (a field); page regions (header, nav, main, section, aside, footer) never count, and a control inside another
// counts as part of it, so a tray is one control. It reports; it never fails the run.
import {chromium} from 'playwright'

const args = process.argv.slice(2)
const flag = (name) => {
    const at = args.indexOf(name)
    if (at === -1) return undefined
    const [, value] = args.splice(at, 2)
    return value
}
const state = flag('--state')
const widths = (flag('--widths') ?? '1440,1024,390').split(',').map(Number)
const [base, pathList] = args
if (!base || !pathList) {
    console.error('usage: node scripts/row-check.mjs <base-url> <path,path,...> [--state storage.json] [--widths 1440,1024,390]')
    process.exit(1)
}
const paths = pathList.split(',')

/** Runs in the page. */
function check() {
    const SCALE = [24, 32, 40, 48, 56, 64, 72, 80]
    const visible = (el) => {
        const r = el.getBoundingClientRect(), s = getComputedStyle(el)
        return r.width > 0 && r.height > 0 && s.display !== 'none' && s.visibility !== 'hidden'
    }
    const name = (el) => (el.getAttribute('aria-label') || el.textContent || el.tagName).trim().replace(/\s+/g, ' ').slice(0, 32)
    const off = []
    const sized = /(?:^|\s)(min-)?([hw])-\[(\d+)px\](?=\s|$)/g
    for (const el of document.querySelectorAll('[class*="px]"]')) {
        if (!visible(el)) continue
        const r = el.getBoundingClientRect()
        for (const m of (el.getAttribute('class') || '').matchAll(sized)) {
            const want = Number(m[3])
            if (!SCALE.includes(want)) continue
            const got = m[2] === 'h' ? r.height : r.width
            if (m[1] ? got < want - 0.5 : Math.abs(got - want) >= 0.5) off.push(`${m[0].trim()} drew ${Math.round(got)}: ${name(el)}`)
        }
    }
    const height = /(?:^|\s)(?:min-)?h-\[(24|32|40|48|56|64|72|80)px\](?=\s|$)/
    const controls = [...document.querySelectorAll('[class*="h-["]')].filter((el) => {
        if (!height.test(el.getAttribute('class') || '') || !visible(el)) return false
        if (el.matches('header, nav, main, section, aside, footer')) return false
        if (el.matches('button, a, input, [role=tablist], [role=toolbar], [role=combobox], [role=radiogroup]')) return true
        return [...el.querySelectorAll('input')].some((input) => input.type !== 'hidden' && input.offsetWidth > 4 && input.offsetHeight > 4)
    })
    const outer = controls.filter((el) => !controls.some((other) => other !== el && other.contains(el)))
    const rows = []
    for (let i = 0; i < outer.length; i++) {
        for (let j = i + 1; j < outer.length; j++) {
            const a = outer[i].getBoundingClientRect(), b = outer[j].getBoundingClientRect()
            const middles = Math.abs((a.top + a.bottom) / 2 - (b.top + b.bottom) / 2)
            const gap = Math.max(b.left - a.right, a.left - b.right)
            if (middles < 6 && gap < 96 && Math.abs(a.height - b.height) > 1)
                rows.push(`${name(outer[i])} ${Math.round(a.height)} | ${name(outer[j])} ${Math.round(b.height)}`)
        }
    }
    return {off, rows}
}

const browser = await chromium.launch()
let found = 0
for (const width of widths) {
    const context = await browser.newContext({viewport: {width, height: 900}, storageState: state})
    const page = await context.newPage()
    for (const path of paths) {
        await page.goto(new URL(path, base).href)
        await page.waitForTimeout(1500)
        const {off, rows} = await page.evaluate(check)
        const lines = [...rows.map((r) => `row   ${r}`), ...off.map((o) => `size  ${o}`)]
        if (lines.length) {
            found += lines.length
            console.log(`${width}px ${path}\n  ${[...new Set(lines)].join('\n  ')}`)
        }
    }
    await context.close()
}
await browser.close()
console.log(found ? `${found} to look at` : 'every row on one size, every control on its size')
