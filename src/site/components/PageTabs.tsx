import type {Icon} from '@phosphor-icons/react/dist/lib/types'
import {useNavigate} from 'react-router-dom'
import {track} from '../analytics'
import {ToolTab} from '../../Components/UI/Tabs/ToolTab'
import {ToolTabBar} from '../../Components/UI/Tabs/ToolTabBar'

export type PageTabDef = {
    value: string
    label: string
    icon: Icon
}

/**
 * The hub's tab row (Figma: a Large Tool Tab Bar, 24 above it). Tabs are
 * routes — `/${base}/${value}` — so every page is linkable. Tej's rule for
 * the row: inactive tabs are icon-only, the active one shows its label
 * (the Tool Tab Bar default), and the row overflows sideways when it must.
 * The sideways scroller clips vertically too, so it carries clearance for the
 * bar's mist shadow (≈36px below, ≈28px right) and pulls the layout back with a
 * negative margin — the rhythm stays the Figma one, the shadow stays whole.
 */
export function PageTabs({base, tabs, current, label}: {base: string; tabs: PageTabDef[]; current: string; label: string}) {
    const navigate = useNavigate()
    return (
        <div className="-mx-md -mb-[36px] overflow-x-auto pl-md pr-[calc(var(--dd-space-md)+28px)] pt-density-xl pb-[calc(var(--dd-density-xs)+36px)] scrollbar-none">
            <ToolTabBar aria-label={label} value={current} onValueChange={(value) => { if (String(value) !== current) track('hub_tab_switched', {hub: base, from: current, to: String(value), via: 'tab_bar'}); navigate(`/${base}/${value}`) }}>
                {tabs.map((tab) => (
                    <ToolTab key={tab.value} value={tab.value} icon={tab.icon}>
                        {tab.label}
                    </ToolTab>
                ))}
            </ToolTabBar>
        </div>
    )
}
