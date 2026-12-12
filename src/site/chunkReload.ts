/**
 * Recovering from a page whose code didn't arrive. Every page, hero and the Builder is a chunk fetched on demand, so
 * a flaky connection, or a deploy while the tab is open (the old chunk's file is gone), fails that import. A browser
 * keeps a failed module import failed for the rest of the document, so the cure is a reload, once: the reload is
 * remembered for a minute in sessionStorage, and a chunk that fails again inside that minute leaves the page to
 * `PageErrorBoundary`, which shows the site's error banner with a Reload action instead of reloading in a loop.
 */

const KEY = 'drydock-chunk-reload'
const GUARD_MS = 60_000

let reloading = false
/** Fetches started only in case they're needed (a tab hovered, the browser idle): their failure reloads nothing. */
let speculative = 0
let lastFailure = 0

/** Reload the page, unless this tab already did for a failed chunk in the last minute. True when it reloads. */
export function reloadOnce(): boolean {
    if (reloading) return true
    try {
        const last = Number(sessionStorage.getItem(KEY))
        if (last && Date.now() - last < GUARD_MS) return false
        sessionStorage.setItem(KEY, String(Date.now()))
    } catch {
        return false // no sessionStorage, no guard: never reload on our own
    }
    reloading = true
    location.reload()
    return true
}

/** A reload is under way: whatever failed is about to be replaced, so show nothing for it. */
export const isReloading = () => reloading

/** An error from a chunk that didn't load (each engine words it its own way), or one that came right after Vite said so. */
export function isChunkError(error: unknown) {
    const message = error instanceof Error ? error.message : String(error)
    return /dynamically imported module|Importing a module script failed|Unable to preload CSS/i.test(message) || Date.now() - lastFailure < 10_000
}

/** Run a speculative fetch (a preload): if it fails, the page reloads only once something actually needs that chunk. */
export function speculate(fetch: () => Promise<unknown>) {
    speculative++
    fetch().catch(() => {}).finally(() => speculative--)
}

/**
 * Vite's own signal for a dynamic import that failed in the built site (`vite:preloadError`): reload once, unless the
 * import was only a preload (the page it belongs to may never be opened; when it is, the boundary reloads then).
 */
export function installChunkReload() {
    window.addEventListener('vite:preloadError', () => {
        lastFailure = Date.now()
        if (!speculative) reloadOnce()
    })
}
