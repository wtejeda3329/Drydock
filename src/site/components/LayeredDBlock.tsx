import {useState} from 'react'
import {LayeredDGrid} from '../../Assets/images/LayeredD/LayeredDGrid'
import DrydockLayeredD from '../../Components/DDWebsiteComponents/DrydockLayeredD'

/**
 * The exploded, layered D on its grid — the homepage's brand-architecture
 * graphic, reused at the bottom of the Tokens page (Figma "D-Exploder").
 * Same container as the homepage section: elevation-2, grid at 20 %, the D
 * expands on click.
 */
export function LayeredDBlock({defaultExpanded = false}: {
    /** Start exploded (the Tokens page); the homepage starts stacked. */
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
