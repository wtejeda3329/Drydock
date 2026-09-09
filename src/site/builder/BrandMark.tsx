import {cn} from '../../lib/cn'
import {fromDataUrl} from './logo'

/** The uploaded mark, inline so it inherits `currentColor` (set the color with a text-* class on it). */
export function BrandMark({logo, label, className}: {logo: string; label: string; className?: string}) {
    return (
        <span
            role="img"
            aria-label={label}
            className={cn('inline-flex shrink-0 [&>svg]:h-full [&>svg]:w-auto [&>svg]:max-w-full', className)}
            // The markup went through toBrandMark() on upload: scripts, handlers and external references are stripped.
            dangerouslySetInnerHTML={{__html: fromDataUrl(logo)}}
        />
    )
}
