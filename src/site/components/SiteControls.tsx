import {track} from '../analytics'
import {useCallback, useEffect, useState} from 'react'
import {ArrowsInLineVerticalIcon, ArrowsOutLineVerticalIcon, CircleIcon, MoonIcon, RowsIcon, SunIcon} from '@phosphor-icons/react'
import {IconButton} from '../../Components/UI/IconButton/IconButton'
import {Dropdown} from '../../Components/UI/Selections/Dropdown'
import {Toolbar, ToolbarToggle, ToolbarToggleGroup} from '../../Components/UI/Toolbar/Toolbar'
import {cn} from '../../lib/cn'
import {useMemo} from 'react'
import {brandInks} from '../builder/derive'
import {getBuilderState, useBuilder} from '../builder/store'
import {getSavedBrands, getSiteBrands, isSavedBrand, useSavedBrands, useSiteBrands, type SavedBrand} from '../builder/siteBrands'

import {BRANDS, BRAND_NAMES} from '../brands'
export {BRANDS}
export const DENSITIES = ['tight', 'normal', 'loose'] as const
/** `custom` is the Builder's live draft, offered while it is added to the site; `saved-…` ids are brands saved from it. */
export type Brand = (typeof BRANDS)[number] | 'custom' | SavedBrand['id']
export type Theme = 'light' | 'dark'
export type Density = (typeof DENSITIES)[number]
export type SitePrefs = {brand: Brand; theme: Theme; density: Density}


const DEFAULTS: SitePrefs = {brand: 'drydock', theme: 'dark', density: 'normal'}
const STORAGE_KEY = 'drydock-site-prefs'

function readPrefs(): SitePrefs {
    try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (!raw) return DEFAULTS
        const p = JSON.parse(raw) as Partial<SitePrefs>
        return {
            brand: getSiteBrands().includes(p.brand as (typeof BRANDS)[number]) || (p.brand === 'custom' && getBuilderState().addedToSite) || (typeof p.brand === 'string' && isSavedBrand(p.brand) && getSavedBrands().some((b) => b.id === p.brand)) ? (p.brand as Brand) : getSiteBrands()[0] ?? DEFAULTS.brand,
            theme: p.theme === 'light' || p.theme === 'dark' ? p.theme : DEFAULTS.theme,
            density: DENSITIES.includes(p.density as Density) ? (p.density as Density) : DEFAULTS.density,
        }
    } catch {
        return DEFAULTS
    }
}

/** Brand / theme / density for the site, mirrored onto `<html>` and remembered per browser. */
/** Hue (0–360, red → violet) and whether the colour is a neutral (too little saturation to sit in a rainbow). */
function hue(hex: string): {h: number; neutral: boolean} {
    const c = hex.replace('#', '')
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16) / 255) as [number, number, number]
    const max = Math.max(r, g, b)
    const min = Math.min(r, g, b)
    const d = max - min
    const l = (max + min) / 2
    const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1))
    let h = 0
    if (d !== 0) {
        if (max === r) h = ((g - b) / d) % 6
        else if (max === g) h = (b - r) / d + 2
        else h = (r - g) / d + 4
        h = (h * 60 + 360) % 360
    }
    return {h, neutral: s < 0.15}
}

/**
 * The shell owns the preferences, so anywhere else that needs to change one asks through here — the Builder selecting
 * the brand a moment after it was added to the site (Tej 2026-09-14).
 */
const prefListeners = new Set<(patch: Partial<SitePrefs>) => void>()
export function requestSitePrefs(patch: Partial<SitePrefs>) {
    for (const listen of prefListeners) listen(patch)
}

