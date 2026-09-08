import {useLayoutEffect, useRef, useState, type ReactNode} from 'react'

/** Animates its own height to follow its content (ResizeObserver), so a panel whose tab changes glides instead of jumping. */
export function AnimatedHeight({children, className}: {children: ReactNode; className?: string}) {
    const inner = useRef<HTMLDivElement>(null)
    const [height, setHeight] = useState<number | undefined>(undefined)
    useLayoutEffect(() => {
        const el = inner.current
        if (!el) return
        const measure = () => setHeight(el.getBoundingClientRect().height)
        measure()
        const ro = new ResizeObserver(measure)
        ro.observe(el)
        return () => ro.disconnect()
    }, [])
    return (
        <div className={className} style={{height, overflow: 'hidden', transition: 'height 300ms cubic-bezier(0.16, 1, 0.3, 1)'}}>
            <div ref={inner}>{children}</div>
        </div>
    )
}
