import {track} from '../analytics'
import {typefaceOf} from './typefaces'
import {DEFAULT_STATE, subscribeBuilder, getBuilderState, type BuilderState} from './store'

/**
 * The Builder funnel's events, derived from the draft store so the Builder UI needs no call sites: one subscriber
 * diffs each state change into `builder_changed` (with `first` on the visit's first edit), the palette / typeface /
 * style picks, the logo upload, Add Brand to Site and Reset. The brand name and the logo never leave the browser.
 */
let first = true
let unsubscribe: (() => void) | null = null

/** Subscribe once; the cleanup it returns unsubscribes and forgets, so the next mount (StrictMode's second, or a later visit) listens again. */
export function subscribeBuilderAnalytics() {
    if (unsubscribe) return unsubscribe
    let prev = getBuilderState()
    const off = subscribeBuilder(() => {
        const next = getBuilderState()
        const changed = diff(prev, next)
        for (const c of changed) {
            track('builder_changed', {field: c.field, first})
            first = false
            if (c.field.startsWith('colors.')) track('builder_palette_picked', {role: c.field.slice(7), palette: String(c.value)})
            else if (c.field === 'type.display' || c.field === 'type.header' || c.field === 'type.body' || c.field === 'type.accent') {
                const face = String(c.value)
                track('builder_typeface_picked', {role: c.field.slice(5), face, license: typefaceOf(face)?.license === 'commercial' ? 'commercial' : 'open'})
            } else if (c.field === 'type.displayCaps' || c.field === 'type.headerCaps') track('builder_typeface_picked', {role: c.field === 'type.displayCaps' ? 'display' : 'header', face: c.field === 'type.displayCaps' ? next.type.display : next.type.header, license: 'open', caps: Boolean(c.value)})
            else if (c.field === 'styles.corners' || c.field === 'styles.density' || c.field === 'styles.shadow') track('builder_style_picked', {setting: c.field.slice(7) as 'corners' | 'density' | 'shadow', value: String(c.value)})
            else if (c.field === 'logo' && next.logo) track('builder_logo_uploaded', {size_kb: Math.round((next.logo.length * 3) / 4 / 1024)})
            else if (c.field === 'addedToSite' && next.addedToSite) track('builder_added_to_site', {})
        }
        if (changed.length > 1 && isDefault(next) && !isDefault(prev)) track('builder_reset', {had_changes: true})
        prev = next
    })
    unsubscribe = () => {
        off()
        unsubscribe = null
    }
    return unsubscribe
}

type Change = {field: string; value: unknown}

function diff(a: BuilderState, b: BuilderState): Change[] {
    const out: Change[] = []
    if (a.name !== b.name) out.push({field: 'name', value: b.name.length})
    if (a.category !== b.category) out.push({field: 'category', value: b.category})
    if (a.logo !== b.logo) out.push({field: 'logo', value: b.logo ? 'set' : 'cleared'})
    if (a.addedToSite !== b.addedToSite) out.push({field: 'addedToSite', value: b.addedToSite})
    for (const k of Object.keys(b.colors) as (keyof BuilderState['colors'])[]) if (a.colors[k] !== b.colors[k]) out.push({field: `colors.${k}`, value: b.colors[k]})
    for (const k of Object.keys(b.type) as (keyof BuilderState['type'])[]) if (a.type[k] !== b.type[k]) out.push({field: `type.${k}`, value: b.type[k]})
    for (const k of Object.keys(b.styles) as (keyof BuilderState['styles'])[]) if (a.styles[k] !== b.styles[k]) out.push({field: `styles.${k}`, value: b.styles[k]})
    return out
}

const isDefault = (s: BuilderState) => s.name === DEFAULT_STATE.name && s.category === DEFAULT_STATE.category && s.logo === null && !s.custom && JSON.stringify(s.colors) === JSON.stringify(DEFAULT_STATE.colors) && JSON.stringify(s.type) === JSON.stringify(DEFAULT_STATE.type) && JSON.stringify(s.styles) === JSON.stringify(DEFAULT_STATE.styles)
