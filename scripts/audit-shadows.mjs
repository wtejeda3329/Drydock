// Sitewide audit: every element with a box-shadow whose shadow extends past an ancestor that clips (overflow other than
// visible) — the "hard edge" Tej caught on the tab bar, the snackbars and the chips. Run against a dev server:
//   ./node_modules/.bin/vite --port 5173 &   node scripts/audit-shadows.mjs [http://localhost:5173]
// Known, intentional hits: the Elevation page's surface stack (its own rounded clip) and the Navigation page's phone frames.

import {chromium} from 'playwright'
const PAGES = ['/', '/anchors/tokens', '/anchors/colors', '/anchors/typography', '/anchors/spacing', '/anchors/elevation', '/anchors/icons', '/components/buttons', '/components/navigation', '/components/tabs-toolbars', '/components/cards', '/components/text-fields', '/components/modals', '/components/accordions', '/components/menus', '/components/chips', '/components/notifications', '/components/loading', '/components/tooltips', '/playground']
const browser = await chromium.launch({channel: 'chrome', headless: true})
const page = await browser.newPage({viewport: {width: 1440, height: 900}})
let total = 0
for (const path of PAGES) {
    await page.goto((process.argv[2] || 'http://localhost:5173') + path, {waitUntil: 'networkidle'})
    await page.waitForTimeout(600)
    const findings = await page.evaluate(() => {
        const out = []
        const shadowExtent = bs => {
            // computed box-shadow: "rgba(..) x y blur spread[, ...]" ("inset" prefix for inner)
            let l = 0, r = 0, t = 0, b = 0
            for (const part of bs.split(/\),\s*/)) {
                if (/inset/.test(part)) continue
                const nums = (part.replace(/rgba?\([^)]*\)/, '').match(/-?[\d.]+px/g) || []).map(parseFloat)
                if (nums.length < 2) continue
                const [x, y, blur = 0, spread = 0] = nums
                l = Math.max(l, -x + blur + spread); r = Math.max(r, x + blur + spread); t = Math.max(t, -y + blur + spread); b = Math.max(b, y + blur + spread)
            }
            return {l, r, t, b}
        }
        const desc = el => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + '.' + String(el.className && el.className.baseVal !== undefined ? el.className.baseVal : el.className).split(' ').filter(Boolean).slice(0, 3).join('.')
        for (const el of document.querySelectorAll('*')) {
            const cs = getComputedStyle(el)
            if (cs.boxShadow === 'none' || cs.visibility === 'hidden' || cs.display === 'none') continue
            const ex = shadowExtent(cs.boxShadow)
            if (ex.l + ex.r + ex.t + ex.b === 0) continue
            const rect = el.getBoundingClientRect()
            if (rect.width === 0 || rect.height === 0) continue
            const sr = {l: rect.left - ex.l, r: rect.right + ex.r, t: rect.top - ex.t, b: rect.bottom + ex.b}
            let n = el.parentElement
            while (n && n !== document.body) {
                const ncs = getComputedStyle(n)
                const clipsX = ncs.overflowX !== 'visible', clipsY = ncs.overflowY !== 'visible'
                if (clipsX || clipsY) {
                    const nr = n.getBoundingClientRect()
                    const cut = []
                    if (clipsX && sr.l < nr.left - 1) cut.push('left ' + Math.round(nr.left - sr.l))
                    if (clipsX && sr.r > nr.right + 1) cut.push('right ' + Math.round(sr.r - nr.right))
                    if (clipsY && sr.t < nr.top - 1) cut.push('top ' + Math.round(nr.top - sr.t))
                    if (clipsY && sr.b > nr.bottom + 1) cut.push('bottom ' + Math.round(sr.b - nr.bottom))
                    if (cut.length) { out.push({el: desc(el), by: desc(n) + ' ov=' + ncs.overflowX + '/' + ncs.overflowY, cut: cut.join(', ')}); break }
                }
                n = n.parentElement
            }
        }
        // collapse duplicates (same element kind clipped by the same kind of ancestor)
        const seen = new Map()
        for (const f of out) { const k = f.el + '|' + f.by; if (!seen.has(k)) seen.set(k, {...f, n: 0}); seen.get(k).n++ }
        return [...seen.values()]
    })
    total += findings.length
    console.log(path, findings.length ? '' : 'clean')
    for (const f of findings) console.log('   ', f.n + '×', f.el, '← clipped by', f.by, '|', f.cut)
}
console.log('TOTAL', total)
await browser.close()
