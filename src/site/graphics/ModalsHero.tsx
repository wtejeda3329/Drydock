import {useState, type MouseEvent, type PointerEvent} from 'react'
import {ComponentsHero, cu} from './ComponentsHero'
import {MODAL, ModalLayer, PHONE, PhoneLayer} from './ModalsLayer'

/**
 * Modals hero — the Components template with the phone (Figma 3370:7220) and the "Is This a Modal?" slab
 * (3371:7750) on top, each under Figma's Paper-Shadow-lg. Interactive (Tej, 2026-09-09): the two pills have the
 * real Button hovers — Continue goes to secondary-action-hover, Cancel takes a 10% secondary-action overlay — the
 * deselected radio shows a hover ring, and clicking Yes or No actually selects it (the dot and the contrast swap).
 */
const SHADOW = 'drop-shadow(0 4px 3px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 12px 8px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 -12px 12px var(--dd-shadow-colors-themed-shadow-color))'
type Option = 'yes' | 'no'
const hitOf = (e: PointerEvent<SVGSVGElement> | MouseEvent<SVGSVGElement>) => (e.target as Element).getAttribute('data-hit')

export function ModalsHero({className}: {className?: string}) {
    const [selected, setSelected] = useState<Option>('yes')
    const [hover, setHover] = useState<string | null>(null)
    return (
        <ComponentsHero className={className}>
            <PhoneLayer className="absolute overflow-visible" style={{left: cu(PHONE.left), top: cu(PHONE.top), width: cu(PHONE.w), height: cu(PHONE.h), filter: SHADOW}} />
            <ModalLayer
                data-selected={selected}
                data-hover={hover ?? undefined}
                className="group/modal absolute overflow-visible"
                style={{left: cu(MODAL.left), top: cu(MODAL.top), width: cu(MODAL.w), height: cu(MODAL.h), filter: SHADOW}}
                onPointerOver={e => { const h = hitOf(e); if (h !== null) setHover(h) }}
                onPointerOut={e => { const h = hitOf(e); if (h !== null) setHover(v => (v === h ? null : v)) }}
                onClick={e => { const h = hitOf(e); if (h === 'yes' || h === 'no') setSelected(h) }}
            />
            <style>{`
                .group\\/modal { pointer-events: none; }
                .group\\/modal [data-hit] { pointer-events: all; cursor: pointer; }
                /* the buttons: the real Button hovers, in the modal's secondary palette */
                .group\\/modal [data-part="continue-face"] { transition: fill 150ms ease; }
                .group\\/modal[data-hover="continue"] [data-part="continue-face"] { fill: var(--dd-secondary-action-hover); }
                .group\\/modal [data-part="cancel-hover"] { opacity: 0; transition: opacity 150ms ease; }
                .group\\/modal[data-hover="cancel"] [data-part="cancel-hover"] { opacity: 1; }
                /* the radios: the selected option is secondary-contrast with its dot, the other secondary-accent without */
                .group\\/modal [data-option] path { fill: var(--dd-secondary-accent); transition: fill 150ms ease, opacity 150ms ease; }
                .group\\/modal [data-option] [data-part="dot"], .group\\/modal [data-option] [data-part="dot-ext"] { opacity: 0; }
                .group\\/modal[data-selected="yes"] [data-option="yes"] path, .group\\/modal[data-selected="no"] [data-option="no"] path { fill: var(--dd-secondary-contrast); }
                .group\\/modal[data-selected="yes"] [data-option="yes"] [data-part="dot"], .group\\/modal[data-selected="yes"] [data-option="yes"] [data-part="dot-ext"],
                .group\\/modal[data-selected="no"] [data-option="no"] [data-part="dot"], .group\\/modal[data-selected="no"] [data-option="no"] [data-part="dot-ext"] { opacity: 1; }
                /* hover ring behind a deselected option */
                .group\\/modal [data-halo] { opacity: 0; transition: opacity 150ms ease; }
                .group\\/modal[data-hover="yes"]:not([data-selected="yes"]) [data-halo="yes"], .group\\/modal[data-hover="no"]:not([data-selected="no"]) [data-halo="no"] { opacity: 1; }
            `}</style>
        </ComponentsHero>
    )
}
