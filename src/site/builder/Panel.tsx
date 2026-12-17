import {useLayoutEffect, useRef, useState, type ReactNode} from 'react'
import {CurrencyCircleDollarIcon, InfoIcon, UploadSimpleIcon, WarningIcon, XIcon} from '@phosphor-icons/react'
import {Button} from '../../Components/UI/Button/Button'
import {Dropdown} from '../../Components/UI/Selections/Dropdown'
import {menuItemGlyphSize} from '../../Components/UI/Selections/MenuItem'
import {Toggle} from '../../Components/UI/Selections/Toggle'
import {TextField} from '../../Components/UI/TextField/TextField'
import {PillTab} from '../../Components/UI/Tabs/PillTab'
import {PillTabBar} from '../../Components/UI/Tabs/PillTabBar'
import {TabPanel, Tabs} from '../../Components/UI/Tabs/Tabs'
import {Tooltip} from '../../Components/UI/Tooltip/Tooltip'
import {cn} from '../../lib/cn'
import {AlertDialogue} from '../../Components/UI/Notifications/AlertDialogue'
import {AnimatedHeight} from './AnimatedHeight'
import {BrandMark} from './BrandMark'
import {MAX_FILE, toBrandMark, toDataUrl} from './logo'
import {CATEGORY_LABEL, PALETTES, brandInks, humanize, paletteSteps, startingTheme} from './derive'
import {COMMERCIAL_NOTE, TAG_INFO, TAG_LABEL, TYPEFACES, typefaceOf, type TypefaceTag} from './typefaces'
import type {BuilderState, Category} from './store'

type Set = (patch: Partial<BuilderState> | ((s: BuilderState) => BuilderState)) => void

/** Figma: "Primary Color: Arctic Cyan" — the label in text-secondary, the pick in the role's own ink; the selected tile rings in the role's contrast. */
const ROLES = [
    ['primary', 'Primary Color', 'text-primary-action', 'ring-primary-contrast', 'Your main action color: buttons, links, focus rings, the primary surfaces and their transparents all derive from it.'],
    ['secondary', 'Secondary Color', 'text-secondary-action', 'ring-secondary-contrast', 'The supporting action color and the secondary surfaces.'],
    ['tertiary', 'Tertiary Color', 'text-tertiary-action', 'ring-tertiary-contrast', 'The third action color, used sparingly, and the tertiary surfaces.'],
    ['accent1', 'Splash 1', 'text-splash-1', 'ring-text-primary', 'Accent colors for brand moments — charts, tags, highlights. They never carry actions.'],
    ['accent2', 'Splash 2', 'text-splash-2', 'ring-text-primary', 'Second accent.'],
    ['accent3', 'Splash 3', 'text-splash-3', 'ring-text-primary', 'Third accent.'],
    ['accent4', 'Splash 4', 'text-splash-4', 'ring-text-primary', 'Fourth accent.'],
] as const

/** Figma's field label: body copy in text-tertiary with a 16px info glyph carrying the tooltip. */
function FieldLabel({children, tooltip}: {children: ReactNode; tooltip?: ReactNode}) {
    return (
        <span className="flex items-center gap-2xs body-md text-text-tertiary">
            {children}
            {tooltip != null && (
                <Tooltip content={tooltip} openOnClick>
                    <span tabIndex={0} aria-label="More about this setting" className="inline-flex size-[16px] cursor-help items-center justify-center rounded-pill border border-stroke-subtle text-[10px] text-text-tertiary transition-colors hover:text-text-primary focus-visible:outline-2 focus-visible:outline-primary-action">?</span>
                </Tooltip>
            )}
        </span>
    )
}

/** Figma 3470:6542: 56px solid tiles (the palette's 500 step), corner-2xs, 12 apart; the pick carries a 2px ring in the role's contrast color. */
function PaletteGrid({value, onChange, label, ring}: {value: string; onChange: (p: string) => void; label: string; ring: string}) {
    return (
        <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-sm">
            {PALETTES.map((p) => {
                const steps = Object.fromEntries(paletteSteps(p))
                const on = p === value
                return (
                    <Tooltip key={p} content={humanize(p)}>
                        <button
                            type="button"
                            role="radio"
                            aria-checked={on}
                            aria-label={humanize(p)}
                            onClick={() => onChange(p)}
                            className={cn('size-[56px] cursor-pointer rounded-2xs transition-[transform,box-shadow] hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-action', on && cn('ring-2 ring-offset-2 ring-offset-surface-elevation-0', ring))}
                            style={{background: steps['500']}}
                        />
                    </Tooltip>
                )
            })}
        </div>
    )
}


