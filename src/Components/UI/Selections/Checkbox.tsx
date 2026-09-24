import {forwardRef} from 'react'
import {MenuItem, type MenuItemProps} from './MenuItem'

/**
 * Checkbox — a standalone checkbox row.
 *
 * ⚠️ This is `MenuItem type="checkbox"` under a findable name, and that is
 * the entire point. The component existed all along — standalone it is a
 * real Base UI `Checkbox` with `role="checkbox"`, a hidden input and the
 * `pill` shape meant for a row on its own — but it is NAMED for menus and
 * LIVES in `Selections`, and nothing outside its own doc block said the
 * checkbox was in there.
 *
 * A product searching the exports for "Checkbox" found nothing, which is
 * exactly the wrong answer, and built its own. Tej caught it on the screen
 * (2026-09-23); the component that should never have existed is gone.
 *
 * So: same component, same behaviour, discoverable name. Reach for
 * `MenuItem` directly when the row is INSIDE a menu, where the host owns its
 * size, type and focus.
 */
export type CheckboxProps = Omit<MenuItemProps, "type">

export const Checkbox = forwardRef<HTMLSpanElement, CheckboxProps>((props, ref) => (
    <MenuItem ref={ref} type="checkbox" {...props} />
))
Checkbox.displayName = "Checkbox"

/**
 * Radio — a standalone radio row, for the same reason.
 *
 * ⚠️ One of many: put these inside a `MenuItemGroup` so arrow keys move
 * between them and only one can be chosen. A lone radio is a checkbox that
 * cannot be unchecked.
 */
export type RadioProps = Omit<MenuItemProps, "type">

export const Radio = forwardRef<HTMLSpanElement, RadioProps>((props, ref) => (
    <MenuItem ref={ref} type="radio" {...props} />
))
Radio.displayName = "Radio"
