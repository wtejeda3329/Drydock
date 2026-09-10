import {useEffect} from 'react'

const SITE = 'Drydock Design System'

/** Sets the document title for a page: "Buttons · Components · Drydock"; no argument restores the site title. */
export function usePageTitle(...parts: (string | undefined)[]) {
    const title = parts.filter(Boolean).length ? `${parts.filter(Boolean).join(' · ')} · Drydock` : SITE
    useEffect(() => {
        document.title = title
        return () => { document.title = SITE }
    }, [title])
}
