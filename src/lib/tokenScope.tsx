import {useCallback, useState} from 'react'

/**
 * Nearest element that scopes Drydock tokens (`[data-brand]`). Portaled
 * popups (tooltips, menus, dropdowns) must land inside it, or the `--dd-*`
 * custom properties never resolve when an app scopes tokens to a subtree
 * rather than `<html>` — Storybook does exactly that.
 */
export const findTokenScope = (el: HTMLElement | null) => (el?.closest("[data-brand]") as HTMLElement | null) ?? null

/**
 * `[container, triggerRef]` — attach `triggerRef` to the trigger element and
 * pass `container` to the Base UI `Portal`. `undefined` (no scope found)
 * lets Base UI fall back to `document.body`. Components that can render
 * without a trigger (controlled dialogs) attach it to a hidden `<span>`
 * placed where the component sits, see `TokenScopeMarker`.
 */
export function useTokenScope(): [HTMLElement | undefined, (el: HTMLElement | null) => void] {
    const [container, setContainer] = useState<HTMLElement | null>(null)
    const triggerRef = useCallback((el: HTMLElement | null) => setContainer(findTokenScope(el)), [])
    return [container ?? undefined, triggerRef]
}

/** A hidden marker that locates the token scope for components rendered without a trigger. */
export function TokenScopeMarker({markerRef}: {markerRef: (el: HTMLElement | null) => void}) {
    return <span ref={markerRef} hidden aria-hidden data-token-scope-marker="" />
}
