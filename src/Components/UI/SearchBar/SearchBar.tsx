import {type ComponentProps, forwardRef, type KeyboardEvent, useEffect, useImperativeHandle, useRef, useState} from 'react'
import {Button as BaseButton} from '@base-ui/react/button'
import {Input} from '@base-ui/react/input'
import {MagnifyingGlassIcon, XIcon} from '@phosphor-icons/react'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'
import {controlHeight} from '../../../lib/controlSize'
import {Tooltip} from '../Tooltip/Tooltip'

/**
 * SearchBar — mirrors the Figma `Search Bar` set 1:1
 * (State: Default · Hover · Active · Filled × Size: Small · Medium · Large).
 *
 * A pill on the 10% primary fill (`surface-transparent-primary-action-10`)
 * with a `stroke-subtle` outline that turns `primary-ink` on hover, while
 * focused, and while filled. A leading magnifying glass
 * (Regular weight, as in Figma), the query, and on the right either the
 * keyboard-shortcut badge (Default / Hover only) or, once there is a value,
 * a clear control: a bare Light × in a small pill hit area (4px padding, 8px
 * at Large) that takes the tertiary IconButton hover fill and a tooltip.
 *
 * Built on Base UI Input. Enter calls `onSubmit`, Escape clears (and goes no
 * further, so a dialog around the bar stays open) or blurs an empty bar (and
 * goes on), and ⌘K / Ctrl+K focuses the bar while a shortcut is shown.
 * Sizes set the body text style (md / xl / 3xl) and icon size (14 / 16 / 18).
 *
 * `generic` (Tej, 2026-10-31) takes the brand out, for internal tools and
 * text-heavy pages: a 10 % neutral fill, the neutral stroke, a stronger
 * neutral outline on hover / focus / filled, a neutral caret.
 */
export const searchBarStyles = cva(
    [
        "group flex w-full items-center overflow-clip rounded-pill border",
        "px-sm text-text-tertiary transition-[border-color,background-color,color] duration-300",
        "data-disabled:opacity-40 data-disabled:pointer-events-none",
    ],
    {
        variants: {
            // ★ Heights on the control scale (src/lib/controlSize.ts, Tej 2026-10-31), as tall as the fields, buttons
            // and chips of the same size. They were 36 / 42 / 48; each step keeps the look of the old size that maps to
            // it (docs/size-scale-migration.md): `xs` the old Small, `sm` the old Medium, `md` the old Large.
            size: {
                xs: [controlHeight.xs, "gap-2xs body-xs"],
                sm: [controlHeight.sm, "gap-xs body-md"],
                md: [controlHeight.md, "gap-xs body-xl"],
                lg: [controlHeight.lg, "gap-xs body-xl"],
            },
            generic: {
                false: [
                    "border-stroke-subtle bg-surface-transparent-primary-action-10",
                    "hover:border-primary-ink focus-within:border-primary-ink data-focused:border-primary-ink data-filled:border-primary-ink",
                ],
                true: [
                    "border-stroke-neutral-subtle bg-surface-transparent-neutral-10",
                    "hover:border-stroke-neutral-primary focus-within:border-text-secondary data-focused:border-text-secondary data-filled:border-stroke-neutral-primary",
                ],
            },
        },
        defaultVariants: {size: "md", generic: false},
    },
)

export type SearchBarVariantProps = VariantProps<typeof searchBarStyles>
export type SearchBarSize = NonNullable<SearchBarVariantProps["size"]>

/** Magnifying-glass size per bar size (Figma: 14 / 16 / 18 for the old Small to Large, now `xs` to `md`). */
export const searchBarIconSize: Record<SearchBarSize, number> = {xs: 14, sm: 16, md: 18, lg: 18}
const hintTextStyle: Record<SearchBarSize, string> = {xs: "body-xs", sm: "body-xs", md: "body-sm", lg: "body-sm"}
/** Clear control: × size and hit-area padding per bar size (Figma: 14 / 14 / 18 in 2xs / 2xs / xs). */
const clearIconSize: Record<SearchBarSize, number> = {xs: 14, sm: 14, md: 18, lg: 18}
const clearPadding: Record<SearchBarSize, string> = {xs: "p-2xs", sm: "p-2xs", md: "p-xs", lg: "p-xs"}

export type SearchBarProps = Omit<ComponentProps<"input">, "size" | "value" | "defaultValue" | "onChange" | "onSubmit"> & {
    /** Figma Size. */
    size?: SearchBarSize
    /** Neutral instead of brand-tinted: for internal tools and text-heavy pages (help, docs, settings). Default false. */
    generic?: boolean
    value?: string
    defaultValue?: string
    onValueChange?: (value: string) => void
    /** Enter. */
    onSubmit?: (value: string) => void
    /** Keyboard-shortcut badge. Default `⌘K`; pass `"Ctrl K"` for other platforms or `false` to hide. */
    shortcut?: string | false
    /**
     * Focus the bar on ⌘K / Ctrl+K. Default true while a shortcut is shown —
     * which means a bar left on its defaults CLAIMS ⌘K for the whole document.
     * If the app already owns that key, pass `shortcut={false}` (drops the
     * badge and the binding together) or `bindShortcut={false}` to keep the
     * badge as a hint the app honours itself. Dock hit this: ⌘K is its New
     * Task shortcut and a notes search bar was swallowing it.
     */
    bindShortcut?: boolean
    /** Show the clear button once there is a value. Default true. */
    clearable?: boolean
    onClear?: () => void
    disabled?: boolean
    /** Class for the input itself. `className` goes to the pill. */
    inputClassName?: string
    /** Extra props for the pill (e.g. `data-hover` / `data-focused` to render a state statically). */
    rootProps?: ComponentProps<"div">
}

