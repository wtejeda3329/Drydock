import {cloneElement, createElement, type ReactElement, type ReactNode} from 'react'
import {cn} from './cn'

/**
 * Base UI style `render` for our own link components: render `props` and
 * `children` onto the given element (a router `NavLink`, say) instead of
 * the fallback tag. The element keeps its own props (`to`, …); ours merge
 * on top and class names concatenate.
 */
export function renderAs(render: ReactElement | undefined, fallback: string, props: Record<string, unknown>, children: ReactNode): ReactElement {
    if (!render) return createElement(fallback, props, children)
    const element = render as ReactElement<Record<string, unknown>>
    return cloneElement(element, {...props, className: cn(props.className as string | undefined, element.props.className as string | undefined)}, children)
}
