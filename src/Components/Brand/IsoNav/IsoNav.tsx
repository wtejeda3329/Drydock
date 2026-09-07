import {type ComponentProps, forwardRef, type ReactElement, type ReactNode} from 'react'
import {cn} from '../../../lib/cn'
import {RenderAs} from '../../../lib/renderAs'
import {IsoColumnSvg} from '../IsoColumnSvg'
import {ISO_NAV_BG, ISO_NAV_ITEM_CLIP, ISO_NAV_ITEM_OVERLAP, ISO_NAV_ITEM_VIEWBOX, ISO_NAV_LABELS, type IsoNavLabelKey} from './IsoNavPaths'

/**
 * IsoNav — the Drydock site's isometric navigation, mirroring the Figma
 * `_IsoNavItem` set (Item: Home · Anchors · Components · Playground ×
 * State: Default · Hover · Active) and `_IsoNavigation` (the column the
 * items sit on).
 *
 * Each item is a 509 × 404 parallelogram drawn in isometric perspective;
 * the label is an SVG path traced from Figma, so the four items are fixed.
 * States (Figma): Default — label `primary-action` at 60 %; Hover — the
 * parallelogram fills `primary-action` at 10 % and the label turns
 * `primary-contrast`; Active — `surface-primary-elevation-4` fill, label
 * `primary-contrast`. Items stack with a 123px overlap so their slanted
 * edges meet, and each is clipped to its parallelogram so hover and click
 * follow the shape.
 *
 * Semantics: a `nav` of links (`aria-current="page"` on the active one).
 * Router-agnostic — pass `href`, or `render` a `NavLink`. The site's
 * `IsoNavItems` is the router-bound twin; both read `IsoNavPaths`.
 */
export const isoNavItemStyles = cn(
    "group relative block w-full cursor-pointer no-underline outline-none",
    "focus-visible:[&_.iso-bg]:opacity-10 focus-visible:[&_.iso-label]:opacity-100",
)

export type IsoNavItemProps = Omit<ComponentProps<"a">, "children"> & {
    /** Which Figma item to draw. */
    item: IsoNavLabelKey
    /** Accessible name; defaults to the item's title-cased key. */
    label?: string
    active?: boolean
    /** Base UI style `render` — e.g. `render={<NavLink to="/anchors" />}`. */
    render?: ReactElement
    /** First item in a stack carries no negative margin. */
    first?: boolean
}

const titleCase = (key: string) => key.charAt(0).toUpperCase() + key.slice(1)

export const IsoNavItem = forwardRef<HTMLAnchorElement, IsoNavItemProps>(({item, label, active = false, render, first = false, className, style, ...props}, ref) => {
    const content = (
        <svg viewBox={ISO_NAV_ITEM_VIEWBOX} fill="none" xmlns="http://www.w3.org/2000/svg" className="block w-full" aria-hidden>
            <path
                d={ISO_NAV_BG}
                className={cn(
                    "iso-bg fill-primary-action opacity-0 transition-opacity duration-300",
                    "group-hover:opacity-10",
                    "group-data-active:fill-surface-primary-elevation-4 group-data-active:opacity-100",
                )}
            />
            <path
                d={ISO_NAV_LABELS[item]}
                className={cn(
                    "iso-label fill-primary-action opacity-60 transition-[opacity,fill] duration-300",
                    "group-hover:fill-primary-contrast group-hover:opacity-100",
                    "group-data-active:fill-primary-contrast group-data-active:opacity-100",
                )}
            />
        </svg>
    )
    const shared = {
        "aria-label": label ?? titleCase(item),
        "aria-current": active ? ("page" as const) : undefined,
        "data-active": active || undefined,
        className: cn(isoNavItemStyles, className),
        style: {marginTop: first ? 0 : -ISO_NAV_ITEM_OVERLAP, clipPath: ISO_NAV_ITEM_CLIP, ...style},
        ...props,
    }
    return <RenderAs render={render} as="a" ref={ref} {...shared}>{content}</RenderAs>
})
IsoNavItem.displayName = "IsoNavItem"

export type IsoNavEntry = {
    item: IsoNavLabelKey
    label?: string
    href?: string
    render?: ReactElement
    onClick?: () => void
}

export type IsoNavProps = Omit<ComponentProps<"nav">, "children"> & {
    /** Defaults to the four Drydock site items. */
    items?: IsoNavEntry[]
    /** Which item is current. */
    active?: IsoNavLabelKey
    /** Width of the stack; Figma draws it 213px wide beside the column. */
    width?: number
}

export const DEFAULT_ISO_NAV_ITEMS: IsoNavEntry[] = [
    {item: "home", href: "/"},
    {item: "anchors", href: "/anchors"},
    {item: "components", href: "/components"},
    {item: "playground", href: "/playground"},
]

export const IsoNav = forwardRef<HTMLElement, IsoNavProps>(({items = DEFAULT_ISO_NAV_ITEMS, active, width = 213, className, style, ...props}, ref) => (
    <nav ref={ref} aria-label="Primary" className={cn("flex flex-col", className)} style={{width, ...style}} {...props}>
        {items.map((entry, i) => (
            <IsoNavItem key={entry.item} item={entry.item} label={entry.label} href={entry.href} render={entry.render} onClick={entry.onClick} active={entry.item === active} first={i === 0} />
        ))}
    </nav>
))
IsoNav.displayName = "IsoNav"

/**
 * The isometric column the items sit on (Figma `_IsoNavigation`, 268 wide),
 * with the Drydock mark on its face. It stretches to the viewport height.
 */
export const IsoColumn = IsoColumnSvg

export type IsoNavigationProps = {
    /** Which item is current. */
    active?: IsoNavLabelKey
    items?: IsoNavEntry[]
    /** Height of the composition. Default fills the parent. */
    height?: number | string
    className?: string
    children?: ReactNode
}

/** The full composition: column + stacked items, as the Drydock site lays them out (column at 24, items at 68 / 234). */
export function IsoNavigation({active, items, height = "100%", className, children}: IsoNavigationProps) {
    return (
        <div className={cn("relative w-[312px] overflow-hidden", className)} style={{height}}>
            <IsoColumn className="absolute left-[24px] w-[268px]" style={{top: 24}} bottomOffsetVh={5} topBarHeight={24} />
            <div className="absolute" style={{left: 24 + 44, width: 213, top: 234}}>
                <IsoNav active={active} items={items} />
            </div>
            {children}
        </div>
    )
}
