import {type ComponentProps, forwardRef, type KeyboardEvent, useEffect, useImperativeHandle, useRef, useState} from 'react'
import {Input} from '@base-ui/react/input'
import {MagnifyingGlassIcon, XIcon} from '@phosphor-icons/react'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'
import {IconButton} from '../IconButton/IconButton'

/**
 * SearchBar — mirrors the Figma `Search Bar` set 1:1
 * (State: Default · Hover · Active · Filled × Size: Small · Medium · Large).
 *
 * A pill on `surface-primary-elevation-2` with a `stroke-subtle` outline that
 * turns `stroke-primary` on hover and `primary-action` while focused or
 * filled. A leading magnifying glass (Regular weight, as in Figma), the
 * query, and on the right either the keyboard-shortcut badge (Default /
 * Hover only) or, once there is a value, a clear button (an xs tertiary
 * IconButton with a Light ×, which also gets its tooltip).
 *
 * Built on Base UI Input. Enter calls `onSubmit`, Escape clears (or blurs an
 * empty bar), and ⌘K / Ctrl+K focuses the bar while a shortcut is shown.
 * Sizes set the body text style (md / xl / 3xl) and icon size (14 / 16 / 18).
 */
export const searchBarStyles = cva(
    [
        "group flex w-full items-center overflow-clip rounded-pill border border-stroke-subtle bg-surface-primary-elevation-2",
        "px-density-sm py-density-xs text-text-tertiary transition-all duration-300",
        "hover:border-stroke-primary",
        "focus-within:border-primary-action data-focused:border-primary-action",
        "data-filled:border-primary-action",
        "data-disabled:opacity-40 data-disabled:pointer-events-none",
    ],
    {
        variants: {
            size: {
                sm: "gap-2xs body-md",
                md: "gap-xs body-xl",
                lg: "gap-xs body-3xl",
            },
        },
        defaultVariants: {size: "md"},
    },
)

export type SearchBarVariantProps = VariantProps<typeof searchBarStyles>
export type SearchBarSize = NonNullable<SearchBarVariantProps["size"]>

/** Magnifying-glass size per bar size (Figma: 14 / 16 / 18). */
export const searchBarIconSize: Record<SearchBarSize, number> = {sm: 14, md: 16, lg: 18}
const hintTextStyle: Record<SearchBarSize, string> = {sm: "body-md", md: "body-md", lg: "body-lg"}

export type SearchBarProps = Omit<ComponentProps<"input">, "size" | "value" | "defaultValue" | "onChange" | "onSubmit"> & {
    /** Figma Size. */
    size?: SearchBarSize
    value?: string
    defaultValue?: string
    onValueChange?: (value: string) => void
    /** Enter. */
    onSubmit?: (value: string) => void
    /** Keyboard-shortcut badge. Default `⌘K`; pass `"Ctrl K"` for other platforms or `false` to hide. */
    shortcut?: string | false
    /** Focus the bar on ⌘K / Ctrl+K. Default true while a shortcut is shown. */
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
                if (hasValue) clear()
                else inputRef.current?.blur()
            }
        }

        return (
            <div
                role="search"
                data-filled={hasValue || undefined}
                data-disabled={disabled || undefined}
                {...rootProps}
                className={cn(searchBarStyles({size}), className, rootProps?.className)}
            >
                <MagnifyingGlassIcon size={searchBarIconSize[size]} weight="regular" className="shrink-0" aria-hidden />
                <Input
                    ref={inputRef}
                    type="search"
                    value={value}
                    defaultValue={value === undefined ? defaultValue : undefined}
                    onValueChange={(next) => setValue(next)}
                    onKeyDown={handleKeyDown}
                    disabled={disabled}
                    placeholder={placeholder}
                    aria-label={inputProps["aria-label"] ?? placeholder}
                    className={cn(
                        "min-w-0 flex-1 bg-transparent text-text-primary outline-none placeholder:text-text-tertiary caret-primary-action",
                        "[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none",
                        inputClassName,
                    )}
                    {...inputProps}
                />
                {hasValue && clearable ? (
                    // Zero-height wrapper: the 38px xs IconButton overflows the row instead of growing it (Figma clips it the same way).
                    <span className="flex h-0 shrink-0 items-center">
                        <IconButton size="xs" hierarchy="tertiary" icon={XIcon} aria-label="Clear search" onClick={clear} tabIndex={-1} />
                    </span>
                ) : (
                    shortcut && (
                        // Same zero-height wrapper: the badge is taller than the Small text line and must not grow the row.
                        <span className="flex h-0 shrink-0 items-center group-focus-within:hidden group-data-focused:hidden">
                            <kbd
                                aria-hidden
                                className={cn(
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