/**
 * A typeface dropdown: every option set in its own face, the search first, then a multi-select style filter (a face
 * can carry several tags; each row explains its tag in a tooltip) the search respects, and the trigger showing the
 * pick in that face. Too tall for the space under
 * the trigger, so it opens beside the panel at 80vh (Base UI drops it below on narrow screens) and the list scrolls.
 */
function TypefaceField({label, tooltip, value, onChange}: {label: string; tooltip: ReactNode; value: string; onChange: (name: string) => void}) {
    const [tags, setTags] = useState<TypefaceTag[]>([])
    const options = TYPEFACES.filter((t) => tags.length === 0 || t.tags.some((x) => tags.includes(x))).map((t) => ({
        value: t.name,
        label: t.name,
        style: {fontFamily: `'${t.name}', sans-serif`},
        // Commercial faces carry the Phosphor dollar glyph at the row's own glyph size, with the licensing note as a tooltip;
        // the visually hidden text reaches screen readers.
        render: t.license === 'commercial' ? (
            <span className="flex items-center gap-xs">
                {t.name}
                <Tooltip content={COMMERCIAL_NOTE}>
                    <span className="inline-flex text-text-secondary"><CurrencyCircleDollarIcon size={menuItemGlyphSize.display.leading} weight="regular" aria-hidden /><span className="sr-only"> (commercial license required)</span></span>
                </Tooltip>
            </span>
        ) : undefined,
    }))
    const commercial = typefaceOf(value)?.license === 'commercial'
    return (
        <Dropdown
            size="display"
            label={label}
            tooltip={tooltip}
            searchable
            searchPlaceholder="Search typefaces"
            emptyMessage="No typeface matches."
            helper={commercial ? COMMERCIAL_NOTE : undefined}
            options={options}
            value={options.some((o) => o.value === value) ? value : null}
            onValueChange={(v) => { const next = Array.isArray(v) ? v[0] : v; if (next) onChange(next) }}
            placeholder={value}
            triggerProps={{style: {fontFamily: `'${value}', sans-serif`}}}
            popupSide="left"
            menuClassName="h-[80vh] w-[400px]"
            popupHeader={
                <Dropdown
                    size="lg"
                    multiple
                    placeholder="All styles"
                    options={STYLE_OPTIONS}
                    value={tags}
                    onValueChange={(v) => setTags((Array.isArray(v) ? v : []) as TypefaceTag[])}
                    formatMultiple={(_, values) => values.map((v) => TAG_LABEL[v as TypefaceTag]).join(', ')}
                    triggerProps={{'aria-label': 'Filter by style'}}
                    fieldClassName="w-full"
                    className="w-full"
                />
            }
        />
    )
}


/** The style filter's rows: the tag, then the same info glyph the field labels use, carrying the tag's explanation. */
const STYLE_OPTIONS = (Object.keys(TAG_INFO) as TypefaceTag[]).map((tag) => ({
    value: tag,
    label: TAG_LABEL[tag],
    render: (
        <span className="flex items-center gap-2xs">
            {TAG_LABEL[tag]}
            <Tooltip content={TAG_INFO[tag]} side="right" openOnClick>
                <span tabIndex={0} role="img" aria-label={`About ${TAG_LABEL[tag]}`} className="inline-flex cursor-help rounded-xs text-text-tertiary outline-none hover:text-text-primary focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-primary-action">
                    <InfoIcon size={14} weight="regular" />
                </span>
            </Tooltip>
        </span>
    ),
}))

/** Figma: a starting brand's row shows its name over three bars — primary, then shorter secondary and tertiary. */
function ThemeOption({category, theme}: {category: Category; theme: 'dark' | 'light'}) {
    const [primary, secondary, tertiary] = brandInks(category, theme)
    return (
        <span className="flex flex-col gap-2xs">
            <span>{CATEGORY_LABEL[category]}</span>
            <span aria-hidden className="flex items-center gap-2xs">
                <span className="h-[6px] w-[72px] rounded-pill" style={{background: primary}} />
                <span className="h-[6px] w-[36px] rounded-pill" style={{background: secondary}} />
                <span className="h-[6px] w-[20px] rounded-pill" style={{background: tertiary}} />
            </span>
        </span>
    )
}

/**
 * Starting Theme: the brand the draft builds on. Any change at all — name, logo, color, type or style — flips it to
 * "Custom"; going back to a starting theme replaces the color, type and style picks, so it asks first.
 */
