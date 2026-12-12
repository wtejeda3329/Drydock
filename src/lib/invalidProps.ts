/**
 * A control's own `invalid`, only when set: an `aria-invalid` / `data-invalid` of `undefined` would erase the ones
 * Base UI's Field sets from its own validity. Checkbox, Radio and Toggle use it. Internal: not exported from the package.
 */
export const invalidProps = (invalid: boolean | undefined) => (invalid ? {"aria-invalid": true, "data-invalid": ""} : {})
