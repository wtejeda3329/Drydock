import {EnvelopeSimpleIcon, LockIcon, UserIcon} from '@phosphor-icons/react'
import {SearchBar} from '../../../Components/UI/SearchBar/SearchBar'
import {TextField} from '../../../Components/UI/TextField/TextField'
import {VerificationCode} from '../../../Components/UI/TextField/VerificationCode'
import {GraphicBlock, PageSection} from '../../components/PageSection'
import {DemoCard, Example} from '../shared'

/** Components → Text Fields (Figma "Forms", 3341:4914). Search folds in here (Tej 2026-09-08); Figma's Text Area has no Storybook component yet. */
export default function TextFieldsContent() {
    return (
        <>
            <PageSection>
                <p>Text fields are where users type. Drydock has three: the standard text field, the verification code (Figma's “mega input”), and the search bar. All three share the same behaviour — a clear rest state, a stronger hover, and an unmistakable active state that wins even while the pointer is still over the field.</p>
            </PageSection>

            <PageSection title="Standard Input">
                <p>This example input features each item of an input's anatomy that could exist for a given input: a label with an info tooltip, a leading icon, placeholder text, and hint text underneath that turns into the error message when validation fails.</p>
                <DemoCard contentClassName="grid grid-cols-1 items-start gap-xl md:grid-cols-2">
                    <TextField label="Email" tooltip="We only use this to send your receipt." icon={EnvelopeSimpleIcon} placeholder="olivia@untitledui.com" helper="This is a hint text to help user." required />
                    <TextField label="Password" icon={LockIcon} type="password" placeholder="At least 8 characters" error="Passwords need a number." defaultValue="sailboat" />
                    <TextField label="Name" icon={UserIcon} placeholder="Disabled field" disabled />
                    <TextField label="Display size" size="display" placeholder="For hero forms" />
                </DemoCard>
                <p>Four sizes — small, medium, large and display — change the type, the icon and the padding together.</p>
                <DemoCard contentClassName="items-end gap-xl">
                    {(['sm', 'md', 'lg'] as const).map((s) => (
                        <Example key={s} label={s}><TextField size={s} placeholder="Placeholder" aria-label={`${s} field`} /></Example>
                    ))}
                </DemoCard>
            </PageSection>

            <PageSection title="Mega Inputs">
                <p>Used mainly for access codes or similar situations. One box per digit, four or six digits split by a dash; typing, pasting and arrow keys all just work, and the field can hand off the code the moment it is complete.</p>
                <DemoCard contentClassName="flex-col items-start gap-density-lg">
                    <VerificationCode label="Verification code" helper="Enter the 6-digit code we sent you." />
                    <VerificationCode digits={4} size="lg" label="PIN" mask />
                </DemoCard>
            </PageSection>

            <PageSection title="Search">
                <p>The search bar is a text field shaped for one job: a magnifying glass, a pill, a keyboard shortcut badge that gives way to a clear button once you've typed. Enter submits, Escape clears.</p>
                <DemoCard contentClassName="flex-col items-stretch gap-density-md">
                    <SearchBar placeholder="Search the docs…" shortcut="⌘K" aria-label="Search" />
                    <SearchBar size="lg" placeholder="Large search" defaultValue="anchors" aria-label="Large search" />
                </DemoCard>
            </PageSection>
            <GraphicBlock />
        </>
    )
}