function StartingThemeField({state, set, theme}: {state: BuilderState; set: Set; theme: 'dark' | 'light'}) {
    const [pending, setPending] = useState<Category | null>(null)
    const value = state.custom ? 'custom' : state.category
    const options = [
        ...(Object.keys(CATEGORY_LABEL) as Category[]).map((c) => ({value: c, label: CATEGORY_LABEL[c], render: <ThemeOption category={c} theme={theme} />})),
        ...(state.custom ? [{value: 'custom', label: 'Custom'}] : []),
    ]
    const apply = (c: Category) => set((s) => ({...s, ...startingTheme(c)}))
    return (
        <>
            <Dropdown
                size="display"
                label="Starting Theme"
                tooltip="The Drydock brand your draft builds on — its palettes, typefaces, corners and spacing. Change anything and this reads Custom; picking a theme again replaces your color, type and style picks (your name and logo stay)."
                options={options}
                value={value}
                onValueChange={(v) => {
                    const next = (Array.isArray(v) ? v[0] : v) as Category | 'custom' | null
                    if (!next || next === 'custom' || next === value) return
                    if (state.custom) setPending(next)
                    else apply(next)
                }}
            />
            <AlertDialogue
                open={pending != null}
                onOpenChange={(open) => { if (!open) setPending(null) }}
                reason="warning"
                icon={WarningIcon}
                title={`Switch to ${pending ? CATEGORY_LABEL[pending] : 'this theme'}?`}
                description="Your color, typeface and style picks will be replaced with that theme's. Your brand name and logo stay. There is no undo."
                cancel={{label: 'Keep my picks'}}
                confirm={{label: 'Switch theme', destructive: true, onClick: () => { if (pending) apply(pending); setPending(null) }}}
            />
        </>
    )
}

