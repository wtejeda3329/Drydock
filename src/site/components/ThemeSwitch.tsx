import {MoonIcon, SunIcon} from '@phosphor-icons/react'
import {IconButton} from '../../Components/UI/IconButton/IconButton'
import {cn} from '../../lib/cn'
import type {Theme} from './sitePrefs'

/** The switchers' row (the header) or labelled column (the drawer's footer), and the group density and theme share. */
export const switchersClass = (stack: boolean, className?: string) => cn(stack ? 'flex w-full flex-col gap-density-lg' : 'flex items-center gap-md', className)
export const switcherGroupClass = (stack: boolean) => cn('flex', stack ? 'flex-col gap-density-xs' : 'items-center gap-md')

/** A switcher's label, shown when the switchers are stacked (the nav drawer). */
export function ControlLabel({show, children}: {show: boolean; children: string}) {
    return show ? <span className="body-sm-medium text-text-tertiary">{children}</span> : null
}

/**
 * The site's theme button: a tertiary circle IconButton that flips a half turn as the sun and moon trade places. One of
 * the header's switchers (SiteControls), and on its own in the usage guide pages' header (src/site/guides/header.tsx),
 * which has no brand or density switcher. `onSwitched` hears the change first, for analytics on the site's own pages.
 */
export function ThemeSwitch({theme, onChange, stack = false, onSwitched}: {
    theme: Theme
    onChange: (theme: Theme) => void
    /** Labelled, for the stacked switchers in the nav drawer. */
    stack?: boolean
    onSwitched?: (from: Theme, to: Theme) => void
}) {
    return (
        // items-start, or the circle stretches to the stacked column's width and keeps its aspect ratio — a 48px button
        // became a full-width disc in the mobile drawer (Tej 2026-09-14). `sm` in the header's row, `md` in the drawer, as
        // the other switchers (SiteControls).
        <div className={cn('flex', stack ? 'flex-col items-start gap-density-xs' : 'items-center')}>
            <ControlLabel show={stack}>Theme</ControlLabel>
            <IconButton
                hierarchy="tertiary"
                size={stack ? 'md' : 'sm'}
                circle
                icon={theme === 'dark' ? SunIcon : MoonIcon}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                aria-pressed={theme === 'light'}
                onClick={() => { const to = theme === 'dark' ? 'light' : 'dark'; onSwitched?.(theme, to); onChange(to) }}
                className={cn('transition-transform duration-500 ease-out', theme === 'light' ? 'rotate-180' : 'rotate-0')}
            />
        </div>
    )
}

/**
 * The switchers with the theme alone, as SiteControls draws them with brand and density hidden (the Builder's header):
 * the usage guide pages' header, which has no brand or density switcher and none of SiteControls' code.
 */
export function ThemeControls({theme, onChange, layout = 'row', className}: {
    theme: Theme
    onChange: (theme: Theme) => void
    layout?: 'row' | 'stack'
    className?: string
}) {
    const stack = layout === 'stack'
    return (
        <div className={switchersClass(stack, className)}>
            <div className={switcherGroupClass(stack)}>
                <ThemeSwitch theme={theme} onChange={onChange} stack={stack} />
            </div>
        </div>
    )
}
