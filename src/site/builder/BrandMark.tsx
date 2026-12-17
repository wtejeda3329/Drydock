import {useMemo} from 'react'
import {cn} from '../../lib/cn'
import {fromDataUrl, recheckLogo} from './logo'

/** The uploaded mark, inline so it inherits `currentColor` (set the color with a text-* class on it). */
export function BrandMark({logo, label, className}: {logo: string; label: string; className?: string}) {
    // Cleaned on upload (toBrandMark) and on load (normalizeState), and once more here, where it becomes markup, so a
    // path into the state that skips both still can't put a script on the page.
    const markup = useMemo(() => {
        const clean = recheckLogo(logo)
        return clean ? fromDataUrl(clean) : ''
    }, [logo])
    return (
        <span
            role="img"
            aria-label={label}
            className={cn('inline-flex shrink-0 [&>svg]:h-full [&>svg]:w-auto [&>svg]:max-w-full', className)}
            dangerouslySetInnerHTML={{__html: markup}}
        />
    )
}
