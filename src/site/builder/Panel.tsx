import {useRef, type ReactNode} from 'react'
import {UploadSimpleIcon, XIcon} from '@phosphor-icons/react'
import {Button} from '../../Components/UI/Button/Button'
import {Dropdown} from '../../Components/UI/Selections/Dropdown'
import {Toggle} from '../../Components/UI/Selections/Toggle'
import {TextField} from '../../Components/UI/TextField/TextField'
import {ToolTab} from '../../Components/UI/Tabs/ToolTab'
import {ToolTabBar} from '../../Components/UI/Tabs/ToolTabBar'
import {TabPanel, Tabs} from '../../Components/UI/Tabs/Tabs'
import {Tooltip} from '../../Components/UI/Tooltip/Tooltip'
import {cn} from '../../lib/cn'
import {CATEGORY_LABEL, FONTS, PALETTES, humanize, paletteSteps} from './derive'
import type {BuilderState, Category} from './store'

type Set = (patch: Partial<BuilderState> | ((s: BuilderState) => BuilderState)) => void

const ROLES = [
    ['primary', 'Primary Color', 'Your main action colour: buttons, links, focus rings, the primary surfaces and their transparents all derive from it.'],
    ['secondary', 'Secondary Color', 'The supporting action colour and the secondary surfaces.'],
    ['tertiary', 'Tertiary Color', 'The third action colour, used sparingly, and the tertiary surfaces.'],
    ['accent1', 'Splash 1', 'Accent colours for brand moments — charts, tags, highlights. They never carry actions.'],
    ['accent2', 'Splash 2', 'Second accent.'],
    ['accent3', 'Splash 3', 'Third accent.'],
    ['accent4', 'Splash 4', 'Fourth accent.'],
] as const

function Field({label, tooltip, children}: {label: string; tooltip?: ReactNode; children: ReactNode}) {
    return (
        <div className="flex flex-col gap-density-xs">
            <span className="flex items-center gap-2xs body-md-medium text-text-secondary">
                {label}
                {tooltip != null && (
                    <Tooltip content={tooltip}>
                        <span tabIndex={0} aria-label="More about this setting" className="inline-flex size-[16px] cursor-help items-center justify-center rounded-pill border border-stroke-subtle text-[10px] text-text-tertiary hover:text-text-primary focus-visible:outline-2 focus-visible:outline-primary-action">i</span>
                    </Tooltip>
                )}
            </span>
            {children}
        </div>
    )
}

/** The palette picker: one tile per nautical palette (its 400 step), the picked one ringed. */
function PaletteGrid({value, onChange, label}: {value: string; onChange: (p: string) => void; label: string}) {
    return (
        <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-xs">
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
                            className={cn(
                                'size-[36px] cursor-pointer rounded-sm border-2 transition-[transform,box-shadow] hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-action',
                                on ? 'border-text-primary primary-shadow-md' : 'border-transparent',
                            )}
                            style={{background: `linear-gradient(135deg, ${steps['300']} 0%, ${steps['500']} 55%, ${steps['700']} 100%)`}}
                        />
                    </Tooltip>
                )
            })}
        </div>
    )
}

