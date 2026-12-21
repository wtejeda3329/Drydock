import {useSyncExternalStore} from 'react'

/** Whether a media query matches, following it as the window changes. */
export const useMatches = (query: string) => useSyncExternalStore(
    (onChange) => {
        const list = window.matchMedia(query)
        list.addEventListener('change', onChange)
        return () => list.removeEventListener('change', onChange)
    },
    () => window.matchMedia(query).matches,
    () => false,
)
