import type {Icon} from '@phosphor-icons/react/dist/lib/types'
import {startTransition, useEffect, useOptimistic} from 'react'
import {useNavigate} from 'react-router-dom'
import {track} from '../analytics'
import {preloadContent} from '../content'
import {preloadGraphic} from '../graphics'
import {PillTab} from '../../Components/UI/Tabs/PillTab'
import {PillTabBar} from '../../Components/UI/Tabs/PillTabBar'

export type PageTabDef = {
    value: string
    label: string
    icon: Icon
}

/**
 * The hub's tab row (Figma: a Large Pill Tab Bar, 24 above it). Tabs are
 * routes — `/${base}/${value}` — so every page is linkable. Tej's rule for
 * the row: inactive tabs are icon-only, the active one shows its label
 * (the Pill Tab Bar default), and the row overflows sideways when it must.
 * The sideways scroller clips vertically too, so it carries clearance for the
 * bar's mist shadow (≈36px below, ≈28px right) and pulls the layout back with a
 * negative margin — the rhythm stays the Figma one, the shadow stays whole.
 *
 * The row stays stuck under the header the whole way down the page, so the next Anchor or Component is always one
 * tap away instead of a scroll back to the top (Tej 2026-09-14).
 *
 * ★ The bar moves the moment it is pressed (Tej, 2026-12-10, the tab bar's performance pass). The router changes
 * page in a transition, and the bar took its tab from the route, so it sat still until the new page's code had
 * arrived and rendered: 230–780 ms on a first visit over a slow connection. The pressed tab is now shown at once
 * (`useOptimistic`) while the route catches up, and every page's code is fetched ahead: this hub's sections once
 * the browser is idle, a page's hero when its tab is hovered or focused.
 */
/** Header height the sticky row sits under (the TopNav is 96 on the site's own pages). */
const HEADER_HEIGHT = 96

export function PageTabs({base, tabs, current, label}: {base: string; tabs: PageTabDef[]; current: string; label: string}) {
    const navigate = useNavigate()
    const [shown, show] = useOptimistic(current)
    // The sections are small: fetch the whole hub's once the page has settled. Heroes wait for a hover or focus.
    useEffect(() => {
        const keys = tabs.map((tab) => `${base}/${tab.value}`)
        const fetchAll = () => keys.forEach(preloadContent)
        if ('requestIdleCallback' in window) {
            const id = window.requestIdleCallback(fetchAll, {timeout: 3000})
            return () => window.cancelIdleCallback(id)
        }
        const id = setTimeout(fetchAll, 1500)
        return () => clearTimeout(id)
    }, [base, tabs])
    const preload = (value: string) => {
        preloadContent(`${base}/${value}`)
        preloadGraphic(`${base}/${value}`)
    }
    // The row's own bottom padding carries the hero 36 further down and the negative margin takes the same 36 back
    // out of the flow, so the hero sits where the Figma frame puts it while the sticky row keeps a landing area under
    // the tabs. The two 36s have to be the same number, which is why it is a number and not a token.
    return (
        <div
            className="sticky z-30 -mx-md -mb-[36px] overflow-x-auto pl-md pr-[calc(var(--dd-space-md)+28px)] pt-density-xl pb-[calc(var(--dd-density-xs)+36px)] scrollbar-none"
            // Under the header AND any banner docked beneath it (Layout's <main> publishes the banner's height).
            style={{top: `calc(${HEADER_HEIGHT}px + var(--site-banner-height, 0px))`}}
        >
            <PillTabBar
                size="3xl"
                aria-label={label}
                value={shown}
                onValueChange={(value) => {
                    const to = String(value)
                    if (to !== current) track('hub_tab_switched', {hub: base, from: current, to, via: 'tab_bar'})
                    startTransition(() => {
                        show(to)
                        navigate(`/${base}/${to}`)
                    })
                }}
            >
                {tabs.map((tab) => (
                    <PillTab key={tab.value} value={tab.value} icon={tab.icon} onPointerEnter={() => preload(tab.value)} onFocus={() => preload(tab.value)}>
                        {tab.label}
                    </PillTab>
                ))}
            </PillTabBar>
        </div>
    )
}