export function useSitePrefs() {
    const [prefs, setPrefs] = useState<SitePrefs>(readPrefs)
    useEffect(() => {
        document.documentElement.setAttribute('data-brand', prefs.brand)
        document.documentElement.setAttribute('data-theme', prefs.theme)
        document.documentElement.setAttribute('data-density', prefs.density)
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs))
        } catch {
            /* private mode — the choice just doesn't persist */
        }
    }, [prefs])
    const update = useCallback((patch: Partial<SitePrefs>) => {
        // Density and brand re-lay-out the whole page; snap it (see `data-no-transitions` in drydock.css) instead of
        // letting hundreds of elements ease their padding on their own clocks. Theme keeps its colour transition.
        if (patch.density !== undefined || patch.brand !== undefined) {
            const root = document.documentElement
            root.setAttribute('data-no-transitions', '')
            requestAnimationFrame(() => requestAnimationFrame(() => root.removeAttribute('data-no-transitions')))
        }
        // Safari does not repaint what sits behind a backdrop filter when only custom properties change, so the header
        // could stay in the old theme until the next unrelated paint (`data-repaint` in base.css, Tej 2026-09-14).
        if (patch.theme !== undefined) {
            const root = document.documentElement
            root.setAttribute('data-repaint', '')
            requestAnimationFrame(() => requestAnimationFrame(() => root.removeAttribute('data-repaint')))
        }
        setPrefs((p) => ({...p, ...patch}))
    }, [])
    useEffect(() => {
        prefListeners.add(update)
        return () => { prefListeners.delete(update) }
    }, [update])
    return [prefs, update] as const
}

function ControlLabel({show, children}: {show: boolean; children: string}) {
    return show ? <span className="body-sm-medium text-text-tertiary">{children}</span> : null
}

/**
 * The site's brand / theme / density switchers — Drydock components doing
 * the demo themselves:
 *
 * - Brand is a Dropdown (the list grows once visitors add their own brands),
 *   and every row is rendered inside its OWN brand scope (`data-brand` on a
 *   display:contents wrapper), so each row previews its brand — its typeface
 *   and its primary color in the swatch dot — before you pick it. The trigger
 *   carries the current brand's dot.
 * - Theme is a tertiary circle IconButton that flips a half turn as the sun
 *   and moon trade places.
 * - Density is three icon-only toggles in a Toolbar, one of them on (tight /
 *   normal / loose). ★ They are the same IconButton as the theme button beside
 *   them (Tej, 2026-12-10: "make sure they use the same REAL drydock button"):
 *   they were Pill Tabs in a Segmented Control, with their own icon size, ink
 *   and hover. The one that is on wears the Toolbar's "on" look.
 */