export const SearchBar = forwardRef<HTMLInputElement, SearchBarProps>(
    (
        {
            size = "md",
            generic = false,
            value,
            defaultValue,
            onValueChange,
            onSubmit,
            shortcut = "⌘K",
            bindShortcut,
            clearable = true,
            onClear,
            disabled,
            placeholder = "Search",
            className,
            inputClassName,
            rootProps,
            onKeyDown,
            ...inputProps
        },
        ref,
    ) => {
        const inputRef = useRef<HTMLInputElement>(null)
        useImperativeHandle(ref, () => inputRef.current as HTMLInputElement)
        const [internal, setInternal] = useState(defaultValue ?? "")
        const current = value ?? internal
        const hasValue = current.length > 0
        const shouldBind = bindShortcut ?? Boolean(shortcut)

        const setValue = (next: string) => {
            if (value === undefined) setInternal(next)
            onValueChange?.(next)
        }
        const clear = () => {
            setValue("")
            onClear?.()
            inputRef.current?.focus()
        }

        useEffect(() => {
            if (!shouldBind || disabled) return
            const onKey = (event: globalThis.KeyboardEvent) => {
                if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
                    event.preventDefault()
                    inputRef.current?.focus()
                    inputRef.current?.select()
                }
            }
            window.addEventListener("keydown", onKey)
            return () => window.removeEventListener("keydown", onKey)
        }, [shouldBind, disabled])

        const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
            onKeyDown?.(event)
            if (event.defaultPrevented) return
            if (event.key === "Enter") onSubmit?.(current)
            if (event.key === "Escape") {
                if (hasValue) {
                    // Clearing is all this Escape does: it stops here, or a bar in a Modal, Drawer or Popover closed
                    // it too. An empty bar blurs and lets Escape go on.
                    event.preventDefault()
                    event.stopPropagation()
                    clear()
                } else inputRef.current?.blur()
            }
        }

        return (
            <div
                role="search"
                data-filled={hasValue || undefined}
                data-disabled={disabled || undefined}
                {...rootProps}
                // A landmark needs a name of its own: two search bars on one page are otherwise indistinguishable to a
                // screen reader (axe landmark-unique, 2026-09-14). It takes the same name as its input, and sits after
                // the spread so an explicit `undefined` can't leave it nameless.
                aria-label={rootProps?.["aria-label"] ?? inputProps["aria-label"] ?? placeholder}
                className={cn(searchBarStyles({size, generic}), className, rootProps?.className)}
            >
                <MagnifyingGlassIcon size={searchBarIconSize[size]} weight="regular" className="shrink-0" aria-hidden />
                <Input
                    ref={inputRef}
                    type="search"
                    // A phone's Return key reads "Search" (it read "return", or "go", by the keyboard's own guess).
                    // Before the spread, so a field that isn't a search at heart can say otherwise.
                    enterKeyHint="search"
                    // Always controlled by `current` (internal state seeded from defaultValue): an uncontrolled input kept
                    // its text when the × cleared the state (Tej 2026-09-08).
                    value={current}
                    onValueChange={(next) => setValue(next)}
                    onKeyDown={handleKeyDown}
                    disabled={disabled}
                    placeholder={placeholder}
                    className={cn(
                        "min-w-0 flex-1 bg-transparent text-text-primary outline-none placeholder:text-text-tertiary",
                        generic ? "caret-text-primary" : "caret-primary-action",
                        "[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none",
                        inputClassName,
                    )}
                    {...inputProps}
                    // After the spread: a caller passing `aria-label={undefined}` (a component forwarding an optional
                    // label, say) must not clobber the placeholder fallback and leave the input unnamed (2026-09-14).
                    aria-label={inputProps["aria-label"] ?? placeholder}
                />
                {hasValue && clearable ? (
                    // Zero-height wrapper: trailing controls overlay the padding instead of growing the row (Figma clips them the same way).
                    <span className="flex h-0 shrink-0 items-center">
                        <Tooltip content="Clear Search" side="bottom">
                            <BaseButton
                                aria-label="Clear Search"
                                onClick={clear}
                                tabIndex={-1}
                                className={cn(
                                    "flex shrink-0 cursor-pointer items-center justify-center rounded-pill text-text-tertiary transition-[background-color,color] duration-300",
                                    generic ? "hover:bg-surface-transparent-primary-10-inverted" : "hover:bg-surface-transparent-primary-action-10",
                                    "hover:text-text-primary",
                                    // Pressed (src/styles/base.css): one rung past hover.
                                    "pressable pressed:duration-100 pressed:text-text-primary",
                                    generic ? "pressed:bg-surface-transparent-primary-25-inverted" : "pressed:bg-surface-transparent-primary-action-25",
                                    "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-ink",
                                    clearPadding[size],
                                )}
                            >
                                <XIcon size={clearIconSize[size]} weight="light" aria-hidden />
                            </BaseButton>
                        </Tooltip>
                    </span>
                ) : (
                    shortcut && (
                        // Same zero-height wrapper: the badge is taller than the Small text line and must not grow the row.
                        <span className="flex h-0 shrink-0 items-center group-focus-within:hidden group-data-focused:hidden">
                            <kbd
                                aria-hidden
                                className={cn(
                                    // eslint-disable-next-line drydock/spacing-axis -- the ⌘K badge sits inside the fixed input row; Figma clips it rather than letting it grow.
                                    "rounded-2xs border border-surface-transparent-neutral-10 bg-surface-elevation-3 px-2xs py-3xs text-text-tertiary whitespace-nowrap",
                                    hintTextStyle[size],
                                )}
                            >
                                {shortcut}
                            </kbd>
                        </span>
                    )
                )}
            </div>
        )
    },
)
SearchBar.displayName = "SearchBar"