export function Panel({state, set, theme}: {state: BuilderState; set: Set; theme: 'dark' | 'light'}) {
    const fileInput = useRef<HTMLInputElement>(null)
    const aside = useRef<HTMLElement>(null)
    // The panel is sticky under the 76px nav, but until the page scrolls past the Builder's title row it sits lower
    // than that, so a max-height computed from the nav alone runs off the bottom of the screen. Measure where the
    // panel actually is on every scroll/resize and size it from there; once sticky engages the measurement equals
    // the sticky offset and the math is the same as the static one.
    useLayoutEffect(() => {
        const el = aside.current
        if (!el) return
        let frame = 0
        const measure = () => {
            frame = 0
            el.style.setProperty('--panel-top', `${Math.max(0, el.getBoundingClientRect().top)}px`)
        }
        const schedule = () => { if (!frame) frame = requestAnimationFrame(measure) }
        measure()
        window.addEventListener('scroll', schedule, {passive: true})
        window.addEventListener('resize', schedule)
        return () => {
            window.removeEventListener('scroll', schedule)
            window.removeEventListener('resize', schedule)
            if (frame) cancelAnimationFrame(frame)
        }
    }, [])
    const pick = (v: string | string[] | null) => (Array.isArray(v) ? v[0] : v) ?? ''
    const onLogo = (file: File | undefined) => {
        if (!file) return
        if (!/svg/.test(file.type) && !file.name.toLowerCase().endsWith('.svg')) return
        // Read nothing past the cleaner's cap: a 4 MB file was read whole and walked on the main thread (round 4).
        if (file.size > MAX_FILE) return
        const reader = new FileReader()
        reader.onload = () => {
            const mark = toBrandMark(String(reader.result ?? ''))
            if (!mark) return
            set((s) => ({...s, custom: true, logo: toDataUrl(mark)}))
        }
        reader.readAsText(file)
    }
    // Figma "Input": the display text field's glass box, reused for the logo drop zone.
    const dropZone = 'flex min-h-[220px] flex-col items-center justify-center gap-md rounded-sm border border-stroke-subtle bg-surface-transparent-50 px-xl py-density-xl backdrop-blur-[6px] mist-shadow-xs'
    return (
        <aside ref={aside} aria-label="Customization panel" className="flex w-full shrink-0 flex-col gap-density-5xl overflow-y-auto overscroll-contain scrollbar-subtle rounded-lg bg-surface-elevation-0 px-xl py-density-5xl lg:sticky lg:top-[calc(76px+var(--dd-density-xl))] lg:max-h-[calc(100vh-var(--panel-top,calc(76px+var(--dd-density-xl)))-var(--dd-density-xl))] lg:w-[550px]">
            <Tabs defaultValue="brand" className="flex flex-col gap-density-5xl">
                <div className="sticky -top-density-5xl z-10 -mx-xl -mt-density-5xl w-[calc(100%+var(--dd-space-xl)*2)] overflow-x-auto scrollbar-none bg-surface-transparent-50 px-xl pt-density-5xl pb-density-md backdrop-blur-[12px]">
                    <PillTabBar aria-label="Customize" size="lg" labels="always">
                        <PillTab value="brand">Brand Details</PillTab>
                        <PillTab value="colors">Colors</PillTab>
                        <PillTab value="type">Typography</PillTab>
                        <PillTab value="styles">Styles</PillTab>
                    </PillTabBar>
                </div>

                {/* The 6 is the focus ring: the inner box is padded by it so the ring is not clipped while the height
                    animates, and the outer margin takes exactly the same 6 back out of the layout. */}
                <AnimatedHeight className="-m-[6px]" innerClassName="p-[6px]">
                <TabPanel value="brand" className="flex flex-col gap-density-5xl">
                    <TextField size="display" aria-label="Brand name" placeholder="Your Brand Name" value={state.name} onValueChange={(name) => set((s) => ({...s, custom: true, name}))} />
                    <StartingThemeField state={state} set={set} theme={theme} />
                    <div className="flex flex-col gap-density-sm">
                        <FieldLabel tooltip="Your mark replaces the Drydock D on the example page and ships in the export as logo.svg. SVG only: its fills and strokes become currentColor, so it renders in your primary color and follows the theme — a multicolor logo becomes a silhouette.">Upload a Brand Logo (only .svg is accepted)</FieldLabel>
                        <input ref={fileInput} type="file" accept=".svg,image/svg+xml" className="sr-only" onChange={(e) => onLogo(e.target.files?.[0])} />
                        <div className={dropZone} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); onLogo(e.dataTransfer.files?.[0]) }}>
                            {state.logo ? (
                                <>
                                    <BrandMark logo={state.logo} label="Uploaded brand logo" className="h-[120px] max-w-full text-primary-action" />
                                    <div className="flex gap-sm">
                                        <Button hierarchy="secondary" size="sm" leadingIcon={UploadSimpleIcon} onClick={() => fileInput.current?.click()}>Replace</Button>
                                        <Button hierarchy="tertiary" size="sm" leadingIcon={XIcon} onClick={() => set((s) => ({...s, custom: true, logo: null}))}>Remove</Button>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <p className="body-md text-text-tertiary">Drop an SVG here</p>
                                    <Button hierarchy="secondary" size="sm" leadingIcon={UploadSimpleIcon} onClick={() => fileInput.current?.click()}>Upload Logo</Button>
                                </>
                            )}
                        </div>
                    </div>
                </TabPanel>

                <TabPanel value="colors" className="flex flex-col gap-density-5xl">
                    <div className="flex flex-col gap-density-2xl">
                        {ROLES.map(([role, label, ink, ring, tip]) => (
                            <div key={role} className="flex flex-col gap-density-xs">
                                <p className="flex flex-wrap items-center gap-2xs header-md text-text-secondary">
                                    {label}: <span className={cn('header-md-medium', ink)}>{humanize(state.colors[role])}</span>
                                    <Tooltip content={tip} openOnClick>
                                        <span tabIndex={0} aria-label={`About ${label}`} className="inline-flex size-[16px] cursor-help items-center justify-center rounded-pill border border-stroke-subtle text-[10px] text-text-tertiary transition-colors hover:text-text-primary focus-visible:outline-2 focus-visible:outline-primary-action">?</span>
                                    </Tooltip>
                                </p>
                                <PaletteGrid label={label} ring={ring} value={state.colors[role]} onChange={(p) => set((s) => ({...s, custom: true, colors: {...s.colors, [role]: p}}))} />
                            </div>
                        ))}
                    </div>
                    <div className="flex flex-col gap-density-md">
                        <p className="header-md text-text-secondary">Want more control over all of the colors?</p>
                        {/* Not built yet: the state is said out loud rather than left in a hover tooltip (Tej 2026-09-10). */}
                        <div className="flex flex-col items-start gap-density-xs">
                            <Button hierarchy="secondary" size="md" disabled className="pointer-events-none">Advanced Color Mapping</Button>
                            <p className="body-sm text-text-tertiary"><span className="text-text-secondary">Coming soon.</span> It will map every semantic token to any palette step. Until then, edit <span className="text-text-secondary">tokens/brand.json</span> in your export to do it by hand.</p>
                        </div>
                    </div>
                </TabPanel>

                <TabPanel value="type" className="flex flex-col gap-density-5xl">
                    <div className="flex flex-col gap-density-2xl">
                        <div className="flex flex-col gap-density-sm">
                            <TypefaceField label="Display Typeface" tooltip="Your biggest, boldest headlines. A face with character works here." value={state.type.display} onChange={(display) => set((s) => ({...s, custom: true, type: {...s.type, display}}))} />
                            <Toggle label="All Caps" checked={state.type.displayCaps} onCheckedChange={(displayCaps) => set((s) => ({...s, custom: true, type: {...s.type, displayCaps}}))} />
                        </div>
                        <div className="flex flex-col gap-density-sm">
                            <TypefaceField label="Header Typeface" tooltip="Headlines and sub-headlines across the UI; also the label face for buttons, chips and tabs. Keep it highly readable." value={state.type.header} onChange={(header) => set((s) => ({...s, custom: true, type: {...s.type, header}}))} />
                            <Toggle label="All Caps" checked={state.type.headerCaps} onCheckedChange={(headerCaps) => set((s) => ({...s, custom: true, type: {...s.type, headerCaps}}))} />
                        </div>
                        <TypefaceField label="Body Typeface" tooltip="Paragraphs and dense text. Must read well at small sizes." value={state.type.body} onChange={(body) => set((s) => ({...s, custom: true, type: {...s.type, body}}))} />
                        <TypefaceField label="Accent Typeface" tooltip="Brand moments only — one weight, used sparingly. A script or slab that contrasts your header face works best." value={state.type.accent} onChange={(accent) => set((s) => ({...s, custom: true, type: {...s.type, accent}}))} />
                    </div>
                    <div className="flex flex-col gap-density-md">
                        <p className="header-md text-text-secondary">Don’t see a font you like?</p>
                        {/* Not built yet: the state is said out loud rather than left in a hover tooltip (Tej 2026-09-10). */}
                        <div className="flex flex-col items-start gap-density-xs">
                            <Button hierarchy="secondary" size="md" leadingIcon={UploadSimpleIcon} disabled className="pointer-events-none">Upload Fonts</Button>
                            <p className="body-sm text-text-tertiary"><span className="text-text-secondary">Coming soon.</span> The menu already carries Drydock&rsquo;s faces plus an open-license library, and your export tells your coding agent how to host the ones you picked.</p>
                        </div>
                    </div>
                </TabPanel>

                <TabPanel value="styles" className="flex flex-col gap-density-2xl">
                    <Dropdown size="display" label="Default Spacing Density" tooltip="How much vertical breathing room the UI gets by default. Users can still switch density at runtime; this is the brand's starting point." options={[{value: 'tight', label: 'Tight'}, {value: 'normal', label: 'Normal'}, {value: 'loose', label: 'Loose'}]} value={state.styles.density} onValueChange={(v) => set((s) => ({...s, custom: true, styles: {...s.styles, density: pick(v) as BuilderState['styles']['density']}}))} />
                    <Dropdown size="display" label="Rounded Corners" tooltip="The corner scale for cards, fields and buttons. Sharp is square everywhere; Subtle, Normal and Round step the whole scale together so proportions hold." options={[{value: 'sharp', label: 'Sharp'}, {value: 'subtle', label: 'Rounded - Subtle'}, {value: 'normal', label: 'Rounded - Normal'}, {value: 'round', label: 'Rounded - Round'}]} value={state.styles.corners} onValueChange={(v) => set((s) => ({...s, custom: true, styles: {...s.styles, corners: pick(v) as BuilderState['styles']['corners']}}))} />
                    <Dropdown size="display" label="Shadow Style" tooltip="The shadow family your cards and floating surfaces prefer: Soft (tinted drop shadow), Paper (lifted sheet), Mist (glass with blur) or Neu (hard offset). Recorded in the export for your agent." options={[{value: 'soft', label: 'Soft'}, {value: 'paper', label: 'Paper'}, {value: 'mist', label: 'Mist'}, {value: 'neu', label: 'Neu'}]} value={state.styles.shadow} onValueChange={(v) => set((s) => ({...s, custom: true, styles: {...s.styles, shadow: pick(v) as BuilderState['styles']['shadow']}}))} />
                </TabPanel>
                </AnimatedHeight>
            </Tabs>
        </aside>
    )
}
