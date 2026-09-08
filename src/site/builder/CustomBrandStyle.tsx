import {useMemo} from 'react'
import {buildBrandCss, deriveBrand} from './derive'
import {useBuilder} from './store'

/** The custom brand's `[data-brand="custom"]` blocks, site-wide, so "Add Brand to Site" can theme every page. */
export function CustomBrandStyle() {
    const [state] = useBuilder()
    const css = useMemo(() => buildBrandCss(deriveBrand(state), 'custom', {display: state.type.displayCaps, header: state.type.headerCaps}).css, [state])
    return <style>{css}</style>
}
