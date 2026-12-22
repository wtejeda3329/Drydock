/**
 * Link-preview pictures (og:image / twitter:image), one per page of drydock.design (2026-12-21). Every page shared
 * og.png until now, so a link to Buttons or to a usage guide showed the home page's picture in Slack, iMessage, LinkedIn
 * and a search result's thumbnail.
 *
 * Made by scripts/prerender-site.mjs, in the Chromium it already has open on each page, so a picture can't fall out of
 * step with its page: the site's own stylesheet, faces and tokens (Drydock brand, dark, the site's default), nothing
 * drawn by hand. 1200 × 630, the size every link preview takes. The home page keeps og.png (public/og.png, a shot
 * of its own hero, the words beside the exploded view of the four layers).
 *
 * A hub page shows its own hero (its title card and graphic, as the page shows them) under the Drydock wordmark, and
 * the Builder its own first screen (the maintainer's pick "Page Hero", 2026-12-21, over a title card on every page). A
 * page without a hero (Privacy, /docs, the usage guides, Storybook) gets the title card: the hub name small in the
 * accent face, the page's name large, whole sentences under it, the page's own icon, the wordmark and drydock.design.
 */
import {mkdirSync, readFileSync} from 'node:fs'
import path from 'node:path'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'

export const OG_WIDTH = 1200
export const OG_HEIGHT = 630

/** Where a page's picture is served: /og/components/buttons.png for /components/buttons, /og/docs.png for /docs. */
export const ogPath = (routePath) => `/og${routePath}.png`

/** A Phosphor icon (the component, as hubs.ts names it) as markup, in the Light weight the site's tabs use. */
export const iconMarkup = (Icon) => (Icon ? renderToStaticMarkup(createElement(Icon, {weight: 'light', size: 256})) : '')

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** Puts `html` on a 1200 × 630 stage over the page and takes the picture; the page itself is left as it was. The stage
    sits in <body>, so its tokens are <html>'s (the site's default brand and theme), even on the Builder, whose page is
    in the brand being built. A card's copy is fitted to its box, never cut: a long title steps down until it takes two
    lines at most; then, until the title and the sentences under it fit, the title steps down (to 84), the sentences
    (to 20), and the title again (to 40). Copy that still doesn't fit fails the build: give the card a shorter line. */
async function shoot(page, file, html) {
    await page.evaluate(({w, h, html}) => {
        window.scrollTo(0, 0)
        const stage = document.createElement('div')
        stage.id = 'og-stage'
        stage.setAttribute('aria-hidden', 'true')
        stage.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;z-index:2147483647;overflow:hidden;background:var(--dd-surface-primary-elevation-1)`
        stage.innerHTML = html
        document.body.appendChild(stage)
    }, {w: OG_WIDTH, h: OG_HEIGHT, html})
    await page.evaluate(async () => {
        await Promise.all([...document.querySelectorAll('#og-stage img')].map((img) => img.decode()))
        await document.fonts.ready
        const box = document.querySelector('#og-stage [data-og-copy]'), title = box?.querySelector('[data-og-title]'), lede = box?.querySelector('[data-og-lede]')
        if (!box || !title) return null
        const lines = (el) => Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight))
        const tooWide = () => title.scrollWidth > title.clientWidth + 1 || (lede && lede.scrollWidth > lede.clientWidth + 1)
        let size = parseFloat(getComputedStyle(title).fontSize)
        while (size > 40 && (tooWide() || lines(title) > 2)) title.style.fontSize = `${size -= 4}px`
        const gap = parseFloat(getComputedStyle(box).rowGap) || 0
        const fits = () => !tooWide() && title.offsetHeight + (lede ? gap + lede.offsetHeight : 0) <= box.clientHeight
        while (size > 84 && !fits()) title.style.fontSize = `${size -= 4}px`
        let ledeSize = lede ? parseFloat(getComputedStyle(lede).fontSize) : 0
        while (lede && ledeSize > 20 && !fits()) {
            lede.style.fontSize = `${ledeSize -= 2}px`
            lede.style.lineHeight = '1.35'
        }
        while (size > 40 && !fits()) title.style.fontSize = `${size -= 4}px`
        return fits() ? null : title.textContent
    }).then((overflow) => {
        if (overflow) throw new Error(`the link-preview card for "${overflow}" doesn't fit its copy even at the smallest type: give it a shorter line (scripts/og-images.mjs)`)
    })
    mkdirSync(path.dirname(file), {recursive: true})
    await page.screenshot({path: file, clip: {x: 0, y: 0, width: OG_WIDTH, height: OG_HEIGHT}, animations: 'disabled'})
    await page.evaluate(() => document.getElementById('og-stage')?.remove())
}

/** The wordmark: `{logo}` is DrydockLogo's lettering as markup, read from its source. It was read off the home page's
    hero until the hero stopped showing it beside its `<h1>` (the "Into the Dry Dock" hero, 2026-12-21). */
export async function readWordmark() {
    const source = readFileSync(new URL('../src/Components/Brand/DrydockLogo.tsx', import.meta.url), 'utf8')
    const d = source.match(/viewBox="0 0 900 212"[^>]*>\s*<path d="([^"]+)" fill="currentColor"\s*\/>/)?.[1]
    if (!d) throw new Error('no wordmark found in src/Components/Brand/DrydockLogo.tsx: update readWordmark in scripts/og-images.mjs')
    return {logo: `<svg viewBox="0 0 900 212" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="${d}" fill="currentColor"/></svg>`}
}

