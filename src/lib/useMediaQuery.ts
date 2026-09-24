import {useCallback, useSyncExternalStore} from 'react'

/**
 * Subscribes to a media query and re-renders when it flips.
 *
 * ⚠️ `useSyncExternalStore`, not an effect. The value is read DURING RENDER
 * from the real source, so nothing paints at the wrong breakpoint first — a
 * responsive dialog built on an effect renders as a modal for a frame and
 * then becomes a sheet, which on a phone is a visible flash of the wrong
 * shape. It also avoids a `setState` in an effect.
 *
 * The server snapshot is `false`, i.e. the desktop branch. A phone corrects
 * it on hydration.
 */
export function useMediaQuery(query: string): boolean {
    const subscribe = useCallback(
        (onChange: () => void) => {
            const list = window.matchMedia(query)
            list.addEventListener("change", onChange)
            return () => list.removeEventListener("change", onChange)
        },
        [query],
    )

    return useSyncExternalStore(
        subscribe,
        () => window.matchMedia(query).matches,
        () => false,
    )
}

/** Below Tailwind's `md` (768px) — where a dialog stops being a modal. */
export const PHONE_QUERY = "(width < 48rem)"
