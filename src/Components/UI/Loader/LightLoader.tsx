import type {ComponentProps} from 'react'
import {CJLights} from '../../Brand/CJLights/CJLights'
import {CJLightsInteractive} from '../../Brand/CJLights/CJLightsInteractive'
import {CJLightsStatic} from '../../Brand/CJLights/CJLightsStatic'
import {CJLightsWave} from '../../Brand/CJLights/CJLightsWave'

/**
 * Light Loader — the CJ Lights strip on brand tokens, so any brand can adopt
 * it (Tej 2026-09-08). CombJelly keeps its own spectrum through the CJLights
 * components; these wrappers only swap the 18 fills.
 *
 * Six hue groups of three: the primary, secondary and tertiary action colors
 * (hover → action → accent), then splash 1–3 at 100 / 80 / 60 %.
 */
const shade = (token: string, pct: number) => (pct === 100 ? `var(${token})` : `color-mix(in srgb, var(${token}) ${pct}%, transparent)`)

export const lightLoaderFills: readonly string[] = [
    'var(--dd-primary-action-hover)', 'var(--dd-primary-action)', 'var(--dd-primary-accent)',
    'var(--dd-secondary-action-hover)', 'var(--dd-secondary-action)', 'var(--dd-secondary-accent)',
    'var(--dd-tertiary-action-hover)', 'var(--dd-tertiary-action)', 'var(--dd-tertiary-accent)',
    shade('--dd-splash-1', 100), shade('--dd-splash-1', 80), shade('--dd-splash-1', 60),
    shade('--dd-splash-2', 100), shade('--dd-splash-2', 80), shade('--dd-splash-2', 60),
    shade('--dd-splash-3', 100), shade('--dd-splash-3', 80), shade('--dd-splash-3', 60),
]

/**
 * Generic: the same strip in the page's own ink (`text-primary`, so white in dark and ink in light) at 18 steps of
 * strength, for internal tools and text-heavy pages (Tej, 2026-10-31). Six groups of three, as the brand set.
 */
export const lightLoaderGenericFills: readonly string[] = [100, 85, 70, 90, 75, 60, 80, 65, 50, 95, 80, 65, 85, 70, 55, 75, 60, 45].map((pct) =>
    shade('--dd-text-primary', pct),
)

type StripProps = Omit<ComponentProps<typeof CJLights>, 'fills'> & {
    /** The strip in neutral ink instead of the brand's colours. Default false. */
    generic?: boolean
}

const fillsFor = (generic?: boolean) => (generic ? lightLoaderGenericFills : lightLoaderFills)

/** Cascade — pills sweep in from the right and out to the left. Page loaders, splash screens, transitions. */
export const LightLoader = ({generic, ...props}: StripProps) => <CJLights fills={fillsFor(generic)} {...props} />
/** Wave — a stadium-wave ripple. Ambient dividers. */
export const LightLoaderWave = ({generic, ...props}: StripProps) => <CJLightsWave fills={fillsFor(generic)} {...props} />
/** Interactive — hover lifts a pill and its neighbours. Navigation, interactive dividers. */
export const LightLoaderInteractive = ({generic, ...props}: StripProps) => <CJLightsInteractive fills={fillsFor(generic)} {...props} />
/** Static — no motion. Print, reduced motion. */
export const LightLoaderStatic = ({generic, ...props}: StripProps) => <CJLightsStatic fills={fillsFor(generic)} {...props} />
