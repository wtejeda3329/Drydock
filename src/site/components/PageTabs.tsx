import type {Icon} from '@phosphor-icons/react/dist/lib/types'
import {useNavigate} from 'react-router-dom'
import {track} from '../analytics'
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
 */
/** Header height the sticky row sits under (the TopNav is 96 on the site's own pages). */
const HEADER_HEIGHT = 96

export function PageTabs({base, tabs, current, label}: {base: string; tabs: PageTabDef[]; current: string; label: string}) {
    const navigate = useNavigate()
    // The row's own bottom padding carries the hero 36 further down and the negative margin takes the same 36 back
    // out of the flow, so the hero sits where the Figma frame puts it while the sticky row keeps a landing area under
    // the tabs. The two 36s have to be the same number, which is why it is a number and not a token.
    return (
        <div
            className="sticky z-30 -mx-md -mb-[36px] overflow-x-auto pl-md pr-[calc(var(--dd-space-md)+28px)] pt-density-xl pb-[calc(var(--dd-density-xs)+36px)] scrollbar-none"
            style={{top: HEADER_HEIGHT}}
        >
            <PillTabBar size="3xl" aria-label={label} value={current} onValueChange={(value) => { if (String(value) !== current) track('hub_tab_switched', {hub: base, from: current, to: String(value), via: 'tab_bar'}); navigate(`/${base}/${value}`) }}>
                {tabs.map((tab) => (
                    <PillTab key={tab.value} value={tab.value} icon={tab.icon}>
                        {tab.label}
                    </PillTab>
                ))}
            </PillTabBar>
        </div>
    )
}
