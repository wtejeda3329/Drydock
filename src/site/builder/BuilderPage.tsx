import {useState} from 'react'
import {useOutletContext} from 'react-router-dom'
import {ArrowCounterClockwiseIcon, CheckIcon, FileArrowDownIcon, PlusIcon, QuestionIcon, WarningIcon} from '@phosphor-icons/react'
import {Button} from '../../Components/UI/Button/Button'
import {IconButton} from '../../Components/UI/IconButton/IconButton'
import {Modal} from '../../Components/UI/Modal/Modal'
import {AlertDialogue} from '../../Components/UI/Notifications/AlertDialogue'
import {Tooltip} from '../../Components/UI/Tooltip/Tooltip'
import type {SitePrefs} from '../components/SiteControls'
import {ExamplePage} from './ExamplePage'
import {Panel} from './Panel'
import {WelcomeModal} from './WelcomeModal'
import {downloadExport} from './export'
import {DEFAULT_STATE, brandSlug, getBuilderState, useBuilder} from './store'

/**
 * Playground → the Drydock Design System Builder (Figma 3468:5022 and its
 * siblings). The whole page renders in the user's brand: Layout pins
 * data-brand="custom" here, so the top nav, this bar and the sample all
 * follow the picks.
 */
export default function BuilderPage() {
    const prefs = useOutletContext<SitePrefs>()
    const [state, set] = useBuilder()
    // First visit: the welcome dialogue opens on its own; afterwards the ? reopens it.
    const [welcomeOpen, setWelcomeOpen] = useState(() => !getBuilderState().welcomed)
    const closeWelcome = (open: boolean) => {
        setWelcomeOpen(open)
        if (!open && !state.welcomed) set({welcomed: true})
    }
    const reset = () => set({...DEFAULT_STATE, welcomed: true})
    const [exportOpen, setExportOpen] = useState(false)
    const exportBrand = () => {
        downloadExport(state)
        setExportOpen(true)
    }
    const slug = brandSlug(state.name)
    return (
        <div className="flex flex-col">
            <WelcomeModal open={welcomeOpen} onOpenChange={closeWelcome} />
            <Modal
                open={exportOpen}
                onOpenChange={setExportOpen}
                width="wide"
                icon={FileArrowDownIcon}
                title="Your brand is downloading"
                cancel={false}
                confirm={{label: 'Got it'}}
            >
                <div className="flex flex-col gap-density-md body-lg text-text-secondary">
                    <p>Unzip <span className="text-text-primary">{slug}-drydock.zip</span>, then:</p>
                    <ul className="flex list-disc flex-col gap-density-sm pl-xl">
                        <li><span className="text-text-primary">With an AI agent</span> (Claude Code, Codex, Cursor): drop the folder in your project and say “Read LLM-INSTRUCTIONS.md and install Drydock with this brand.”</li>
                        <li><span className="text-text-primary">By hand:</span> load drydock-{slug}.css after Drydock's stylesheet and set data-brand="{slug}" on your root element. README.md covers the rest.</li>
                        <li><span className="text-text-primary">In Figma:</span> import tokens/figma-variables.json into the Drydock library as a new brand mode.</li>
                    </ul>
                    <p className="body-md text-text-tertiary">Your picks stay in this browser until you reset them.</p>
                </div>
            </Modal>
            {/* Figma 3490:6498: the builder's own bar under the top nav */}
            <div className="flex flex-wrap items-center justify-between gap-md bg-surface-elevation-0 px-lg py-density-xl backdrop-blur-[6px] md:px-10xl">
                <div className="flex items-center gap-md">
                    <h1 className="display-md-bold text-text-secondary">Drydock Design System Builder</h1>
                    <IconButton hierarchy="tertiary" size="sm" circle icon={QuestionIcon} aria-label="About the builder" tooltip="What is this? Reopen the welcome" onClick={() => setWelcomeOpen(true)} />
                </div>
                <div className="flex flex-wrap items-center gap-md">
                    <AlertDialogue
                        trigger={
                            <Button hierarchy="tertiary" size="md" pill leadingIcon={ArrowCounterClockwiseIcon}>Reset tokens</Button>
                        }
                        reason="error"
                        icon={WarningIcon}
                        title="Reset your brand?"
                        description="This clears every pick — name, logo, colours, typefaces and styles — and starts you over from the Drydock default. There is no undo."
                        cancel={{label: 'Keep my brand'}}
                        confirm={{label: 'Reset tokens', destructive: true, onClick: reset}}
                    />
                    <Tooltip content={state.addedToSite ? 'Your brand is in the site’s brand switcher. Click to take it out again.' : 'Adds your brand to the site’s brand switcher so you can browse every component in it. Nothing is saved anywhere but this browser.'}>
                        <Button hierarchy="tertiary" size="md" pill leadingIcon={state.addedToSite ? CheckIcon : PlusIcon} onClick={() => set({addedToSite: !state.addedToSite})}>
                            {state.addedToSite ? 'Brand on Site' : 'Add Brand to Site'}
                        </Button>
                    </Tooltip>
                    <Tooltip content="Downloads a zip: your tokens (Drydock and Figma formats), a ready-to-load stylesheet, and instructions for your coding agent.">
                        <Button size="md" leadingIcon={FileArrowDownIcon} onClick={exportBrand}>Export Tokens</Button>
                    </Tooltip>
                </div>
            </div>
            {/* Figma 3468:5155: the example page beside the 550 panel */}
            <div className="flex flex-col gap-4xl px-lg py-density-xl md:px-10xl lg:flex-row lg:items-start">
                <ExamplePage state={state} />
                <Panel state={state} set={set} theme={prefs.theme} />
            </div>
        </div>
    )
}
