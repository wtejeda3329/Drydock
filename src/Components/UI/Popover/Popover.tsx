import {type ComponentProps, forwardRef, type ReactElement, type ReactNode} from 'react'
import {Popover as BasePopover} from '@base-ui/react/popover'
import {XIcon} from '@phosphor-icons/react'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'
import {useTokenScope} from '../../../lib/tokenScope'
import {IconButton} from '../IconButton/IconButton'
import {MENU_SIDE_OFFSET, menuPopupMotion} from '../Selections/Menu'
import {TOOLTIP_DELAY} from '../Tooltip/Tooltip'

/**
 * Popover — a small panel that opens from a control and holds something to read or do: a short explanation with a
 * link, a quick setting, a filter form, a share sheet. Code-first (2026-12-18): no Figma set yet, so its `Matrix` story
 * is the reference until there is one.
 *
 * Built on Base UI Popover: the `trigger` gets `aria-expanded` and opens it on a click (or a hover with `openOnHover`),
 * focus moves into the panel and back to the trigger on close, and Escape or a click outside closes it. It is a
 * non-modal dialog: the page stays live behind it, and Tab moves through it and on. With a `title` it is named by it
 * (and the `description` describes it), and a × closes it; without one, give `aria-label`.
 *
 * The surface is a Menu's (`surface-primary-elevation-1` over `stroke-subtle`, `rounded-lg`, Mist Shadow md; `generic`
 * neutral), placed under its trigger with the Menu's 8 offset and the same enter / exit motion, flipping to stay on
 * screen. It portals into the nearest `[data-brand]`, so the tokens resolve. Its trigger keeps its hover look while it's
 * open (`trigger-open:`, every Drydock Button). A label that only names a control is a Tooltip; a list of choices is a
 * Menu; anything that needs the reader's whole attention is a Modal.
 */
export const popoverStyles = cva(
    [
        "relative flex max-w-[calc(100vw-2*var(--dd-space-md))] flex-col overflow-y-auto rounded-lg border text-text-primary mist-shadow-md outline-none",
        "px-md py-density-md gap-density-sm",
        menuPopupMotion,
    ],
    {
        variants: {
            size: {
                sm: "w-[280px]",
                md: "w-[360px]",
                lg: "w-[440px]",
                /** As wide as what it holds. */
                fit: "w-max",
            },
            generic: {
                false: "bg-surface-primary-elevation-1 border-stroke-subtle",
                true: "bg-surface-elevation-1 border-stroke-neutral-subtle",
            },
        },
        defaultVariants: {size: "md", generic: false},
    },
)

export type PopoverVariantProps = VariantProps<typeof popoverStyles>
export type PopoverSize = NonNullable<PopoverVariantProps["size"]>

export type PopoverProps = {
    /** The control that opens it. It must forward its ref and spread unknown props (every Drydock control does). */
    trigger: ReactElement
    /** The panel's content. */
    children?: ReactNode
    /** Title Case, `header-md-semibold`. Names the dialog, and adds a × that closes it. */
    title?: ReactNode
    /** Sentence case, under the title in `text-secondary`. Describes the dialog. */
    description?: ReactNode
    /** Its name when there's no `title`. */
    "aria-label"?: string
    /** Which side of the trigger it opens on. Default `bottom`; it flips when there's no room. */
    side?: "top" | "bottom" | "left" | "right"
    /** Where along that side. Default `start`. */
    align?: "start" | "center" | "end"
    /** Width: 280, 360 (default), 440, or as wide as its content. Never wider than the screen. */
    size?: PopoverSize
    /** Neutral surface, for internal tools and text-heavy pages. Default false. */
    generic?: boolean
    /** Open on hover as well as a click, for a preview (a person's card behind their name). */
    openOnHover?: boolean
    open?: boolean
    defaultOpen?: boolean
    onOpenChange?: (open: boolean) => void
    /** Leave out the × that a `title` brings. */
    hideClose?: boolean
    /** Extra classes for the panel. */
    className?: string
}

export function Popover({
    trigger,
    children,
    title,
    description,
    "aria-label": ariaLabel,
    side = "bottom",
    align = "start",
    size = "md",
    generic = false,
    openOnHover = false,
    open,
    defaultOpen,
    onOpenChange,
    hideClose = false,
    className,
}: PopoverProps) {
    const [container, triggerRef] = useTokenScope()
    return (
        <BasePopover.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange ? (next) => onOpenChange(next) : undefined}>
            <BasePopover.Trigger ref={triggerRef} render={trigger} openOnHover={openOnHover} delay={TOOLTIP_DELAY} />
            <BasePopover.Portal container={container}>
                <BasePopover.Positioner side={side} align={align} sideOffset={MENU_SIDE_OFFSET} collisionPadding={8} className="z-50 outline-none">
                    {/* Never taller than the room Base UI measures: a long panel scrolls inside itself. */}
                    <BasePopover.Popup aria-label={title ? undefined : ariaLabel} className={cn(popoverStyles({size, generic}), "max-h-(--available-height)", className)}>
                        {title && (
                            <div className="flex items-start gap-xs">
                                <div className="flex min-w-0 flex-1 flex-col gap-density-3xs">
                                    <BasePopover.Title className="header-md-semibold text-text-primary">
                                        {title}
                                    </BasePopover.Title>
                                    {description && <BasePopover.Description className="body-sm text-text-secondary">{description}</BasePopover.Description>}
                                </div>
                                {!hideClose && (
                                    <BasePopover.Close
                                        // The Modal's ×: a generic tertiary `sm` circle, pulled into the corner.
                                        render={<IconButton icon={XIcon} aria-label="Close" hierarchy="tertiary" circle size="sm" generic className="-me-xs -mt-xs" />}
                                    />
                                )}
                            </div>
                        )}
                        {!title && description && <BasePopover.Description className="body-sm text-text-secondary">{description}</BasePopover.Description>}
                        {children}
                    </BasePopover.Popup>
                </BasePopover.Positioner>
            </BasePopover.Portal>
        </BasePopover.Root>
    )
}

export type PopoverCardProps = Omit<ComponentProps<"div">, "title"> & Pick<PopoverProps, "title" | "description" | "size" | "generic" | "hideClose"> & {
    /** Called by the ×. Without it the × is drawn but does nothing (an exhibit). */
    onClose?: () => void
}

/**
 * PopoverCard — the panel alone, in the page, not portaled or positioned: for exhibits and documentation, as
 * `ModalCard` is for Modal. Its title is a plain heading; it isn't a dialog.
 */
export const PopoverCard = forwardRef<HTMLDivElement, PopoverCardProps>(
    ({title, description, size = "md", generic = false, hideClose = false, onClose, className, children, ...props}, ref) => (
        <div ref={ref} className={cn(popoverStyles({size, generic}), className)} {...props}>
            {title && (
                <div className="flex items-start gap-xs">
                    <div className="flex min-w-0 flex-1 flex-col gap-density-3xs">
                        <h2 className="header-md-semibold text-text-primary">{title}</h2>
                        {description && <p className="body-sm text-text-secondary">{description}</p>}
                    </div>
                    {!hideClose && <IconButton icon={XIcon} aria-label="Close" hierarchy="tertiary" circle size="sm" generic className="-me-xs -mt-xs" onClick={onClose} />}
                </div>
            )}
            {!title && description && <p className="body-sm text-text-secondary">{description}</p>}
            {children}
        </div>
    ),
)
PopoverCard.displayName = "PopoverCard"
