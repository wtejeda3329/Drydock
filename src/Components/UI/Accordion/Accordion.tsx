import {type ReactNode, useRef, useState} from 'react'
import {PlusIcon} from '@phosphor-icons/react'
import type {Icon} from '@phosphor-icons/react/dist/lib/types'
import {AccordionConnector} from './AccordionConnector'

/**
 * Accordion — mirrors the Figma `Accordion` set 1:1 (State × Size).
 *
 * Closed: a pill (label + icon) beside a circle button, separated by a 24px gap.
 * Hover:  both step up one surface elevation and the organic connector bridges the gap.
 * Open:   the pill becomes a card (corner-sm / md / xl per size) with body copy
 *         indented under the title; the + rotates into ×.
 *
 * Sizes (Figma Small / Medium / Large): 48 / 70 / 124px rows.
 */
interface AccordionProps {
    icon: Icon
    title: string
    children: ReactNode
    isOpen: boolean
    onToggle: () => void
    /** Base surface elevation (1–5). Hover uses the next elevation up. */
    elevation?: number
    size?: 'sm' | 'md' | 'lg'
}

const sizeConfig = {
    sm: {
        paddingY: 'var(--dd-space-sm)',    // 12
        paddingX: 'var(--dd-space-md)',    // 16
        buttonSize: 48,
        iconSize: 20,
        plusSize: 20,
        titleClass: 'header-sm-medium',    // 16
        bodyClass: 'body-lg',              // 14
        cardRadius: 'var(--dd-corner-sm)',
    },
    md: {
        paddingY: 'var(--dd-space-lg)',    // 20
        paddingX: 'var(--dd-space-4xl)',   // 36
        buttonSize: 70,
        iconSize: 28,
        plusSize: 28,
        titleClass: 'header-md-medium',    // 20
        bodyClass: 'body-xl',              // 16
        cardRadius: 'var(--dd-corner-md)',
    },
    lg: {
        paddingY: 'var(--dd-space-5xl)',   // 40
        paddingX: 'var(--dd-space-4xl)',   // 36
        buttonSize: 124,
        iconSize: 48,
        plusSize: 40,
        titleClass: 'header-2xl-medium',   // 32
        bodyClass: 'body-2xl',             // 18
        cardRadius: 'var(--dd-corner-xl)',
    },
} as const

const ROW_GAP = 'var(--dd-space-xl)'        // 24 between pill and button
const INNER_GAP = 'var(--dd-space-xs)'      // 8 between icon and title / body
const EXPANDED_PADDING_X = 'var(--dd-space-4xl)' // 36 on every size once open

export function Accordion({
                              icon: IconComponent,
                              title,
                              children,
                              isOpen,
                              onToggle,
                              elevation = 2,
                              size = 'lg',
                          }: AccordionProps) {
    const [hovered, setHovered] = useState(false)
    const contentRef = useRef<HTMLDivElement>(null)
    const s = sizeConfig[size]
    const showConnector = hovered && !isOpen

    // Hover steps up one elevation (Figma). Elevation 5 has nowhere to go, so it
    // falls back to the transparent primary-action overlay via color-mix.
    const bg = `var(--dd-surface-primary-elevation-${elevation})`
    const hoverBg = elevation < 5
        ? `var(--dd-surface-primary-elevation-${elevation + 1})`
        : `color-mix(in srgb, var(--dd-surface-transparent-primary-action-10), ${bg})`
    const fill = hovered && !isOpen ? hoverBg : bg
    const btn = `${s.buttonSize}px`

    return (
        <div
            className="relative flex items-start cursor-pointer select-auto"
            style={{gap: ROW_GAP}}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onClick={onToggle}
        >
            {/* Left: pill when closed, card when open */}
            <div
                className="flex-1 min-w-0 overflow-hidden transition-all duration-500 ease-in-out relative z-10 flex flex-col"
                style={{
                    background: fill,
                    borderRadius: isOpen ? s.cardRadius : 'var(--dd-corner-pill)',
                    padding: `${s.paddingY} ${isOpen ? EXPANDED_PADDING_X : s.paddingX}`,
                    minHeight: s.buttonSize,
                    justifyContent: 'center',
                    gap: isOpen ? INNER_GAP : 0,
                }}
            >
                <div className="flex items-center shrink-0 relative" style={{gap: INNER_GAP}}>
                    <IconComponent
                        className="text-text-primary shrink-0"
                        weight="light"
                        style={{width: s.iconSize, height: s.iconSize}}
                    />
                    <span
                        className={`${s.titleClass} text-text-primary ${isOpen ? '' : 'whitespace-nowrap overflow-hidden text-ellipsis'}`}
                    >
                        {title}
                    </span>
                </div>

                <div
                    className="overflow-hidden transition-all duration-500 ease-in-out relative"
                    style={{
                        maxHeight: isOpen ? contentRef.current?.scrollHeight ?? 0 : 0,
                        opacity: isOpen ? 1 : 0,
                    }}
                >
                    {/* Body sits under the title, indented by the icon width + gap */}
                    <div
                        ref={contentRef}
                        className={`${s.bodyClass} text-text-secondary`}
                        style={{paddingLeft: `calc(${s.iconSize}px + ${INNER_GAP})`}}
                    >
                        {children}
                    </div>
                </div>
            </div>

            {/* Connector — centred in the gap, as tall as the button, only on hover while closed */}
            <AccordionConnector
                fill={bg}
                hoverFill={hoverBg}
                showHover={showConnector}
                className="absolute pointer-events-none transition-all duration-500 ease-in-out z-0 hidden lg:block"
                style={{
                    right: `calc(${btn} + ${ROW_GAP} / 2)`,
                    top: `calc(${btn} / 2)`,
                    height: btn,
                    width: 'auto',
                    transform: `translate(50%, -50%) scale(${showConnector ? 1 : 0})`,
                    transformOrigin: 'center center',
                    opacity: showConnector ? 1 : 0,
                }}
            />

            {/* Right: circle when closed, rounded square when open */}
            <div
                className="shrink-0 flex items-center justify-center transition-all duration-500 ease-in-out relative z-10 overflow-hidden"
                style={{
                    background: fill,
                    width: btn,
                    height: btn,
                    borderRadius: isOpen ? s.cardRadius : 'var(--dd-corner-pill)',
                }}
            >
                <PlusIcon
                    className="text-text-primary transition-transform duration-500 ease-in-out relative"
                    style={{
                        transform: isOpen ? 'rotate(45deg)' : 'rotate(0deg)',
                        width: s.plusSize,
                        height: s.plusSize,
                    }}
                />
            </div>
        </div>
    )
}
