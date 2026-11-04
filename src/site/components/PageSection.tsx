import {useEffect, useRef} from 'react'
import {useLocation} from 'react-router-dom'
import {track} from '../analytics'
import type {ReactNode} from 'react'
import {cn} from '../../lib/cn'
import {WaviderSmall} from '../../Components/DDWebsiteComponents/Wavider-Small'

/**
 * The wave between the hero and the content (Figma "Divider", 1256 × 9). Per Tej's Figma comment on the Tokens page
 * ("squiggly should animate (like a jelly fish)") it pulses like a bell: a quick contraction that flattens and widens
 * the crests and lifts it, then a slow relax with a small overshoot. Reduced motion: still.
 */
export function WaveDivider({className}: {className?: string}) {
    return (
        <div role="separator" className={cn("flex justify-center", className)}>
            <WaviderSmall className="w-[100px] origin-center motion-safe:[animation:dd-jelly_3.8s_ease-in-out_infinite]" />
        </div>
    )
}

/**
 * A content block in the hub's reading column (Figma: 968 wide, inset 144
 * inside the 1256 content width). Heading + prose; anything else goes in
 * `children`.
 */
export function PageSection({title, children, className}: {title?: ReactNode; children: ReactNode; className?: string}) {
    const headingRef = useSectionViewed(typeof title === 'string' ? title : undefined)
    return (
        <section className={cn("mx-auto flex w-full max-w-[968px] flex-col gap-density-lg", className)}>
            {title != null && <h2 ref={headingRef} className="header-3xl-bold text-text-primary">{title}</h2>}
            <div className="flex flex-col gap-density-md body-xl text-text-secondary">{children}</div>
        </section>
    )
}

/** The big graphic card near the bottom of a hub page (Figma: 1160 wide, e.g. the D-Exploder). */
export function GraphicBlock({children, className, minHeight = 480}: {children?: ReactNode; className?: string; minHeight?: number}) {
    return (
        <section
            className={cn("flex w-full items-center justify-center rounded-xl bg-surface-primary-elevation-2 px-7xl py-density-7xl", className)}
            style={{minHeight}}
        >
            {children ?? (
                <div aria-hidden className="flex h-full w-full items-center justify-center rounded-lg border border-dashed border-stroke-neutral-primary body-md text-text-tertiary" style={{minHeight: minHeight - 96}}>
                    Feature graphic — added after the content pass
                </div>
            )}
        </section>
    )
}

/** Reports `section_viewed` once per section per page visit, when the reader reaches its heading (sections run far
 * taller than a viewport, so the heading, not the section, is what has to be on screen). */
export function useSectionViewed(section: string | undefined) {
    const ref = useRef<HTMLHeadingElement>(null)
    const {pathname} = useLocation()
    useEffect(() => {
        const el = ref.current
        if (!el || !section || typeof IntersectionObserver === 'undefined') return
        let sent = false
        const io = new IntersectionObserver((entries) => {
            if (sent || !entries.some((e) => e.isIntersecting)) return
            sent = true
            track('section_viewed', {page: pathname, section})
            io.disconnect()
        }, {threshold: 0.5})
        io.observe(el)
        return () => io.disconnect()
    }, [section, pathname])
    return ref
}