const wordmark = (brand, width) => `<div style="width:${width}px;color:var(--dd-primary-contrast);line-height:0">${brand.logo.replace(/<svg\b/, '<svg style="width:100%;height:auto;display:block"')}</div>`

/** The title card: `eyebrow` (the hub's name) small in the accent face, `title` large and `lede` (whole sentences, never
    cut) under it, centred in the room above the wordmark, the page's `icon` beside them, the wordmark and the address
    along the bottom. */
export async function titleCard(page, file, {brand, eyebrow, title, lede, icon}) {
    const html = `
<style>
  #og-stage .og-icon svg { width: 260px; height: 260px; display: block }
  /* Neither gives way to the box, so the fitting measures what they need (scripts/og-images.mjs, shoot). */
  #og-stage [data-og-copy] > * { flex-shrink: 0 }
</style>
<div style="position:absolute;inset:32px;border-radius:var(--dd-corner-lg);background:var(--dd-surface-primary-elevation-2);overflow:hidden">
  ${eyebrow ? `<span class="accent-3xl" style="position:absolute;top:26px;right:48px;color:var(--dd-primary-contrast)">${esc(eyebrow)}</span>` : ''}
  <div data-og-copy style="position:absolute;left:72px;top:76px;bottom:150px;width:${icon ? 690 : 990}px;display:flex;flex-direction:column;justify-content:center;gap:24px">
    <div data-og-title class="display-9xl-bold" style="color:var(--dd-text-secondary);font-size:124px;line-height:1">${esc(title)}</div>
    ${lede ? `<p data-og-lede class="header-3xl" style="margin:0;color:var(--dd-text-secondary)">${esc(lede)}</p>` : ''}
  </div>
  ${icon ? `<div class="og-icon" style="position:absolute;right:88px;top:76px;bottom:150px;display:flex;align-items:center;color:var(--dd-primary-ink)">${icon}</div>` : ''}
  <div style="position:absolute;left:72px;right:72px;bottom:52px;display:flex;align-items:flex-end;justify-content:space-between">
    ${wordmark(brand, 210)}
    <span class="body-xl" style="color:var(--dd-text-tertiary)">drydock.design</span>
  </div>
</div>`
    await shoot(page, file, html)
}

/** The page's own hero (the <section> its <h1> sits in), as the page shows it, under the wordmark. The window grows to
    hold the whole hero first, so it's taken where it stands, scrolled to the top: scrolled to, a tall hero (Design
    Tokens) slid under the sticky tabs. */
export async function heroCard(page, file, {brand}) {
    const rect = () => page.evaluate(() => {
        const r = document.querySelector('h1')?.closest('section')?.getBoundingClientRect()
        return r && {x: r.x, y: r.y, width: r.width, height: r.height}
    })
    await page.evaluate(() => window.scrollTo(0, 0))
    let box = await rect()
    if (!box) throw new Error(`${page.url()}: no hero <section> around the <h1> (scripts/og-images.mjs)`)
    const viewport = page.viewportSize()
    if (box.y + box.height > viewport.height) {
        await page.setViewportSize({width: viewport.width, height: Math.ceil(box.y + box.height) + 24})
        await page.waitForTimeout(300)
        box = await rect()
    }
    const shot = await page.screenshot({clip: box, animations: 'disabled'})
    await page.setViewportSize(viewport)
    // The hero at its own size where it fits (1076 wide on a 1440 window), smaller where it's tall (Design Tokens).
    const room = {w: OG_WIDTH - 2 * 48, h: OG_HEIGHT - 128 - 40}
    const scale = Math.min(1, room.w / box.width, room.h / box.height)
    const w = Math.round(box.width * scale), h = Math.round(box.height * scale)
    const html = `
<div style="position:absolute;left:62px;right:62px;top:40px;height:56px;display:flex;align-items:center;justify-content:space-between">
  ${wordmark(brand, 190)}
  <span class="body-xl" style="color:var(--dd-text-tertiary)">drydock.design</span>
</div>
<img src="data:image/png;base64,${shot.toString('base64')}" alt="" style="position:absolute;left:${Math.round((OG_WIDTH - w) / 2)}px;top:${128 + Math.round((room.h - h) / 2)}px;width:${w}px;height:${h}px">`
    await shoot(page, file, html)
}

/** The Builder as it opens, its welcome dialogue closed: the window's top 1440 × 756 (the preview's own shape), scaled
    to 1200 × 630. */
export async function screenCard(page, file) {
    await page.keyboard.press('Escape')
    await page.waitForFunction(() => !document.querySelector('[role="dialog"]'))
    await page.waitForTimeout(400)
    const shot = await page.screenshot({clip: {x: 0, y: 0, width: 1440, height: 756}, animations: 'disabled'})
    await shoot(page, file, `<img src="data:image/png;base64,${shot.toString('base64')}" alt="" style="position:absolute;inset:0;width:100%;height:100%">`)
}

/** Width and height of a PNG, from its header. */
export function pngSize(file) {
    const b = readFileSync(file)
    if (b.toString('ascii', 1, 4) !== 'PNG') throw new Error(`${file} is not a PNG`)
    return {width: b.readUInt32BE(16), height: b.readUInt32BE(20)}
}
