import {cloneElement, createElement, type ReactElement, type ReactNode, type Ref} from 'react'
import {cn} from './cn'

export type RenderAsProps = Record<string, unknown> & {
    /** Base UI style `render`: the element to render onto (a router `NavLink`, say). */
    render?: ReactElement
    /** Fallback tag when there is no `render`. */
    as: string
    ref?: Ref<unknown>
    children?: ReactNode
}

/**
 * Base UI style `render` for our own link components: renders the other
 * props and `children` onto `render` (a router `NavLink`, say) instead of
 * the `as` tag. The element keeps its own props (`to`, …); ours merge on
 * top and class names concatenate. A component (not a helper call) so the
 * forwarded `ref` travels as a JSX prop — the React Compiler lint flags a
 * ref passed to a plain function during render.
 */
export function RenderAs({render, as, children, ...props}: RenderAsProps): ReactElement {
    if (!render) return createElement(as, props, children)
    const element = render as ReactElement<Record<string, unknown>>
    return cloneElement(element, {...props, className: cn(props.className as string | undefined, element.props.className as string | undefined)}, children)
}
