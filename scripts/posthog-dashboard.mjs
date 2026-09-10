#!/usr/bin/env node
/**
 * Builds the "Launch" dashboard in PostHog from the analytics plan (section 7): nine panels over the site's events,
 * every one with the project's internal-traffic filter applied. Idempotent: an existing "Launch" dashboard is reused
 * and insights already on it (by name) are left alone, so re-running only adds what is missing.
 *
 *   node scripts/posthog-dashboard.mjs
 *
 * Needs POSTHOG_PERSONAL_API_KEY in .env (a personal key with insight + dashboard write scopes; never printed) and
 * optionally POSTHOG_APP_HOST (default https://us.posthog.com — the app API, not the ingestion host).
 */
import {readFileSync} from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const env = Object.fromEntries(readFileSync(path.join(root, '.env'), 'utf8').split('\n').filter((l) => l.includes('=') && !l.startsWith('#')).map((l) => { const i = l.indexOf('='); return [l.slice(0, i).trim(), l.slice(i + 1).trim()] }))
const KEY = process.env.POSTHOG_PERSONAL_API_KEY || env.POSTHOG_PERSONAL_API_KEY
if (!KEY) { console.error('POSTHOG_PERSONAL_API_KEY is not in .env'); process.exit(1) }
const HOST = process.env.POSTHOG_APP_HOST || env.POSTHOG_APP_HOST || 'https://us.posthog.com'

async function api(method, route, body) {
    const res = await fetch(`${HOST}/api${route}`, {method, headers: {authorization: `Bearer ${KEY}`, 'content-type': 'application/json'}, body: body ? JSON.stringify(body) : undefined})
    const text = await res.text()
    if (!res.ok) throw new Error(`${method} ${route} → ${res.status}: ${text.slice(0, 300)}`)
    return text ? JSON.parse(text) : null
}

const project = await api('GET', '/projects/@current/')
const P = `/projects/${project.id}`
console.log(`project: ${project.name} (${project.id})`)

// the dashboard
const dashboards = await api('GET', `${P}/dashboards/?limit=100`)
let dashboard = dashboards.results.find((d) => d.name === 'Launch' && !d.deleted)
if (!dashboard) { dashboard = await api('POST', `${P}/dashboards/`, {name: 'Launch', description: 'The site before and after real users: traffic, what gets read, the Builder funnel, exports and installs, the game, Storybook, errors, Web Vitals. Internal traffic filtered out.', pinned: true}); console.log('created dashboard Launch') } else console.log('dashboard Launch exists')
// (filtering the listing by dashboard id returns a server error on PostHog's side; match by name instead)
const existing = await api('GET', `${P}/insights/?limit=300&saved=true`)
const have = new Set(existing.results.filter((i) => !i.deleted && (i.dashboards ?? []).includes(dashboard.id)).map((i) => i.name))

// query helpers
const range = {date_from: '-30d'}
const ev = (event, extra = {}) => ({kind: 'EventsNode', event, name: event, ...extra})
const trends = (series, opts = {}) => ({kind: 'InsightVizNode', source: {kind: 'TrendsQuery', series, interval: opts.interval ?? 'day', dateRange: range, filterTestAccounts: true, ...(opts.breakdown ? {breakdownFilter: {breakdown: opts.breakdown, breakdown_type: 'event'}} : {}), trendsFilter: {display: opts.display ?? 'ActionsLineGraph', ...(opts.trends ?? {})}, ...(opts.properties ? {properties: opts.properties} : {})}})
const funnel = (series, opts = {}) => ({kind: 'InsightVizNode', source: {kind: 'FunnelsQuery', series, dateRange: range, filterTestAccounts: true, funnelsFilter: {funnelWindowInterval: opts.windowDays ?? 1, funnelWindowIntervalUnit: 'day', funnelOrderType: 'ordered'}, ...(opts.breakdown ? {breakdownFilter: {breakdown: opts.breakdown, breakdown_type: 'event'}} : {})}})
const prop = (key, value) => ({key, value, operator: 'exact', type: 'event'})

