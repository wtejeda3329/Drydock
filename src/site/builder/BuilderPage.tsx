import {track} from '../analytics'
import {subscribeBuilderAnalytics} from './analytics'
import {getSavedBrands} from './siteBrands'
import {usePageTitle} from '../components/usePageTitle'
import {useEffect, useState} from 'react'
import {useOutletContext, NavLink} from 'react-router-dom'
import {requestSitePrefs} from '../components/SiteControls'
import {ArrowCounterClockwiseIcon, CheckIcon, EyeIcon, FileArrowDownIcon, PencilSimpleIcon, PlusIcon, QuestionIcon, WarningIcon, XIcon} from '@phosphor-icons/react'
import {Button} from '../../Components/UI/Button/Button'
import {IconButton} from '../../Components/UI/IconButton/IconButton'
import {Modal} from '../../Components/UI/Modal/Modal'
import {AlertDialogue} from '../../Components/UI/Notifications/AlertDialogue'
import {Tooltip} from '../../Components/UI/Tooltip/Tooltip'
import {cn} from '../../lib/cn'
import {BRANDS, BRAND_NAMES} from '../brands'
import {removeSavedBrand, removeSiteBrand, restoreSiteBrands, saveBrand, useSavedBrands, useSiteBrands, type SavedBrand} from './siteBrands'
import type {SitePrefs} from '../components/SiteControls'
import {ExamplePage} from './ExamplePage'
import {Panel} from './Panel'
import {WelcomeModal} from './WelcomeModal'
import {downloadExport} from './export'
import {DEFAULT_STATE, brandSlug, getBuilderState, normalizeState, useBuilder} from './store'

const NEEDS_CHANGE = 'Make a change to your brand first — pick a color, a typeface or a style, or name it.'

/**
 * Playground → the Drydock Design System Builder (Figma 3468:5022 and its
 * siblings). The whole page renders in the user's brand: Layout pins
 * data-brand="custom" here, so the top nav, this bar and the sample all
 * follow the picks.
 */
