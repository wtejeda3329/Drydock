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
 * Six hue groups of three: the primary, secondary and tertiary action colours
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

type StripProps = Omit<ComponentProps<typeof CJLights>, 'fills'>

/** Cascade — pills sweep in from the right and out to the left. Page loaders, splash screens, transitions. */
export const LightLoader = (props: StripProps) => <CJLights fills={lightLoaderFills} {...props} />
/** Wave — a stadium-wave ripple. Ambient dividers. */
export const LightLoaderWave = (props: StripProps) => <CJLightsWave fills={lightLoaderFills} {...props} />
/** Interactive — hover lifts a pill and its neighbours. Navigation, interactive dividers. */
export const LightLoaderInteractive = (props: StripProps) => <CJLightsInteractive fills={lightLoaderFills} {...props} />
/** Static — no motion. Print, reduced motion. */
export const LightLoaderStatic = (props: StripProps) => <CJLightsStatic fills={lightLoaderFills} {...props} />