export function SiteControls({value, onChange, layout = 'row', source = 'header', showBrand = true, showDensity = true, className}: {
    value: SitePrefs
    onChange: (patch: Partial<SitePrefs>) => void
    /** `row` for the header, `stack` (labelled) for the mobile drawer. */
    layout?: 'row' | 'stack'
    /** Where the controls sit, for analytics. */
    source?: 'header' | 'drawer'
    /** Hide the brand picker (the Playground pins the page to the user's own brand). */
    showBrand?: boolean
    /** Hide the density control (the Playground follows the brand's default density). */
    showDensity?: boolean
    className?: string
}) {
    const [builder] = useBuilder()
    const enabled = useSiteBrands()
    const saved = useSavedBrands()
    // Drydock's brands first — Drydock itself, then the rest in rainbow order by the hue of the dark-theme primary,
    // neutrals (DeadByte) last — then a divider, then the visitor's own brands in the order they made them (the live
    // draft last, it is the newest).
    const {brands, firstUserBrand} = useMemo(() => {
        const shipped = enabled.filter((b) => b !== 'drydock').map((b) => ({b, ...hue(brandInks(b, 'dark')[0] ?? '#888888')}))
        shipped.sort((x, y) => Number(x.neutral) - Number(y.neutral) || x.h - y.h)
        const mine: Brand[] = [...saved.map((b) => b.id), ...(builder.addedToSite ? (['custom'] as const) : [])]
        const list: Brand[] = [...(enabled.includes('drydock') ? (['drydock'] as const) : []), ...shipped.map((k) => k.b), ...mine]
        return {brands: list, firstUserBrand: mine[0]}
    }, [enabled, saved, builder.addedToSite])
    const labelOf = (brand: Brand) => (brand === 'custom' ? builder.name.trim() || 'Your brand' : isSavedBrand(brand) ? saved.find((b) => b.id === brand)?.name ?? brand : BRAND_NAMES[brand])
    const stack = layout === 'stack'
    return (
        <div className={cn(stack ? 'flex w-full flex-col gap-density-lg' : 'flex items-center gap-md', className)}>
            {showBrand && (
            <div className={cn('flex min-w-0', stack ? 'w-full flex-col gap-density-xs' : 'items-center')}>
                <ControlLabel show={stack}>Brand</ControlLabel>
                {/* Brand, density and theme are all `md` (48), and so is the header's Storybook link beside them:
                    one row, one height (Tej, 2026-11-01). */}
                <Dropdown
                    size="md"
                    options={brands.map((brand) => ({
                        value: brand,
                        label: labelOf(brand),
                        dividerBefore: brand === firstUserBrand,
                        // Each row lives in its own brand (and the current theme) so its tokens preview that brand.
                        render: (
                            <span data-brand={brand} data-theme={value.theme} className="contents">
                                <span className="flex items-center gap-2xs">
                                    <span aria-hidden className="size-[10px] shrink-0 rounded-pill bg-primary-action" />
                                    {labelOf(brand)}
                                </span>
                            </span>
                        ),
                    }))}
                    value={value.brand}
                    onValueChange={(next) => {
                        const brand = (Array.isArray(next) ? next[0] : next) as Brand | null
                        if (brand) { if (brand !== value.brand) track('brand_switched', {from: value.brand, to: brand, source}); onChange({brand}) }
                    }}
                    icon={CircleIcon}
                    iconWeight="fill"
                    iconClassName="text-primary-action"
                    triggerProps={{'aria-label': 'Brand'}}
                    fieldClassName={stack ? 'w-full' : 'w-[220px]'}
                />
            </div>
            )}
            <div className={cn('flex', stack ? 'flex-col gap-density-xs' : 'items-center gap-md')}>
                {showDensity && (
                <div className={cn('flex', stack ? 'flex-col gap-density-xs' : 'items-center')}>
                    <ControlLabel show={stack}>Density</ControlLabel>
                    {/* `md` toggles in a `md` toolbar, so each is 48 like the brand dropdown and theme button beside them; no
                        tray colour or inset (Tej, 2026-11-03: the header's own colour is the track, so only the "on" circle
                        shows). One is always on: pressing the one that is on leaves it on. */}
                    <Toolbar aria-label="Density" size="md" elevated={false} className="bg-transparent px-0">
                        <ToolbarToggleGroup
                            selection="single"
                            value={[value.density]}
                            onValueChange={(next) => {
                                const d = next[0] as Density | undefined
                                if (!d || d === value.density) return
                                track('density_switched', {from: value.density, to: d, source})
                                onChange({density: d})
                            }}
                        >
                            <ToolbarToggle value="tight" size="md" icon={ArrowsInLineVerticalIcon} aria-label="Tight" />
                            <ToolbarToggle value="normal" size="md" icon={RowsIcon} aria-label="Normal" />
                            <ToolbarToggle value="loose" size="md" icon={ArrowsOutLineVerticalIcon} aria-label="Loose" />
                        </ToolbarToggleGroup>
                    </Toolbar>
                </div>
                )}
                {/* items-start, or the circle stretches to the stacked column's width and keeps its aspect ratio —
                    a 48px button became a full-width disc in the mobile drawer (Tej 2026-09-14). */}
                <div className={cn('flex', stack ? 'flex-col items-start gap-density-xs' : 'items-center')}>
                    <ControlLabel show={stack}>Theme</ControlLabel>
                    <IconButton
                        hierarchy="tertiary"
                        size="md"
                        circle
                        icon={value.theme === 'dark' ? SunIcon : MoonIcon}
                        aria-label={value.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                        aria-pressed={value.theme === 'light'}
                        onClick={() => { const to = value.theme === 'dark' ? 'light' : 'dark'; track('theme_switched', {from: value.theme, to, source}); onChange({theme: to}) }}
                        className={cn('transition-transform duration-500 ease-out', value.theme === 'light' ? 'rotate-180' : 'rotate-0')}
                    />
                </div>
            </div>
        </div>
    )
}