const panels = [
    {name: 'Visits and page views per day', description: 'Sessions and page views on the site (Storybook excluded).', query: trends([ev('$pageview', {math: 'unique_session', custom_name: 'Visits'}), ev('$pageview', {math: 'total', custom_name: 'Page views'})], {properties: [prop('app', 'site')]})},
    {name: 'Top pages by time on page', description: 'Average seconds on each route, from the page-leave events.', query: trends([ev('$pageleave', {math: 'avg', math_property: '$prev_pageview_duration', custom_name: 'Seconds on page'})], {display: 'ActionsTable', breakdown: '$prev_pageview_pathname', properties: [prop('app', 'site')]})},
    {name: 'Brand mix', description: 'Page views by the brand the site was in.', query: trends([ev('$pageview', {math: 'total'})], {display: 'ActionsBarValue', breakdown: 'brand', properties: [prop('app', 'site')]})},
    {name: 'Theme and density mix', description: 'Page views by theme.', query: trends([ev('$pageview', {math: 'total', custom_name: 'By theme'})], {display: 'ActionsBarValue', breakdown: 'theme', properties: [prop('app', 'site')]})},
    {name: 'Density mix', description: 'Page views by density.', query: trends([ev('$pageview', {math: 'total'})], {display: 'ActionsBarValue', breakdown: 'density', properties: [prop('app', 'site')]})},
    {name: 'Builder funnel', description: 'Opened → first change → exported, within a day.', query: funnel([ev('builder_opened'), ev('builder_changed'), ev('builder_exported')])},
    {name: 'Builder: add to site', description: 'Opened → first change → Add Brand to Site.', query: funnel([ev('builder_opened'), ev('builder_changed'), ev('builder_added_to_site')])},
    {name: 'Exports and installs', description: 'Builder exports, tarball downloads from the site, and npm downloads per day.', query: trends([ev('builder_exported', {math: 'total', custom_name: 'Exports'}), ev('package_downloaded', {math: 'total', custom_name: 'Tarball downloads'}), ev('npm_downloads', {math: 'sum', math_property: 'count', custom_name: 'npm downloads'})])},
    {name: 'Game funnel', description: 'Rules → started → won → iso nav downloaded.', query: funnel([ev('game_rules_viewed'), ev('game_started'), ev('game_won'), ev('iso_nav_downloaded')])},
    {name: 'Wrecks by stage', description: 'Where runs end.', query: trends([ev('game_wrecked', {math: 'total'})], {display: 'ActionsBarValue', breakdown: 'stage'})},
    {name: 'Storybook pages', description: 'Most opened Storybook pages.', query: trends([ev('$pageview', {math: 'total'})], {display: 'ActionsTable', breakdown: '$current_url', properties: [prop('app', 'storybook')]})},
    {name: 'Client errors', description: 'Uncaught errors by message.', query: trends([ev('client_error', {math: 'total'})], {display: 'ActionsTable', breakdown: 'message'})},
    {name: '404 paths', description: 'Addresses that reached the not-found page.', query: trends([ev('not_found_viewed', {math: 'total'})], {display: 'ActionsTable', breakdown: 'path'})},
    {name: 'Web Vitals', description: 'Average LCP, INP and CLS (LCP and INP in milliseconds).', query: trends([ev('$web_vitals', {math: 'avg', math_property: '$web_vitals_LCP_value', custom_name: 'LCP'}), ev('$web_vitals', {math: 'avg', math_property: '$web_vitals_INP_value', custom_name: 'INP'}), ev('$web_vitals', {math: 'avg', math_property: '$web_vitals_CLS_value', custom_name: 'CLS'})])},
]

for (const panel of panels) {
    if (have.has(panel.name)) { console.log(`  = ${panel.name}`); continue }
    await api('POST', `${P}/insights/`, {name: panel.name, description: panel.description, query: panel.query, dashboards: [dashboard.id], saved: true})
    console.log(`  + ${panel.name}`)
}
console.log(`\nLaunch dashboard: ${HOST}/project/${project.id}/dashboard/${dashboard.id}`)
