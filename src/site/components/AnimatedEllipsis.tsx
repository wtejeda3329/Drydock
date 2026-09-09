/**
 * "Loading…" — three dots that appear one after another, hold, and clear, on a two-second loop (the Loading page's
 * hero title). Decorative: aria-hidden, so the accessible title stays "Loading". All three dots are always in the
 * DOM (only their opacity moves), so the title never reflows. Reduced motion: the three dots, still.
 */
export function AnimatedEllipsis() {
    return (
        <span aria-hidden className="dd-ellipsis">
            <span>.</span>
            <span>.</span>
            <span>.</span>
        </span>
    )
}
