/**
 * The site's Worker (wrangler.jsonc). It runs first for `/package/*` (`run_worker_first`) and on the daily cron;
 * everything else is served straight from the assets layer. (It ran first for `/assets/*` and `/storybook/*` too until
 * the 2026-12-17 security pass: see wrangler.jsonc.)
 *
 * Its first job is to say "not found" for a file that isn't there. The assets layer used to answer every unknown path
 * with the SPA's index.html and a 200, which was right for a route and wrong for a file: after a deploy, a tab still
 * open on the old build lazy-imports a hashed chunk that no longer exists, gets HTML where a module should be, and the
 * page goes blank. So a path whose last segment has an extension other than .html that comes back as HTML is answered
 * 404, and the app's own error handling takes it from there. Since 2026-12-17 every route is its own prerendered file
 * and an unknown address gets 404.html with a 404 (wrangler.jsonc: not_found_handling "404-page"), so a missing chunk
 * is already a 404 there; the check stays for /package/*, and as the guard should the SPA fallback ever come back.
 *
 * Its second job is analytics: it posts `package_downloaded` as it serves a real tarball and `npm_downloads` from the
 * cron, from the server, so downloads are counted even where a browser blocks scripts and npm's own count lands on the
 * same dashboard. Without a POSTHOG_KEY var it posts nothing. See docs: the analytics plan (2026-09-09).
 */
type Env = {
    ASSETS: {fetch: (request: Request) => Promise<Response>}
    POSTHOG_KEY?: string
    POSTHOG_HOST?: string
}
type Ctx = {waitUntil: (p: Promise<unknown>) => void}

const PACKAGE_NAME = 'drydock-design-system'

/** One event to PostHog. `$geoip_disable`: the request comes from Cloudflare, so PostHog would place it where the
 * data centre is; the country we send is the visitor's, from `cf`. */
async function capture(env: Env, event: string, properties: Record<string, unknown>) {
    if (!env.POSTHOG_KEY) return
    const host = env.POSTHOG_HOST || 'https://us.i.posthog.com'
    try {
        await fetch(`${host}/i/v0/e/`, {
            method: 'POST',
            headers: {'content-type': 'application/json'},
            body: JSON.stringify({api_key: env.POSTHOG_KEY, event, distinct_id: 'drydock-worker', properties: {app: 'worker', $process_person_profile: false, $geoip_disable: true, ...properties}, timestamp: new Date().toISOString()}),
        })
    } catch {
        /* analytics never break a download */
    }
}

/** The last path segment's extension, lower-cased: `js` for `/assets/index-abc.js`, '' for a route or a folder. */
function extension(pathname: string): string {
    const last = pathname.slice(pathname.lastIndexOf('/') + 1)
    const dot = last.lastIndexOf('.')
    return dot > 0 ? last.slice(dot + 1).toLowerCase() : ''
}

const isHtml = (response: Response) => (response.headers.get('content-type') ?? '').toLowerCase().startsWith('text/html')

export default {
    async fetch(request: Request, env: Env, ctx: Ctx): Promise<Response> {
        const url = new URL(request.url)
        const response = await env.ASSETS.fetch(request)
        const ext = extension(url.pathname)

        // A file that isn't there got the SPA's index.html: say so. A route (no extension) keeps the fallback.
        if (ext && ext !== 'html' && ext !== 'htm' && response.ok && isHtml(response)) {
            await response.body?.cancel()
            return new Response('Not found', {status: 404, headers: {'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store'}})
        }

        // A real tarball, by its content type: the assets layer sends none for .tgz (or a binary one), never HTML,
        // and a missing one was answered above.
        if (request.method === 'GET' && url.pathname.startsWith('/package/') && ext === 'tgz' && response.ok && !isHtml(response)) {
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
