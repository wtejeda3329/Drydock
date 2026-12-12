import {useMemo} from 'react'
import {buildBrandCss, checkDerivedBrands, deriveBrand} from './derive'
import {useSavedBrands} from './siteBrands'
import {useBuilder, type BuilderState} from './store'

// Dev only: every starting brand × every primary palette, checked once per load (≈60 ms, after the first render) — a
// derived stroke that leaves its primary, or a black-and-white start that drifts from its brand file, is a console
// error, which the Playwright sweeps fail on.
if (import.meta.env.DEV) setTimeout(() => { for (const problem of checkDerivedBrands()) console.error(`[Builder] ${problem}`) }, 0)

// A brand that fails to derive (a palette renamed since it was saved, say) is skipped rather than taking the site down.
const cssFor = (state: BuilderState, key: string) => {
    try {
        return buildBrandCss(deriveBrand(state), key, {display: state.type.displayCaps, header: state.type.headerCaps}).css
    } catch {
        return ''
    }
}

/**
 * The custom brand's `[data-brand="custom"]` blocks plus one block per saved brand (`[data-brand="saved-…"]`), site-wide,
 * so "Add Brand to This Site" and "Save and Add Another" can theme every page.
 */
export function CustomBrandStyle() {
    const [state] = useBuilder()
    const saved = useSavedBrands()
    const css = useMemo(() => [cssFor(state, 'custom'), ...saved.map((b) => cssFor(b.state, b.id))].join('\n'), [state, saved])
    return <style>{css}</style>
}
