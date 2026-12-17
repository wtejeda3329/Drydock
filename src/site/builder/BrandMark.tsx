import {useId, useMemo} from 'react'
import {cn} from '../../lib/cn'
import {fromDataUrl, recheckLogo} from './logo'

/** The uploaded mark, inline so it inherits `currentColor` (set the color with a text-* class on it). */
export function BrandMark({logo, label, className}: {logo: string; label: string; className?: string}) {
    // Cleaned on upload (toBrandMark) and on load (normalizeState), and once more here, where it becomes markup, so a
    // path into the state that skips both still can't put a script on the page.
    // Each copy on the page gets its own ids: they were the same in every copy, so below lg (where the sample page's copy
    // is first in the page and hidden) the panel's copy took its clip paths, masks and filters from the hidden one and
    // drew as a flat block (round 3). The cleaner's ids are all `dd-mark-<n>`, so the prefix is all that changes.
    const scope = useId().replace(/[^A-Za-z0-9]/g, '')
    const markup = useMemo(() => {
        const clean = recheckLogo(logo)
        return clean ? fromDataUrl(clean).replace(/dd-mark-(?=\d)/g, `dd-mark-${scope}-`) : ''
    }, [logo, scope])
    return (
        <span
            role="img"
            aria-label={label}
            className={cn('inline-flex shrink-0 [&>svg]:h-full [&>svg]:w-auto [&>svg]:max-w-full', className)}
            dangerouslySetInnerHTML={{__html: markup}}
        />
    )
}
