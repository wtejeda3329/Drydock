import {useState} from 'react'
import {D1} from '../../Assets/images/LayeredD/D1.tsx'
import {D2} from '../../Assets/images/LayeredD/D2.tsx'
import {D3} from '../../Assets/images/LayeredD/D3.tsx'
import {D4} from '../../Assets/images/LayeredD/D4.tsx'
import {Bracket} from '../../Assets/images/LayeredD/Bracket.tsx'

interface DrydockLayeredDProps {
    expanded?: boolean
    onToggle?: () => void
}

const labels = [
    'The interfaces the user sees',
    'Theme & brand tokens',
    'Density & breakpoint tokens',
    'Primitive tokens',
]

function Annotation({label, visible, className}: { label: string, visible: boolean, className?: string }) {
    return (
        <div
            className={`absolute right-full top-1/2 -translate-y-1/2 items-center gap-sm pr-sm transition-opacity duration-500 ease-in-out pointer-events-none hidden lg:flex ${className || ''}`}
            style={{opacity: visible ? 1 : 0}}>
            <span className="body-2xl text-text-secondary whitespace-nowrap">{label}</span>
            <Bracket className="w-[60px] h-[100px] shrink-0"/>
        </div>
    )
}

export default function DrydockLayeredD({expanded = false, onToggle}: DrydockLayeredDProps) {
    const [hovered, setHovered] = useState(false)
    const showLabels = expanded

    return (
        <div onClick={onToggle} className="cursor-pointer"
             onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
            <div className="flex flex-col items-center hover:scale-105 transition-all ease-in-out duration-300">
                {/* D4 */}
                <div className="w-[280px] relative z-40">
                    <Annotation label={labels[0]} visible={showLabels}/>
                    <D4/>
                </div>

                {/* D3 */}
                <div className="w-[280px] relative z-30 transition-all duration-500 ease-in-out"
                     style={{marginTop: expanded ? -20 : -144}}>
                    <Annotation label={labels[1]} visible={showLabels}/>
                    <D3 hovered={hovered}/>
                </div>

                {/* D2 */}
                <div className="w-[280px] relative z-20 transition-all duration-500 ease-in-out"
                     style={{marginTop: expanded ? -20 : -140}}>
                    <Annotation label={labels[2]} visible={showLabels}/>
                    <D2/>
                </div>

                {/* D1 */}
                <div className="w-[280px] relative z-10 transition-all duration-500 ease-in-out"
                     style={{marginTop: expanded ? -20 : -134}}>
                    <Annotation label={labels[3]} visible={showLabels}/>
                    <D1/>
                </div>

                {/* Collapsed label */}
                <div className="flex items-center justify-center transition-all duration-500 ease-in-out"
                     style={{opacity: !expanded ? 1 : 0, height: !expanded ? 40 : 0, overflow: 'hidden', marginTop: 16}}>
                    <span className="body-lg text-text-tertiary">Click to learn more</span>
                </div>
            </div>
        </div>
    )
}