export function Panel({state, set}: {state: BuilderState; set: Set}) {
    const fileInput = useRef<HTMLInputElement>(null)
    const fonts = FONTS.map((f) => ({value: f, label: f}))
    const onLogo = (file: File | undefined) => {
        if (!file) return
        if (!/svg/.test(file.type) && !file.name.toLowerCase().endsWith('.svg')) return
        const reader = new FileReader()
        reader.onload = () => {
            const text = String(reader.result ?? '')
            if (!/<svg[\s>]/i.test(text)) return
            set({logo: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(text)}`})
        }
        reader.readAsText(file)
    }
    return (
        <aside className="flex w-full shrink-0 flex-col gap-density-xl rounded-lg bg-surface-primary-elevation-2 px-xl py-density-xl lg:w-[550px]" aria-label="Customization panel">
            <Tabs defaultValue="brand" className="flex flex-col gap-density-xl">
                <div className="w-full overflow-x-auto scrollbar-none">
                    <ToolTabBar aria-label="Customize" size="sm" labels="always" stretch>
                        <ToolTab value="brand">Brand Details</ToolTab>
                        <ToolTab value="colors">Colors</ToolTab>
                        <ToolTab value="type">Typography</ToolTab>
                        <ToolTab value="styles">Styles</ToolTab>
                    </ToolTabBar>
                </div>

                <TabPanel value="brand" className="flex flex-col gap-density-lg">
                    <TextField label="Brand Name" tooltip="Shown on the example page, the site's brand switcher, and used for the export's file names." placeholder="Your Brand Name" size="lg" value={state.name} onValueChange={(name) => set({name})} />
                    <Dropdown
                        label="Category"
                        tooltip="The Drydock brand you start from. It sets the typefaces, corners and spacing you then customize; the colours below replace its palettes."
                        options={(Object.keys(CATEGORY_LABEL) as Category[]).map((c) => ({value: c, label: CATEGORY_LABEL[c]}))}
                        value={state.category}
                        onValueChange={(v) => {
                            const category = (Array.isArray(v) ? v[0] : v) as Category
                            set((s) => ({...s, category}))
                        }}
                    />
                    <Field label="Upload a Brand Logo (only .svg is accepted)" tooltip="Your mark replaces the Drydock D on the example page and ships in the export as logo.svg. SVG only, so it can take the brand's colours.">
                        <input ref={fileInput} type="file" accept=".svg,image/svg+xml" className="sr-only" onChange={(e) => onLogo(e.target.files?.[0])} />
                        <div
                            className="flex min-h-[200px] flex-col items-center justify-center gap-md rounded-md border border-dashed border-stroke-neutral-primary bg-surface-primary-elevation-1 px-xl py-density-xl"
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => { e.preventDefault(); onLogo(e.dataTransfer.files?.[0]) }}
                        >
                            {state.logo ? (
                                <>
                                    <img src={state.logo} alt="Uploaded brand logo" className="max-h-[120px] max-w-full" />
                                    <div className="flex gap-sm">
                                        <Button hierarchy="secondary" size="sm" leadingIcon={UploadSimpleIcon} onClick={() => fileInput.current?.click()}>Replace</Button>
                                        <Button hierarchy="tertiary" size="sm" leadingIcon={XIcon} onClick={() => set({logo: null})}>Remove</Button>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <p className="body-lg text-text-tertiary">Drop an SVG here</p>
                                    <Button hierarchy="secondary" size="sm" leadingIcon={UploadSimpleIcon} onClick={() => fileInput.current?.click()}>Upload logo</Button>
                                </>
                            )}
                        </div>
                    </Field>
                </TabPanel>

                <TabPanel value="colors" className="flex flex-col gap-density-lg">
                    {ROLES.map(([role, label, tip]) => (
                        <Field key={role} label={`${label}: ${humanize(state.colors[role])}`} tooltip={tip}>
                            <PaletteGrid label={label} value={state.colors[role]} onChange={(p) => set((s) => ({...s, colors: {...s.colors, [role]: p}}))} />
                        </Field>
                    ))}
                    <div className="flex flex-col gap-density-xs border-t border-stroke-neutral-subtle pt-density-lg">
                        <p className="body-md text-text-tertiary">Want more control over all of the colors?</p>
                        <Tooltip content="Coming soon — map every semantic token to any palette step yourself. Until then, edit tokens/brand.json in the export.">
                            <span className="inline-flex"><Button hierarchy="secondary" size="sm" disabled className="pointer-events-none">Advanced Color Mapping</Button></span>
                        </Tooltip>
                    </div>
                </TabPanel>

                <TabPanel value="type" className="flex flex-col gap-density-lg">
                    <Dropdown label="Display Typeface" tooltip="Your biggest, boldest headlines. A face with character works here." options={fonts} value={state.type.display} onValueChange={(v) => set((s) => ({...s, type: {...s.type, display: String(v)}}))} />
                    <Toggle label="All Caps" checked={state.type.displayCaps} onCheckedChange={(displayCaps) => set((s) => ({...s, type: {...s.type, displayCaps}}))} />
                    <Dropdown label="Header Typeface" tooltip="Headlines and sub-headlines across the UI; also the label face for buttons, chips and tabs. Keep it highly readable." options={fonts} value={state.type.header} onValueChange={(v) => set((s) => ({...s, type: {...s.type, header: String(v)}}))} />
                    <Toggle label="All Caps" checked={state.type.headerCaps} onCheckedChange={(headerCaps) => set((s) => ({...s, type: {...s.type, headerCaps}}))} />
                    <Dropdown label="Body Typeface" tooltip="Paragraphs and dense text. Must read well at small sizes." options={fonts} value={state.type.body} onValueChange={(v) => set((s) => ({...s, type: {...s.type, body: String(v)}}))} />
                    <Dropdown label="Accent Typeface" tooltip="Brand moments only — one weight, used sparingly. A script or slab that contrasts your header face works best." options={fonts} value={state.type.accent} onValueChange={(v) => set((s) => ({...s, type: {...s.type, accent: String(v)}}))} />
                    <div className="flex flex-col gap-density-xs border-t border-stroke-neutral-subtle pt-density-lg">
                        <p className="body-md text-text-tertiary">Don't see a font you like?</p>
                        <Tooltip content="Coming soon — for now the menu lists every typeface Drydock ships. Your export's instructions tell your agent how to add a self-hosted face.">
                            <span className="inline-flex"><Button hierarchy="secondary" size="sm" leadingIcon={UploadSimpleIcon} disabled className="pointer-events-none">Upload Fonts</Button></span>
                        </Tooltip>
                    </div>
                </TabPanel>

                <TabPanel value="styles" className="flex flex-col gap-density-lg">
                    <Dropdown label="Default Spacing Density" tooltip="How much vertical breathing room the UI gets by default. Users can still switch density at runtime; this is the brand's starting point." options={[{value: 'tight', label: 'Tight'}, {value: 'normal', label: 'Normal'}, {value: 'loose', label: 'Loose'}]} value={state.styles.density} onValueChange={(v) => set((s) => ({...s, styles: {...s.styles, density: String(v) as BuilderState['styles']['density']}}))} />
                    <Dropdown label="Rounded Corners" tooltip="The corner scale for cards, fields and buttons. Sharp is square everywhere; Subtle, Normal and Round step the whole scale together so proportions hold." options={[{value: 'sharp', label: 'Sharp'}, {value: 'subtle', label: 'Rounded - Subtle'}, {value: 'normal', label: 'Rounded - Normal'}, {value: 'round', label: 'Rounded - Round'}]} value={state.styles.corners} onValueChange={(v) => set((s) => ({...s, styles: {...s.styles, corners: String(v) as BuilderState['styles']['corners']}}))} />
                    <Dropdown label="Shadow Style" tooltip="The shadow family your cards and floating surfaces prefer: Soft (tinted drop shadow), Paper (lifted sheet), Mist (glass with blur) or Neu (hard offset). Recorded in the export for your agent." options={[{value: 'soft', label: 'Soft'}, {value: 'paper', label: 'Paper'}, {value: 'mist', label: 'Mist'}, {value: 'neu', label: 'Neu'}]} value={state.styles.shadow} onValueChange={(v) => set((s) => ({...s, styles: {...s.styles, shadow: String(v) as BuilderState['styles']['shadow']}}))} />
                </TabPanel>
            </Tabs>
        </aside>
    )
}
