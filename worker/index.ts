/**
 * The site's Worker (wrangler.jsonc). Static assets serve themselves; this script runs only for `/package/*`
 * (`run_worker_first`) and on the daily cron. Both jobs post to PostHog from the server, so downloads are counted
 * even where a browser blocks scripts, and npm's own download count lands on the same dashboard. Without a
 * POSTHOG_KEY var the Worker just serves the asset. See docs: the analytics plan (2026-09-09).
 */
type Env = {
    ASSETS: {fetch: (request: Request) => Promise<Response>}
    POSTHOG_KEY?: string
    POSTHOG_HOST?: string
}
type Ctx = {waitUntil: (p: Promise<unknown>) => void}

const PACKAGE_NAME = 'drydock-design-system'

async function capture(env: Env, event: string, properties: Record<string, unknown>) {
    if (!env.POSTHOG_KEY) return
    const host = env.POSTHOG_HOST || 'https://us.i.posthog.com'
    try {
        await fetch(`${host}/i/v0/e/`, {
            method: 'POST',
            headers: {'content-type': 'application/json'},
            body: JSON.stringify({api_key: env.POSTHOG_KEY, event, distinct_id: 'drydock-worker', properties: {app: 'worker', $process_person_profile: false, ...properties}, timestamp: new Date().toISOString()}),
        })
    } catch {
        /* analytics never break a download */
    }
}

export default {
    async fetch(request: Request, env: Env, ctx: Ctx): Promise<Response> {
        const url = new URL(request.url)
        const response = await env.ASSETS.fetch(request)
        if (request.method === 'GET' && url.pathname.startsWith('/package/') && url.pathname.endsWith('.tgz') && response.ok) {
            const file = url.pathname.slice('/package/'.length)
            const version = file.match(/-(\d+\.\d+\.\d+[^/]*)\.tgz$/)?.[1] ?? 'latest'
            const ua = request.headers.get('user-agent') ?? ''
            const cf = (request as Request & {cf?: {country?: string}}).cf
            ctx.waitUntil(capture(env, 'package_downloaded', {
                file,
                version,
                latest_alias: file === `${PACKAGE_NAME}.tgz`,
                agent: /^npm\//i.test(ua) ? 'npm' : /mozilla/i.test(ua) ? 'browser' : 'other',
                country: cf?.country ?? 'unknown',
            }))
        }
        return response
    },

    async scheduled(_event: unknown, env: Env, ctx: Ctx): Promise<void> {
        ctx.waitUntil((async () => {
            const res = await fetch(`https://api.npmjs.org/downloads/point/last-day/${PACKAGE_NAME}`)
            if (!res.ok) return
            const data = (await res.json()) as {downloads?: number; start?: string}
            await capture(env, 'npm_downloads', {day: data.start ?? new Date().toISOString().slice(0, 10), count: data.downloads ?? 0})
        })())
    },
}
