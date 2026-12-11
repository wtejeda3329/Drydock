import {type ComponentProps, createContext, forwardRef, type ReactElement, type ReactNode, useCallback, useContext, useEffect, useRef} from 'react'
import type {Icon} from '@phosphor-icons/react/dist/lib/types'
import {cn} from '../../../lib/cn'
import {NavPickProvider, useNavItem} from '../../../lib/navPress'
import {RenderAs} from '../../../lib/renderAs'

/** Set by `BottomNav`: its items are neutral. */
const BottomNavContext = createContext<{generic: boolean}>({generic: false})

/**
 * BottomNav — mirrors the Figma `Navigation/BottomNav` (393 × 52 tab row)
 * and `Navigation/BottomNavItem` (31 × 44, Active: True · False)
 * components: the mobile tab bar. Figma draws an iOS home-indicator strip
 * under it as a design placeholder; the component leaves that to the OS
 * (Tej 2026-09-07) and pads for the safe area instead — `env()` on a device,
 * `--dd-safe-area-inset-bottom` for previews that have none.
 *
 * The bar is `surface-elevation-0` behind a 10px backdrop blur with a
 * `stroke-subtle` top rule (nodes 719:6985 / 7537 / 7542); it is 52 tall
 * (rule included) and every item takes an EQUAL share of the width and
 * centres itself in it — a tab bar divides evenly however many tabs it has.
 * That reproduces the Figma's four items (drawn at 32 / 131 / 231 / 330 in a
 * 393 bar; equal quarters put their centres within ~2px of those) and is the
 * only model that also holds at two, where spacing items apart inside a side
 * inset strands them in opposite corners (Tej, 2026-09-20). An item is a
 * column of the
 * icon at 24 and a `body-xs-semibold` label with `density-3xs` between
 * them: `text-disabled` at rest, `primary-ink` (icon Fill) when active.
 *
 * Semantics: `nav` + links with `aria-current="page"`.
 */
export type BottomNavItemProps = Omit<ComponentProps<"a">, "children"> & {
    icon: Icon
    active?: boolean
    render?: ReactElement
    children: ReactNode
}

export const BottomNavItem = forwardRef<HTMLAnchorElement, BottomNavItemProps>(({icon: ItemIcon, active = false, render, className, children, onClick, onPointerDown, onPointerUp, onPointerCancel, onContextMenu, ...props}, ref) => {
    const {generic} = useContext(BottomNavContext)
    // A pick shows at once, and a long hold opens the item (src/lib/navPress.tsx).
    const {shown, handlers} = useNavItem<HTMLAnchorElement>(active, {onClick, onPointerDown, onPointerUp, onPointerCancel, onContextMenu, target: props.target})
    const shared = {
        "aria-current": active ? ("page" as const) : undefined,
        "data-active": shown || undefined,
        className: cn(
            // `flex-1`: the bar divides evenly between its items, whatever the
            // count, and `items-center` centres each one in its share.
            "group/bottom-nav-item flex flex-1 min-w-0 flex-col items-center gap-density-3xs body-xs-semibold text-text-disabled no-underline cursor-pointer select-none no-touch-callout outline-none transition-colors duration-300",
            "hover:text-text-primary",
            generic ? "data-active:text-text-primary" : "data-active:text-primary-ink",
            // Pressed (src/styles/base.css): a nav item held shows the chosen item a moment early, its ink and its filled
            // icon, so letting go changes nothing (Tej, 2026-12-11, "Native Tab-Bar Feel": the icon used to shrink 10 %
            // and then pop to the bigger filled one). A phone never hovers, so this is the only answer a tap gets.
            "pressable pressed:duration-100",
            generic ? "pressed:text-text-primary" : "pressed:text-primary-ink",
            "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-ink focus-visible:rounded-xs",
            className,
        ),
        ...props,
        ...handlers,
    }
    const content = (
        <>
            <ItemIcon size={24} weight="light" className="shrink-0 group-data-active/bottom-nav-item:hidden group-pressed/bottom-nav-item:hidden" aria-hidden />
            <ItemIcon size={24} weight="fill" className="hidden shrink-0 group-data-active/bottom-nav-item:block group-pressed/bottom-nav-item:block" aria-hidden />
            <span className="whitespace-nowrap">{children}</span>
        </>
    )
    return <RenderAs render={render} as="a" ref={ref} {...shared}>{content}</RenderAs>
})
BottomNavItem.displayName = "BottomNavItem"

