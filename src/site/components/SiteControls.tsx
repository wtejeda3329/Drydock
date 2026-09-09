import {useCallback, useEffect, useState} from 'react'
import {ArrowsInLineVerticalIcon, ArrowsOutLineVerticalIcon, CircleIcon, MoonIcon, RowsIcon, SunIcon} from '@phosphor-icons/react'
import {IconButton} from '../../Components/UI/IconButton/IconButton'
import {Dropdown} from '../../Components/UI/Selections/Dropdown'
import {SegmentedControl} from '../../Components/UI/Tabs/SegmentedControl'
import {ToolTab} from '../../Components/UI/Tabs/ToolTab'
import {cn} from '../../lib/cn'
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
        setPrefs((p) => ({...p, ...patch}))
    }, [])
    return [prefs, update] as const
}

function ControlLabel({show, children}: {show: boolean; children: string}) {
    return show ? <span className="body-lg-medium text-text-tertiary">{children}</span> : null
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
 * - Density is a Segmented Control of three icon-only Tool Tabs (tight /
 *   normal / loose), which is itself the clearest demo of density: the
 *   control tightens and loosens with the choice.
 */
export function SiteControls({value, onChange, layout = 'row', showBrand = true, showDensity = true, className}: {
    value: SitePrefs
    onChange: (patch: Partial<SitePrefs>) => void
    /** `row` for the header, `stack` (labelled) for the mobile drawer. */
    layout?: 'row' | 'stack'
    /** Hide the brand picker (the Playground pins the page to the user's own brand). */
    showBrand?: boolean
    /** Hide the density control (the Playground follows the brand's default density). */
    showDensity?: boolean
    className?: string
}) {
    const [builder] = useBuilder()
    const enabled = useSiteBrands()
    const saved = useSavedBrands()
    const brands: Brand[] = [...enabled, ...saved.map((b) => b.id), ...(builder.addedToSite ? (['custom'] as const) : [])]
    const labelOf = (brand: Brand) => (brand === 'custom' ? builder.name.trim() || 'Your brand' : isSavedBrand(brand) ? saved.find((b) => b.id === brand)?.name ?? brand : BRAND_NAMES[brand])
    const stack = layout === 'stack'
    return (
        <div className={cn(stack ? 'flex w-full flex-col gap-density-lg' : 'flex items-center gap-md', className)}>
            {showBrand && (
            <div className={cn('flex min-w-0', stack ? 'w-full flex-col gap-density-xs' : 'items-center')}>
                <ControlLabel show={stack}>Brand</ControlLabel>
                <Dropdown
                    size="sm"
                    options={brands.map((brand) => ({
                        value: brand,
                        label: labelOf(brand),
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
                        if (brand) onChange({brand})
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
                    <SegmentedControl aria-label="Density" size="sm" elevated={false} value={value.density} onValueChange={(d) => onChange({density: d as Density})}>
                        <ToolTab value="tight" icon={ArrowsInLineVerticalIcon} aria-label="Tight" />
                        <ToolTab value="normal" icon={RowsIcon} aria-label="Normal" />
                        <ToolTab value="loose" icon={ArrowsOutLineVerticalIcon} aria-label="Loose" />
                    </SegmentedControl>
                </div>
                )}
                <div className={cn('flex', stack ? 'flex-col gap-density-xs' : 'items-center')}>
                    <ControlLabel show={stack}>Theme</ControlLabel>
                    <IconButton
                        hierarchy="tertiary"
                        size="md"
                        circle
                        icon={value.theme === 'dark' ? SunIcon : MoonIcon}
                        aria-label={value.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                        aria-pressed={value.theme === 'light'}
                        onClick={() => onChange({theme: value.theme === 'dark' ? 'light' : 'dark'})}
                        className={cn('transition-transform duration-500 ease-out', value.theme === 'light' ? 'rotate-180' : 'rotate-0')}
                    />
                </div>
            </div>
        </div>
    )
}
