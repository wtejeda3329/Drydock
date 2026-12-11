import {type ComponentProps, cloneElement, forwardRef, isValidElement, type ReactElement} from 'react'
import {ArrowSquareOutIcon} from '@phosphor-icons/react'
import {cn} from '../../../lib/cn'

/**
 * TextLink — a link inside a run of prose. Not a button, not a nav item: the
 * thing a sentence does when it points somewhere.
 *
 * It is DOTTED, not solid (Tej, 2026-09-21). A solid underline under body
 * copy competes with the copy; a dotted rule reads as an aside you may
 * follow, and it goes solid on hover so the affordance sharpens exactly when
 * you are aiming at it.
 *
 * `newTab` is the other half of the same rule: a link that opens a new tab
 * SAYS SO, inline, with an ArrowSquareOut.
 *
 * ⚠️ The mark is bound to the last word with a NON-BREAKING SPACE, so it can
 * never wrap onto a line by itself — an arrow alone on a new line reads as a
 * rendering fault. And the reason is spelled out for a screen reader, which
 * cannot see an arrow.
 *
 * ⚠️ It renders a plain `<a>`, and takes `render` for a router's own link
 * (`render={<Link to="/about" />}`), the same escape hatch `Button` uses.
 * Drydock does not depend on a router and should not pick one for a product.
 */
export const textLinkStyles = [
    "text-text-link underline decoration-dotted decoration-1 underline-offset-4",
    "transition-colors duration-300",
    "hover:text-text-primary hover:decoration-solid",
    // Pressed (src/styles/base.css): the solid underline thickens, one step past hover.
    "pressable pressed:duration-100 pressed:text-text-primary pressed:decoration-solid pressed:decoration-2",
    "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-ink focus-visible:rounded-xs",
]

/** ⚠️ A real NBSP, not a space. This is the whole reason the mark cannot be
    stranded on its own line. */
const NBSP = " "

function NewTabMark() {
    return (
        <>
            {NBSP}
            <ArrowSquareOutIcon size={16} weight="regular" aria-hidden className="inline-block align-[-0.15em]" />
            <span className="sr-only"> (opens in a new tab)</span>
        </>
    )
}

export type TextLinkProps = ComponentProps<"a"> & {
    /**
     * Opens a new tab AND draws the mark that says so. The two go together —
     * `target="_blank"` without the mark is the thing people complain about.
     */
    newTab?: boolean
    /** Render as somebody else's link, e.g. `render={<Link to="/about" />}`. */
    render?: ReactElement
}

export const TextLink = forwardRef<HTMLAnchorElement, TextLinkProps>(
    ({newTab = false, render, className, children, ...props}, ref) => {
        const content = (
            <>
                {children}
                {newTab && <NewTabMark />}
            </>
        )
        const shared = {
            // ⚠️ `noopener` is not optional on a new tab: without it the page
            // you opened can reach back through `window.opener`.
            ...(newTab ? {target: "_blank", rel: "noopener noreferrer"} : {}),
            ...props,
        }
        if (isValidElement(render)) {
            const given = render.props as Record<string, unknown>
            return cloneElement(
                render as ReactElement<Record<string, unknown>>,
                // ⚠️ The forwarded ref is NOT injected here. A `render`
                // element belongs to the caller, and so does its ref —
                // `render={<Link ref={mine} to="/x" />}` already works, and
                // overwriting it would take away the one they set. The ref
                // is honoured on the plain `<a>` below, which is the element
                // this component actually owns.
                {
                    ...shared,
                    className: cn(textLinkStyles, given.className as string | undefined, className),
                    children: content,
                },
            )
        }
        return (
            <a ref={ref} className={cn(textLinkStyles, className)} {...shared}>
                {content}
            </a>
        )
    },
)
TextLink.displayName = "TextLink"
