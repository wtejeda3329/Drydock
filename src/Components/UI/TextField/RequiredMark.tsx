/**
 * The asterisk that says a field will be needed.
 *
 * ⚠️ Nothing in the system marked one. `TextField` did not take `required`
 * at all and `Dropdown` took it, passed it to the control for validation,
 * and drew nothing — so every field LOOKED optional and the only way to
 * find out otherwise was to press the button and be told off. That is a bad
 * way to learn it on a five-field address and a worse one on a checkout.
 *
 * ⚠️ `status-error`, because it is the only colour in the system that means
 * "this will stop you". After the label, because that is where people
 * already look for it.
 *
 * ⚠️ `aria-hidden`, with a real "(required)" beside it. "Star" read aloud
 * is not information. The prop also sets `required` on the CONTROL, so
 * assistive tech learns it from the field itself rather than from a
 * decoration near it — this is the drawing, not the semantics.
 *
 * **Mark the required ones, not the optional ones.** Both conventions
 * exist and mixing them is what confuses people. Where nearly every field
 * is required — a checkout — say so once above the form and mark only the
 * exceptions.
 *
 * **An asterisk is not a substitute for an error.** It says a field will be
 * needed; the error says what went wrong. A form needs both.
 */
export function RequiredMark() {
    return (
        <>
            <span aria-hidden className="text-status-error">
                *
            </span>
            <span className="sr-only">(required)</span>
        </>
    )
}
