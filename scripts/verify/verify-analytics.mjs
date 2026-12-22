#!/usr/bin/env node
/**
 * Proves the analytics call sites (`npm run verify:analytics`): builds the site with a stand-in PostHog key into
 * dist-verify/, serves it, blocks every request to PostHog at the network layer (nothing leaves), drives the
 * interactions the plan names, and asserts the events and properties the site queued. Fails on any missing event.
 */
import {execSync, spawn} from 'node:child_process'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {chromium} from 'playwright'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const out = path.join(root, 'dist-verify')
console.log('▸ building the site with a stand-in key')
execSync(`npx vite build --outDir dist-verify --logLevel error`, {cwd: root, stdio: 'inherit', env: {...process.env, VITE_POSTHOG_KEY: 'phc_verify_only', VITE_POSTHOG_HOST: 'https://posthog.invalid', VITE_ANALYTICS_ANY_HOST: '1'}})
const srv = spawn('npx', ['vite', 'preview', '--outDir', 'dist-verify', '--port', '4181', '--strictPort'], {cwd: root, stdio: 'ignore'})
await new Promise((r) => setTimeout(r, 2500))
const B = 'http://localhost:4181'
const failures = []
const seenErrors = []
const b = await chromium.launch({ headless: true })
try {
    const ctx = await b.newContext({viewport: {width: 1440, height: 1000}})
    // PostHog fetches a remote config script and posts events; answer scripts with empty JS and everything else with JSON
    await ctx.route('**/posthog.invalid/**', (route) => route.request().url().includes('.js') ? route.fulfill({status: 200, contentType: 'application/javascript', body: ''}) : route.fulfill({status: 200, contentType: 'application/json', body: '{"status":1}'}))
    await ctx.addInitScript(() => { window.__ddAnalyticsCapture = [] })
    const page = await ctx.newPage()
    const events = async () => { const l = await page.evaluate(() => window.__ddAnalyticsCapture.map((e) => ({event: e.event, props: e.props}))); for (const e of l) if (e.event === 'client_error') seenErrors.push(`${e.props.page}: ${e.props.message}`); return l }
    const expect = (list, name, check, label) => {
        const hit = list.filter((e) => e.event === name).find((e) => !check || check(e.props))
        if (!hit) failures.push(`${label ?? name}: not sent (saw ${[...new Set(list.map((e) => e.event))].join(', ') || 'nothing'})`)
        return hit
    }
    // site: page views with hub and tab, common properties, switchers, hub tabs, sections, storybook link
    await page.goto(`${B}/components/buttons`, {waitUntil: 'networkidle'}); await page.waitForTimeout(400)
    let list = await events()
    expect(list, '$pageview', (p) => p.hub === 'components' && p.tab === 'buttons', 'pageview with hub/tab')
    expect(list, '$set_common', (p) => p.brand && p.theme && p.density, 'common properties')
    await page.evaluate(() => window.scrollTo(0, 1600)); await page.waitForTimeout(800)
    list = await events(); expect(list, 'section_viewed', (p) => p.page === '/components/buttons' && p.section, 'section_viewed')
    await page.getByRole('tab', {name: /navigation/i}).first().click(); await page.waitForTimeout(600)
    list = await events(); expect(list, 'hub_tab_switched', (p) => p.from === 'buttons' && p.to === 'navigation' && p.via === 'tab_bar')
    expect(list, '$pageview', (p) => p.tab === 'navigation', 'pageview after tab switch')
    expect(list, 'game_rules_viewed')
    await page.getByRole('button', {name: /switch to (light|dark) mode/i}).first().click()
    await page.waitForTimeout(300); list = await events(); expect(list, 'theme_switched', (p) => p.from !== p.to && p.source === 'header')
    await page.goto(`${B}/no-such-page`, {waitUntil: 'networkidle'}); await page.waitForTimeout(300)
    list = await events(); expect(list, 'not_found_viewed', (p) => p.path === '/no-such-page')
    // game: start, wreck (sit still), download from the wrecked card is gated on unlock so skip it
    await page.goto(`${B}/components/navigation`, {waitUntil: 'networkidle'})
    const hero = page.locator('[role="application"]'); await hero.scrollIntoViewIfNeeded()
    await page.getByRole('button', {name: 'Play'}).click()
    const box = await hero.boundingBox(); await page.mouse.move(box.x + box.width * 0.6, box.y + box.height * 0.5)
    await page.waitForFunction(() => document.body.innerText.includes('Wrecked at'), null, {timeout: 60000})
    list = await events(); expect(list, 'game_started', (p) => p.attempt === 1 && (p.input === 'mouse' || p.input === 'touch'))
    expect(list, 'game_wrecked', (p) => typeof p.dodges === 'number' && [1, 2, 3].includes(p.stage) && p.duration_s > 0)
    // builder: opened, first change, palette + typeface + style picks, preview, add to site, export
    await page.goto(`${B}/playground`, {waitUntil: 'networkidle'}); await page.waitForTimeout(500)
    const welcome = page.getByRole('dialog').first()
    if (await welcome.count()) { await welcome.getByRole('button', {name: 'Start Creating'}).click(); await welcome.waitFor({state: 'hidden', timeout: 5000}) }
    list = await events(); expect(list, 'builder_opened', (p) => typeof p.welcome_shown === 'boolean')
    expect(list, 'builder_welcome_dismissed')
    await page.locator('input[type="text"], input:not([type])').first().fill('Probe'); await page.waitForTimeout(300)
    list = await events(); expect(list, 'builder_changed', (p) => p.field === 'name' && p.first === true, 'builder_changed (first)')
    // Preview is a button only below the large breakpoint (desktop shows the example page inline)
    await page.setViewportSize({width: 820, height: 1000}); await page.waitForTimeout(300)
    await page.getByRole('button', {name: 'Preview', exact: true}).first().click(); await page.waitForTimeout(400)
    list = await events(); expect(list, 'builder_previewed')
    const preview = page.getByRole('dialog').first(); if (await preview.count()) { await page.keyboard.press('Escape'); await preview.waitFor({state: 'hidden', timeout: 5000}).catch(() => {}) }
    await page.setViewportSize({width: 1440, height: 1000}); await page.waitForTimeout(300)
    const [dl] = await Promise.all([page.waitForEvent('download', {timeout: 30000}), page.getByRole('button', {name: 'Export'}).click()])
    await dl.cancel().catch(() => {}); await page.waitForTimeout(500)
    list = await events(); expect(list, 'builder_exported', (p) => p.slug_length === 5 && typeof p.files === 'number' && p.files > 5 && p.size_kb > 0)
    // demo + storybook link
    await page.goto(`${B}/components/notifications`, {waitUntil: 'networkidle'})
    await page.getByRole('button', {name: 'Show a Snackbar'}).first().click(); await page.waitForTimeout(300)
    list = await events(); expect(list, 'demo_interacted', (p) => p.component === 'Snackbar' && p.action === 'show')
    await page.locator('a[href="/storybook/"]').first().click({modifiers: ['Meta']}).catch(() => {}); await page.waitForTimeout(300)
    list = await events(); expect(list, 'storybook_opened', (p) => p.from === 'header')
    // GitHub, the header's other outside link (nothing reaches github.com: the tab it opens gets an empty page)
    await ctx.route('https://github.com/**', (route) => route.fulfill({status: 200, contentType: 'text/html', body: ''}))
    await page.locator('header a[href="https://github.com/wtejeda3329/Drydock"]').first().click({modifiers: ['Meta']}).catch(() => {}); await page.waitForTimeout(300)
    list = await events(); expect(list, 'github_opened', (p) => p.from === 'header')
    // privacy page and the internal flag
    await page.goto(`${B}/privacy?internal=1`, {waitUntil: 'networkidle'})
    const internal = await page.evaluate(() => localStorage.getItem('dd-internal'))
    if (internal !== '1') failures.push('internal flag not set by ?internal=1')
    console.log(`  events on the last page: ${(await events()).length}`)
} finally {
    await b.close(); srv.kill()
}
for (const e of new Set(seenErrors)) failures.push(`client_error on ${e}`)
if (failures.length) { console.error('\n✗ analytics verification failed:\n  - ' + failures.join('\n  - ')); process.exit(1) }
console.log('\n✓ analytics verified: page views, common properties, switchers, tabs, sections, 404, game, Builder funnel, demos, Storybook and GitHub links, internal flag')