export default function BuilderPage() {
    usePageTitle('Design System Builder')
    const prefs = useOutletContext<SitePrefs>()
    const [state, set] = useBuilder()
    // First visit: the welcome dialogue opens on its own; afterwards the ? reopens it.
    const [welcomeOpen, setWelcomeOpen] = useState(() => !getBuilderState().welcomed)
    const closeWelcome = (open: boolean) => {
        setWelcomeOpen(open)
        if (!open) track('builder_welcome_dismissed', {via: 'close'})
        if (!open && !state.welcomed) set({welcomed: true})
    }
    // Analytics: the funnel's first step and the store subscriber that reports every change.
    useEffect(() => {
        track('builder_opened', {welcome_shown: !getBuilderState().welcomed, has_saved_brands: getSavedBrands().length > 0})
        return subscribeBuilderAnalytics()
    }, [])
    // Reset = back to the Drydock default draft. Saved brands and the switcher list live in their own stores and stay.
    const reset = () => set({...DEFAULT_STATE, welcomed: true})
    // The Reset button opens its confirmation itself, so a disabled Reset can't (a trigger wrapper used to, and was a tab stop).
    const [resetOpen, setResetOpen] = useState(false)
    const [previewOpen, setPreviewOpen] = useState(false)
    const [exportOpen, setExportOpen] = useState(false)
    const exportBrand = () => {
        // The zip is built once the bundled font files are read; the "what next" modal follows the download.
        void downloadExport(state).then((built) => {
            track('builder_exported', {slug_length: brandSlug(state.name).length, fonts_bundled: built.fontsBundled, commercial_fonts: built.commercialFonts, has_logo: state.logo != null, files: built.files, size_kb: built.sizeKb})
            setExportOpen(true)
        })
    }
    const slug = brandSlug(state.name)
    // Nothing to reset, share or export until the draft differs from the Drydock default.
    const dirty = state.custom || state.name.trim() !== '' || state.logo != null
    const [siteOpen, setSiteOpen] = useState(false)
    const siteBrands = useSiteBrands()
    const savedBrands = useSavedBrands()
    const onSite = (siteBrands.length as number) + savedBrands.length + (state.addedToSite ? 1 : 0)
    // "Save and Add Another": the draft keeps its place in the switcher as a saved brand; the Builder starts fresh.
    // Editing a saved brand brings it back into the Builder as the live draft; a draft with changes is parked to the
    // site first (exactly what "Save and Add Another" does), so nothing is ever lost.
    const [editing, setEditing] = useState<SavedBrand | null>(null)
    const editSaved = (b: SavedBrand) => {
        if (dirty) { saveBrand(state); track('builder_brand_saved', {saved_count: getSavedBrands().length}) }
        removeSavedBrand(b.id)
        set({...normalizeState(b.state), custom: true, addedToSite: true, welcomed: true})
        setEditing(null)
        setSiteOpen(false)
    }
    const saveAndAddAnother = () => {
        const saved = saveBrand(state)
        track('builder_brand_saved', {saved_count: getSavedBrands().length})
        // The draft resets, so the site follows the brand that was just parked there rather than an empty draft.
        requestSitePrefs({brand: saved.id})
        set({...DEFAULT_STATE, welcomed: true})
        setSiteOpen(false)
    }
    const pill = 'flex items-center gap-2xs rounded-pill border border-stroke-primary py-density-2xs pr-2xs pl-md header-md-medium text-primary-action'
    return (
        <div className="flex flex-col">
            <WelcomeModal open={welcomeOpen} onOpenChange={closeWelcome} />
            <Modal
                open={siteOpen}
                onOpenChange={setSiteOpen}
                width="wide"
                icon={CheckIcon}
                title={state.addedToSite ? 'Your brand is on this site' : 'Brands on this site'}
                cancel={false}
                confirm={{label: 'Got It'}}
                footer={
                    <div className="flex w-full flex-wrap items-center justify-between gap-md">
                        <Button hierarchy="tertiary" size="sm" onClick={restoreSiteBrands} disabled={siteBrands.length === BRANDS.length}>Restore All Default Brands</Button>
                        <div className="flex flex-wrap items-center gap-sm">
                            {state.addedToSite && (
                                <Tooltip content="Keeps this brand in the switcher as it is now and clears the Builder for your next one.">
                                    <Button hierarchy="secondary" size="sm" onClick={saveAndAddAnother}>Save and Add Another</Button>
                                </Tooltip>
                            )}
                            <Button generic size="sm" onClick={() => setSiteOpen(false)}>Got It</Button>
                        </div>
                    </div>
                }
            >
                <div className="flex flex-col gap-density-lg body-sm text-text-secondary">
                    <p>Your brand now sits in the brand switcher at the top of every page. Pick it there and browse Anchors and Components in your own tokens.</p>
                    <div className="flex flex-col gap-density-xs">
                        <p className="body-sm-medium text-text-tertiary">Brands in your switcher — click one of yours to edit it again; remove any you don't need (one always stays)</p>
                        <ul className="flex flex-wrap gap-sm">
                            {siteBrands.map((b) => (
                                <li key={b} data-brand={b} className={pill}>
                                    <span aria-hidden className="size-[10px] shrink-0 rounded-pill bg-primary-action" />
                                    {BRAND_NAMES[b]}
                                    <IconButton hierarchy="tertiary" size="xs" circle icon={XIcon} aria-label={`Remove ${BRAND_NAMES[b]} from this site`} tooltip={onSite <= 1 ? 'At least one brand has to stay' : `Remove ${BRAND_NAMES[b]}`} disabled={onSite <= 1} onClick={() => removeSiteBrand(b)} />
                                </li>
                            ))}
                            {savedBrands.map((b) => (
                                <li key={b.id} data-brand={b.id} className={cn(pill, 'pl-0')}>
                                    <Tooltip content={`Edit ${b.name} in the Builder`}>
                                        <button type="button" className="flex cursor-pointer items-center gap-2xs rounded-pill py-density-2xs pl-md pr-2xs transition-colors hover:bg-surface-transparent-primary-action-10 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-primary-action" onClick={() => (dirty ? setEditing(b) : editSaved(b))}>
                                            <span aria-hidden className="size-[10px] shrink-0 rounded-pill bg-primary-action" />
                                            {b.name}
                                            <PencilSimpleIcon size={14} aria-hidden className="text-text-tertiary" />
                                        </button>
                                    </Tooltip>
                                    <IconButton hierarchy="tertiary" size="xs" circle icon={XIcon} aria-label={`Remove ${b.name} from this site`} tooltip={onSite <= 1 ? 'At least one brand has to stay' : `Remove ${b.name}`} disabled={onSite <= 1} onClick={() => removeSavedBrand(b.id)} />
                                </li>
                            ))}
                            {state.addedToSite && (
                                <li data-brand="custom" className="flex items-center gap-2xs rounded-pill border border-stroke-primary bg-primary-action py-density-2xs pr-2xs pl-md header-md-medium text-text-on-primary">
                                    <span aria-hidden className="size-[10px] shrink-0 rounded-pill bg-text-on-primary" />
                                    {state.name.trim() || 'Your brand'}
                                    <IconButton hierarchy="tertiary" size="xs" circle icon={XIcon} aria-label="Remove your brand from this site" tooltip={onSite <= 1 ? 'At least one brand has to stay' : 'Remove your brand'} disabled={onSite <= 1} onClick={() => set({addedToSite: false})} className="text-text-on-primary" />
                                </li>
                            )}
                        </ul>
                    </div>
                </div>
            </Modal>
            <AlertDialogue
                open={editing != null}
                onOpenChange={(open) => { if (!open) setEditing(null) }}
                reason="warning"
                icon={WarningIcon}
                title={`Edit ${editing?.name ?? 'this brand'}?`}
                description={`${state.name.trim() || 'Your current draft'} will be saved to this site as it is now, and ${editing?.name ?? 'the brand'} comes back into the Builder.`}
                cancel={{label: 'Stay Here'}}
                confirm={{label: `Edit ${editing?.name ?? 'brand'}`, onClick: () => { if (editing) editSaved(editing) }}}
            />
            <Modal
                open={exportOpen}
                onOpenChange={setExportOpen}
                width="wide"
                icon={FileArrowDownIcon}
                title="Your Brand Is Downloading"
                cancel={false}
                confirm={{label: 'Got It'}}
            >
                <div className="flex flex-col gap-density-md body-sm text-text-secondary">
                    <p>Unzip <span className="text-text-primary">{slug}-drydock.zip</span>, then:</p>
                    <ul className="flex list-disc flex-col gap-density-sm pl-xl">
                        <li><span className="text-text-primary">With an AI agent</span> (Claude Code, Codex, Cursor): drop the folder in your project and say “Read LLM-INSTRUCTIONS.md and install Drydock with this brand.”</li>
                        <li><span className="text-text-primary">By hand:</span> load drydock-{slug}.css after Drydock's stylesheet and set data-brand="{slug}" on your root element. README.md covers the rest.</li>
                        <li><span className="text-text-primary">In Figma:</span> import tokens/figma-variables.json into the Drydock library as a new brand mode.</li>
                    </ul>
                    <p className="body-sm text-text-tertiary">Your picks stay in this browser until you reset them.</p>
                <p className="body-xs text-text-tertiary">The site records that an export happened and which styles it used, never your brand name or logo. <NavLink to="/privacy" className="underline hover:text-text-secondary">Privacy</NavLink></p>
                </div>
            </Modal>
            {/* Figma 3490:6498: the builder's own bar under the top nav */}
            <div className="flex flex-wrap items-center justify-between gap-md bg-surface-elevation-0 px-lg py-density-xl backdrop-blur-[6px] md:px-10xl">
                <div className="flex items-center gap-md">
                    <h1 className="display-6xl-bold text-text-secondary">Drydock Design System Builder</h1>
                    <IconButton hierarchy="tertiary" size="sm" circle icon={QuestionIcon} aria-label="About the builder" tooltip="What is this? Reopen the welcome" onClick={() => setWelcomeOpen(true)} />
                </div>
                <div className="flex flex-wrap items-center gap-md">
                    <Tooltip content={dirty ? 'Back to the Drydock default. Brands you saved to this site stay.' : NEEDS_CHANGE}>
                        <span className="inline-flex"><Button hierarchy="tertiary" size="md" pill leadingIcon={ArrowCounterClockwiseIcon} disabled={!dirty} className={cn(!dirty && 'pointer-events-none')} onClick={() => setResetOpen(true)}>Reset</Button></span>
                    </Tooltip>
                    <AlertDialogue
                        open={resetOpen}
                        onOpenChange={setResetOpen}
                        reason="error"
                        icon={WarningIcon}
                        title="Reset to the Drydock default?"
                        description="Your name, logo, colors, typefaces and styles go back to the Drydock default. Brands you saved to this site stay. There is no undo."
                        cancel={{label: 'Keep my brand'}}
                        confirm={{label: 'Reset', destructive: true, onClick: reset}}
                    />
                    <Tooltip content={!dirty ? NEEDS_CHANGE : state.addedToSite ? 'Your brand is in this site’s brand switcher. Manage the brands shown here.' : 'Puts your brand in this site’s brand switcher so you can browse every page in it — in this browser only.'}>
                        <span className="inline-flex">
                            <Button hierarchy="tertiary" size="md" pill leadingIcon={state.addedToSite ? CheckIcon : PlusIcon} disabled={!dirty} className={cn(!dirty && 'pointer-events-none')} onClick={() => {
                            // Adding a brand to the site also selects it, so the rest of the site is in it on the way out.
                            if (!state.addedToSite) set({addedToSite: true})
                            requestSitePrefs({brand: 'custom'})
                            setSiteOpen(true)
                        }}>
                                {state.addedToSite ? 'Brand on This Site' : 'Add Brand to This Site'}
                            </Button>
                        </span>
                    </Tooltip>
                    <Tooltip content={dirty ? 'Downloads a zip: your tokens (Drydock and Figma formats), a ready-to-load stylesheet, and instructions for your coding agent.' : NEEDS_CHANGE}>
                        <span className="inline-flex"><Button size="md" leadingIcon={FileArrowDownIcon} disabled={!dirty} className={cn(!dirty && 'pointer-events-none')} onClick={exportBrand}>Export</Button></span>
                    </Tooltip>
                </div>
            </div>
            {/* Figma 3468:5155: the example page beside the 550 panel. Below lg the editor is the page and the sample opens as a modal. */}
            <div className="flex flex-col gap-4xl px-lg py-density-xl md:px-10xl lg:flex-row lg:items-start">
                <div className="hidden min-w-0 flex-1 lg:flex"><ExamplePage state={state} /></div>
                <Panel state={state} set={set} theme={prefs.theme} />
                <div className="sticky bottom-0 z-20 -mx-lg -mb-density-xl bg-surface-transparent-50 px-lg py-density-md backdrop-blur-[12px] md:-mx-10xl md:px-10xl lg:hidden">
                    <Button hierarchy="secondary" size="md" leadingIcon={EyeIcon} className="w-full" onClick={() => { track('builder_previewed', {}); setPreviewOpen(true) }}>Preview</Button>
                </div>
            </div>
            <Modal open={previewOpen} onOpenChange={setPreviewOpen} width="wide" icon={EyeIcon} title="Preview" cancel={false} confirm={{label: 'Done'}} className="max-h-[90vh] overflow-y-auto scrollbar-subtle">
                <ExamplePage state={state} />
            </Modal>
        </div>
    )
}
