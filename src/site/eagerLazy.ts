import {createElement, lazy, useState, type ComponentProps, type ComponentType} from 'react'

/**
 * A lazy component that renders at once when its code is already here. React.lazy suspends on its first render even
 * then, and React holds a boundary's content back for 300 ms after showing its fallback, so a page whose code had
 * arrived with the site's first script still showed a moment later (the audit, 2026-12-19: +0.17 s on the desktop
 * home page). main.tsx loads the opening page's code before the first render; anything opened later is a plain lazy
 * component, which a click's transition keeps from flashing. The choice is made once per mount, so a component that
 * started lazy never remounts when its code lands.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- any component; ComponentProps keeps its props
export function eagerLazy<C extends ComponentType<any>>(load: () => Promise<{default: C}>) {
    let ready: C | undefined
    const fetch = () => load().then((m) => {
        ready = m.default
        return m
    })
    const Lazy = lazy(fetch) as unknown as C
    function Eager(props: ComponentProps<C>) {
        const [Component] = useState<C>(() => ready ?? Lazy)
        return createElement(Component, props)
    }
    return {Component: Eager, load: fetch}
}
