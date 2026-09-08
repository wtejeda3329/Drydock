import {useMemo} from 'react'
import {buildBrandCss, deriveBrand} from './derive'
import {useSavedBrands} from './siteBrands'
import {useBuilder, type BuilderState} from './store'

const cssFor = (state: BuilderState, key: string) => buildBrandCss(deriveBrand(state), key, {display: state.type.displayCaps, header: state.type.headerCaps}).css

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
