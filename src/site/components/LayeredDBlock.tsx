import {useState} from 'react'
import {LayeredDGrid} from '../../Assets/images/LayeredD/LayeredDGrid'
import DrydockLayeredD from '../../Components/DDWebsiteComponents/DrydockLayeredD'

/**
 * The exploded, layered D on its grid, at the bottom of the Tokens page
 * (Figma "D-Exploder"): elevation-2, grid at 20 %, the D expands on click.
 * It was the home page's brand-architecture section too, until the home
 * hero's drawing of the layers took its place (2026-12-21).
 */
export function LayeredDBlock({defaultExpanded = false}: {
    /** Start exploded (the Tokens page does). */
    defaultExpanded?: boolean
}) {
    const [expanded, setExpanded] = useState(defaultExpanded)
    return (
        <div className="relative z-0 flex min-h-[50vh] w-full flex-col items-center justify-center overflow-hidden rounded-2xl bg-surface-primary-elevation-2">
            <div className="absolute inset-0 flex max-h-full w-full max-w-full flex-col items-center justify-center opacity-20">
                <LayeredDGrid className="h-[90%]" />
            </div>
            <div className="relative flex items-center justify-center px-xl py-density-7xl">
                <DrydockLayeredD expanded={expanded} onToggle={() => setExpanded(!expanded)} />
            </div>
        </div>
    )
}
