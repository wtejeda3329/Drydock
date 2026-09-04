import {type ReactNode, useRef, useState} from 'react'
import {PlusIcon} from '@phosphor-icons/react'
import type {Icon} from '@phosphor-icons/react/dist/lib/types'
import {AccordionConnector} from './AccordionConnector'

interface AccordionProps {
    icon: Icon
    title: string
    children: ReactNode
    isOpen: boolean
    onToggle: () => void
    elevation?: number
    size?: 'sm' | 'md' | 'lg'
}

const sizeConfig = {
    sm: {
        padding: '10px 16px 8px',
        minHeight: 40,
        iconSize: 20,
        plusSize: 14,
        buttonSize: 40,
        connectorRight: 48,
        connectorTop: 20,
        connectorHeight: 40,
        titleClass: 'header-sm-medium',
        bodyClass: 'body-lg',
        bodyIndent: 28,
    },
    md: {
        padding: '18px 20px 16px',
        minHeight: 64,
        iconSize: 28,
        plusSize: 20,
        buttonSize: 64,
        connectorRight: 74,
        connectorTop: 32,
        connectorHeight: 64,
        titleClass: 'header-md-medium',
        bodyClass: 'body-xl',
        bodyIndent: 40,
    },
    lg: {
        padding: 'clamp(12px, 3vw, 36px) clamp(16px, 2vw, 24px)',
        minHeight: 'clamp(48px, 10vw, 124px)' as string | number,
        iconSize: 'clamp(24px, 4vw, 48px)',
        plusSize: 'clamp(20px, 3vw, 40px)',
        buttonSize: 'clamp(48px, 10vw, 124px)',
        connectorRight: 136,
        connectorTop: 62,
        connectorHeight: 123,
        titleClass: 'header-xl-medium',
        bodyClass: 'body-xl',
        bodyIndent: 'clamp(36px, 5vw, 60px)',
    },
}

export function Accordion({
                              icon: IconComponent,
                              title,
                              children,
                              isOpen,
                              onToggle,
                              elevation = 2,
                              size = 'lg'
                          }: AccordionProps) {
    const [hovered, setHovered] = useState(false)
    const contentRef = useRef<HTMLDivElement>(null)
    const showConnector = hovered && !isOpen

    const bg = `var(--dd-surface-primary-elevation-${elevation})`
    const hoverOverlayOpacity = hovered && !isOpen ? 1 : 0
    const s = sizeConfig[size]

    return (
        <div
            className="relative flex cursor-pointer select-auto"
            style={{gap: size === 'sm' ? 16 : size === 'md' ? 20 : 24}}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onClick={onToggle}
        >
            {/* Left: pill when closed, card when open */}
            <div
                className="flex-1 overflow-hidden transition-all duration-500 ease-in-out relative z-10"
                style={{
                    background: bg,
                    borderRadius: isOpen ? 'var(--dd-corner-xl)' : '100px',
                    padding: s.padding,
                    minHeight: s.minHeight,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-start',
                }}
            >
                {/* Hover overlay */}
                <div
                    className="absolute inset-0 bg-surface-transparent-primary-action-10 transition-opacity duration-300 ease-in-out pointer-events-none"
                    style={{opacity: hoverOverlayOpacity, borderRadius: 'inherit'}}
                />

                <div className="flex items-center gap-sm shrink-0 relative">
                    <IconComponent className="text-text-primary shrink-0" weight="light"
                                   style={{width: s.iconSize, height: s.iconSize}}/>
                    <span
                        className={`${s.titleClass} text-text-primary ${isOpen ? '' : 'whitespace-nowrap overflow-hidden text-ellipsis'}`}>{title}</span>
                </div>

                <div
                    className="overflow-hidden transition-all duration-500 ease-in-out relative"
                    style={{
                        maxHeight: isOpen ? contentRef.current?.scrollHeight ?? 0 : 0,
                        opacity: isOpen ? 1 : 0,
                        marginTop: isOpen ? 'var(--dd-space-md)' : 0,
                    }}
                >
                    <div ref={contentRef} className={`${s.bodyClass} text-text-secondary`}
                         style={{paddingLeft: s.bodyIndent}}>{children}</div>
                </div>
            </div>

            {/* Connector — centered in the gap, scales from center outward */}
            <AccordionConnector
                fill={bg}
                hoverFill="var(--dd-surface-transparent-primary-action-10)"
                showHover={showConnector}
                className="absolute pointer-events-none transition-all duration-500 ease-in-out z-0 hidden lg:block"
                style={{
                    right: s.connectorRight,
                    top: s.connectorTop,
                    height: s.connectorHeight,
                    width: 'auto',
                    transform: `translate(50%, -50%) scale(${showConnector ? 1 : 0})`,
                    transformOrigin: 'center center',
                    opacity: showConnector ? 1 : 0,
                }}
            />

            {/* Right: circle when closed, rounded square when open */}
            <div
                className="shrink-0 flex items-center justify-center transition-all duration-500 ease-in-out self-start relative z-10 overflow-hidden"
                style={{
                    background: bg,
                    width: s.buttonSize,
                    height: s.buttonSize,
                    borderRadius: isOpen ? 'var(--dd-corner-lg)' : '100px',
                }}
            >
                {/* Hover overlay */}
                <div
                    className="absolute inset-0 bg-surface-transparent-primary-action-10 transition-opacity duration-300 ease-in-out pointer-events-none"
                    style={{opacity: hoverOverlayOpacity, borderRadius: 'inherit'}}
                />

                <PlusIcon
                    className="text-text-primary transition-transform duration-500 ease-in-out relative"
                    style={{
                        transform: isOpen ? 'rotate(45deg)' : 'rotate(0deg)',
                        width: s.plusSize,
                        height: s.plusSize
                    }}
                />
            </div>
        </div>
    )
}
