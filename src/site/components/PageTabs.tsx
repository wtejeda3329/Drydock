import type {Icon} from '@phosphor-icons/react/dist/lib/types'
import {useEffect, useState} from 'react'
import {useNavigate} from 'react-router-dom'
import {cn} from '../../lib/cn'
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
 *
 * The row sticks under the header and comes back the moment the reader scrolls up, so the next page is always a
 * flick away instead of a scroll back to the top (Tej 2026-09-14). It hides again on the way down, and never hides
 * while the reader is near the top or the page is short enough not to need it.
 */
/** Header height the sticky row sits under (the TopNav is 96 on the site's own pages). */
const HEADER_HEIGHT = 96

export function PageTabs({base, tabs, current, label}: {base: string; tabs: PageTabDef[]; current: string; label: string}) {
    const navigate = useNavigate()
    const [shown, setShown] = useState(true)
    useEffect(() => {
        if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) return
        let last = window.scrollY
        let frame = 0
        const read = () => {
            frame = 0
            const y = window.scrollY
            const dy = y - last
            // A few pixels of slack, so a thumb resting on the page doesn't flicker the row in and out.
            if (Math.abs(dy) > 6) {
                setShown(dy < 0 || y < HEADER_HEIGHT)
                last = y
            }
        }
        const onScroll = () => { if (!frame) frame = requestAnimationFrame(read) }
        window.addEventListener('scroll', onScroll, {passive: true})
        return () => { window.removeEventListener('scroll', onScroll); if (frame) cancelAnimationFrame(frame) }
    }, [])
    return (
        <div
            className={cn(
                'sticky z-30 -mx-md -mb-[36px] overflow-x-auto pl-md pr-[calc(var(--dd-space-md)+28px)] pt-density-xl pb-[calc(var(--dd-density-xs)+36px)] scrollbar-none',
                'transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none',
                shown ? 'translate-y-0 opacity-100' : '-translate-y-[140%] opacity-0',
            )}
            style={{top: HEADER_HEIGHT}}
        >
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