/**
 * How much of the screen's bottom edge a docked bar covers, in px, as a custom property on the root. Whatever
 * else is fixed to that edge reads it and sits above the bar: the `SnackbarProvider`'s stack does (Tej,
 * 2026-12-08, a toast lying over the tabs on a phone). Not set while no bar is docked.
 */
const BOTTOM_NAV_INSET = "--dd-bottom-nav-inset"

/** Every mounted bar and what it covers now. The root carries the largest. */
const covering = new Map<HTMLElement, number>()

function publishInset() {
    const inset = Math.max(0, ...covering.values())
    if (inset > 0) document.documentElement.style.setProperty(BOTTOM_NAV_INSET, `${inset}px`)
    else document.documentElement.style.removeProperty(BOTTOM_NAV_INSET)
}

/**
 * Keeps `--dd-bottom-nav-inset` true for this bar. A bar counts while it is DOCKED: on screen, with its bottom
 * edge at the screen's. One an app has hidden (a wider breakpoint, the keyboard up) or one drawn somewhere else
 * (a phone frame in a story) covers nothing, so nothing moves for it.
 */
function useBottomInset(nav: {current: HTMLElement | null}) {
    useEffect(() => {
        const bar = nav.current
        if (bar === null) return
        const measure = () => {
            const box = bar.getBoundingClientRect()
            const edge = document.documentElement.clientHeight
            const docked = box.width > 0 && box.height > 0 && box.top < edge && box.bottom >= edge - 1
            covering.set(bar, docked ? Math.round((edge - box.top) * 100) / 100 : 0)
            publishInset()
        }
        measure()
        // Its own size says when it is shown, hidden, or padded for another safe area; the window's, when the screen turns.
        const sizes = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure)
        sizes?.observe(bar)
        window.addEventListener("resize", measure)
        return () => {
            sizes?.disconnect()
            window.removeEventListener("resize", measure)
            covering.delete(bar)
            publishInset()
        }
    }, [nav])
}

export type BottomNavProps = Omit<ComponentProps<"nav">, "children"> & {
    /** `BottomNavItem`s. */
    children?: ReactNode
    /**
     * Pad the bottom for the device safe area: `env(safe-area-inset-bottom)`, or the
     * `--dd-safe-area-inset-bottom` custom property when that is larger — a preview
     * that has no real inset (Storybook on a desktop) sets the property to simulate
     * one. Needs `viewport-fit=cover` in the page's viewport meta on iOS. Default true.
     */
    safeArea?: boolean
    /** Neutral active item and rule instead of brand-tinted, for internal tools (Tej, 2026-10-31). Default false. */
    generic?: boolean
}

export const BottomNav = forwardRef<HTMLElement, BottomNavProps>(({children, safeArea = true, generic = false, className, ...props}, ref) => {
    const nav = useRef<HTMLElement | null>(null)
    const setNav = useCallback(
        (node: HTMLElement | null) => {
            nav.current = node
            if (typeof ref === "function") ref(node)
            else if (ref) ref.current = node
        },
        [ref],
    )
    useBottomInset(nav)
    return (
        <BottomNavContext.Provider value={{generic}}>
            <NavPickProvider>
            <nav
                ref={setNav}
                aria-label="Primary"
                className={cn(
                    "flex w-full flex-col border-t bg-surface-elevation-0 text-text-primary backdrop-blur-[10px]",
                    generic ? "border-stroke-neutral-subtle" : "border-stroke-subtle",
                    safeArea && "pb-[max(env(safe-area-inset-bottom),var(--dd-safe-area-inset-bottom,0px))]",
                    className,
                )}
                {...props}
            >
                {/* eslint-disable-next-line drydock/spacing-axis -- the bar is a fixed 51 + its rule (Figma 719:6985); density padding inside it would overflow. */}
                <div className="flex h-[51px] items-start pt-xs">{children}</div>
            </nav>
            </NavPickProvider>
        </BottomNavContext.Provider>
    )
})
BottomNav.displayName = "BottomNav"
