import {useState} from 'react'
import {useOutletContext} from 'react-router-dom'
import {CheckIcon, FileArrowDownIcon, PlusIcon, QuestionIcon} from '@phosphor-icons/react'
import {Button} from '../../Components/UI/Button/Button'
import {IconButton} from '../../Components/UI/IconButton/IconButton'
import {Tooltip} from '../../Components/UI/Tooltip/Tooltip'
import type {SitePrefs} from '../components/SiteControls'
import {ExamplePage} from './ExamplePage'
import {Panel} from './Panel'
import {WelcomeModal} from './WelcomeModal'
import {downloadExport} from './export'
import {getBuilderState, useBuilder} from './store'

/** Playground → the Drydock Design System Builder (Figma 3468:5022 + siblings). */
export default function BuilderPage() {
    const prefs = useOutletContext<SitePrefs>()
    const [state, set] = useBuilder()
    // First visit: the welcome dialogue opens on its own; afterwards the ? reopens it.
    const [welcomeOpen, setWelcomeOpen] = useState(() => !getBuilderState().welcomed)
    const closeWelcome = (open: boolean) => {
        setWelcomeOpen(open)
        if (!open && !state.welcomed) set({welcomed: true})
    }
    return (
        <div className="flex flex-col">
            <WelcomeModal open={welcomeOpen} onOpenChange={closeWelcome} />
            <div className="flex flex-wrap items-center justify-between gap-md border-b border-stroke-neutral-subtle px-lg py-density-lg">
                <div className="flex items-center gap-md">
                    <h1 className="display-md-semibold text-text-primary">Drydock Design System Builder</h1>
                    <IconButton hierarchy="tertiary" size="sm" circle icon={QuestionIcon} aria-label="About the builder" tooltip="What is this? Reopen the welcome" onClick={() => setWelcomeOpen(true)} />
                </div>
                <div className="flex items-center gap-md">
                    <Tooltip content={state.addedToSite ? 'Your brand is in the site’s brand switcher. Click to take it out again.' : 'Adds your brand to the site’s brand switcher so you can browse every component in it. Nothing is saved anywhere but this browser.'}>
                        <Button hierarchy="tertiary" leadingIcon={state.addedToSite ? CheckIcon : PlusIcon} onClick={() => set({addedToSite: !state.addedToSite})}>
                            {state.addedToSite ? 'Brand on Site' : 'Add Brand to Site'}
                        </Button>
                    </Tooltip>
                    <Tooltip content="Downloads a zip: your tokens (Drydock and Figma formats), a ready-to-load stylesheet, and instructions for your coding agent.">
                        <Button leadingIcon={FileArrowDownIcon} onClick={() => downloadExport(state)}>Export Tokens</Button>
                    </Tooltip>
                </div>
            </div>
            <div className="flex flex-col gap-xl px-lg py-density-xl lg:flex-row lg:items-start">
                <ExamplePage state={state} theme={prefs.theme} />
                <Panel state={state} set={set} />
            </div>
        </div>
    )
}
