import {Children, type ComponentProps, forwardRef, Fragment, isValidElement, type ReactElement, type ReactNode} from 'react'
import {CaretRightIcon} from '@phosphor-icons/react'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'
import {RenderAs} from '../../../lib/renderAs'

/**
 * Breadcrumbs — where a page sits in its hierarchy, each level a link back up: Settings › Billing › Invoices. Code-first
 * (2026-12-18): no Figma set yet, so its `Matrix` story is the reference until there is one.
 *
 * Base UI has no breadcrumb, so it is the WAI-ARIA APG Breadcrumb pattern: a `nav` landmark named "Breadcrumb", an
 * ordered list of links, the current page last with `aria-current="page"` (not a link: you're on it), and the
 * separators drawn as Light carets hidden from assistive tech, so a screen reader hears a list of levels.
 *
 * Links are `text-secondary`, stepping to `text-primary` with a solid underline on hover and a thicker one held (as a
 * TextLink's); the current page is `text-primary` at medium weight. Under a finger each link is 44 tall
 * (`pointer-coarse:min-h-11`). A long trail wraps onto a second line rather than cutting a level off. `render` swaps an
 * item's anchor for a router link, as the nav items' does.
 */
export const breadcrumbLinkStyles = cva(
    [
        "inline-flex items-center gap-2xs rounded-xs underline-offset-4 decoration-1 transition-[color,text-decoration-color] duration-300",
        "hover:text-text-primary hover:underline",
        "pressable pressed:duration-100 pressed:text-text-primary pressed:underline pressed:decoration-2",
        "outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-ink",
        "pointer-coarse:min-h-11",
    ],
    {
        variants: {
            current: {
                false: "cursor-pointer text-text-secondary",
                true: "text-text-primary",
            },
        },
        defaultVariants: {current: false},
    },
)

const breadcrumbsStyles = cva(["flex flex-wrap items-center gap-x-2xs gap-y-density-3xs"], {
    variants: {
        size: {
            sm: "body-sm",
            md: "body-md",
        },
    },
    defaultVariants: {size: "sm"},
})

export type BreadcrumbsVariantProps = VariantProps<typeof breadcrumbsStyles>
export type BreadcrumbsSize = NonNullable<BreadcrumbsVariantProps["size"]>

const currentWeight: Record<BreadcrumbsSize, string> = {sm: "body-sm-medium", md: "body-md-medium"}
const caretSize: Record<BreadcrumbsSize, number> = {sm: 14, md: 16}

export type BreadcrumbsProps = Omit<ComponentProps<"nav">, "children"> & {
    /** `BreadcrumbItem`s, from the top level down to this page. The last is the current page. */
    children: ReactNode
    size?: BreadcrumbsSize
}

/**
 * The trail. Names the landmark "Breadcrumb" unless given `aria-label`, and marks its last item as the current page
 * (an item can say so itself with `current`, which wins).
 */
export const Breadcrumbs = forwardRef<HTMLElement, BreadcrumbsProps>(({size = "sm", className, children, "aria-label": ariaLabel, ...props}, ref) => {
    const items = Children.toArray(children).filter(isValidElement) as ReactElement<BreadcrumbItemProps>[]
    return (
        <nav ref={ref} aria-label={ariaLabel ?? "Breadcrumb"} className={className} {...props}>
            <ol className={breadcrumbsStyles({size})}>
                {items.map((item, index) => {
                    const last = index === items.length - 1
                    const current = item.props.current ?? last
                    return (
                        <Fragment key={item.key ?? index}>
                            <li className="inline-flex items-center">
                                <BreadcrumbItemInner {...item.props} current={current} size={size} />
                            </li>
                            {!last && (
                                <li aria-hidden className="inline-flex items-center text-text-tertiary">
                                    <CaretRightIcon size={caretSize[size]} weight="light" />
                                </li>
                            )}
                        </Fragment>
                    )
                })}
            </ol>
        </nav>
    )
})
Breadcrumbs.displayName = "Breadcrumbs"

export type BreadcrumbItemProps = Omit<ComponentProps<"a">, "children"> & {
    children: ReactNode
    /** The page this level is. Leave it out for a level that has no page of its own: it shows as text. */
    href?: string
    /** This is the current page. Default: the trail's last item. */
    current?: boolean
    /** A leading icon, for the top level (a house for Home). */
    icon?: ReactNode
    /** Render as a router's link: `render={<Link to="/settings" />}`. */
    render?: ReactElement
}

/** One level of the trail. Rendered by `Breadcrumbs`, which puts each in its list item. */
export function BreadcrumbItem(props: BreadcrumbItemProps): ReactElement {
    return <BreadcrumbItemInner {...props} size="sm" />
}

function BreadcrumbItemInner({children, href, current = false, icon, render, size, className, ...props}: BreadcrumbItemProps & {size: BreadcrumbsSize}) {
    const content = (
        <>
            {icon && (
                <span aria-hidden className="inline-flex">
                    {icon}
                </span>
            )}
            {children}
        </>
    )
    // The current page, and a level with no page of its own, are text: a link to where you are goes nowhere.
    if (current || (!href && !render)) {
        return (
            <span aria-current={current ? "page" : undefined} className={cn("inline-flex items-center gap-2xs", current && cn("text-text-primary", currentWeight[size]), !current && "text-text-secondary", className)}>
                {content}
            </span>
        )
    }
    return (
        <RenderAs as="a" render={render} href={href} className={cn(breadcrumbLinkStyles({current: false}), className)} {...props}>
            {content}
        </RenderAs>
    )
}
