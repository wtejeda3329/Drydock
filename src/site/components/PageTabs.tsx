import type {Icon} from '@phosphor-icons/react/dist/lib/types'
import {useNavigate} from 'react-router-dom'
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
 */
export function PageTabs({base, tabs, current, label}: {base: string; tabs: PageTabDef[]; current: string; label: string}) {
    const navigate = useNavigate()
    return (
        <div className="-mx-md overflow-x-auto px-md pt-density-xl pb-density-xs scrollbar-none">
            <ToolTabBar className="w-max" aria-label={label} value={current} onValueChange={(value) => navigate(`/${base}/${value}`)}>
                {tabs.map((tab) => (
                    <ToolTab key={tab.value} value={tab.value} icon={tab.icon}>
                        {tab.label}
                    </ToolTab>
                ))}
            </ToolTabBar>
        </div>
    )
}
