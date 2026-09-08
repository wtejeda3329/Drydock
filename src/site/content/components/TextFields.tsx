import {EnvelopeSimpleIcon, LockIcon, UserIcon} from '@phosphor-icons/react'
import {SearchBar} from '../../../Components/UI/SearchBar/SearchBar'
import {TextField} from '../../../Components/UI/TextField/TextField'
import {VerificationCode} from '../../../Components/UI/TextField/VerificationCode'
import {Labelled, SectionCard, Well} from '../shared'

const SIZE_LABEL = {sm: 'Small', md: 'Medium', lg: 'Large'} as const

/** Components → Text Fields (Figma "Forms", 3341:4914). Our copy on the site's section-card pattern; Search folds in here (Tej 2026-09-08). */
export default function TextFieldsContent() {
    return (
        <section className="mx-auto flex w-full max-w-[968px] flex-col gap-density-15xl">
            <div className="header-lg text-text-secondary">
                <p>Text fields are where users type. Drydock has three: the standard text field, the verification code (Figma's “mega input”), and the search bar. All three share the same behaviour — a clear rest state, a stronger hover, and an unmistakable active state that wins even while the pointer is still over the field.</p>
            </div>

            <div className="flex w-full flex-col gap-density-5xl">
                <SectionCard
                    title="Standard Input"
                    elevation={2}
                    intro={<p className="body-3xl">This example input features each item of an input's anatomy that could exist for a given input: a label with an info tooltip, a leading icon, placeholder text, and hint text underneath that turns into the error message when validation fails.</p>}
                >
                    <Well>
                        <Labelled align="start" label="Anatomy — label, tooltip, leading icon, placeholder, hint and error">
                            <div className="grid w-full grid-cols-1 items-start gap-xl md:grid-cols-2">
                                <TextField label="Email" tooltip="We only use this to send your receipt." icon={EnvelopeSimpleIcon} placeholder="olivia@untitledui.com" helper="This is a hint text to help user." required />
                                <TextField label="Password" icon={LockIcon} type="password" placeholder="At least 8 characters" error="Passwords need a number." defaultValue="sailboat" />
                                <TextField label="Name" icon={UserIcon} placeholder="Disabled field" disabled />
                                <TextField label="Display size" size="display" placeholder="For hero forms" />
                            </div>
                        </Labelled>
                    </Well>
                    <p className="body-3xl text-text-secondary">Four sizes — small, medium, large and display — change the type, the icon and the padding together.</p>
                    <Well>
                        {(['sm', 'md', 'lg'] as const).map((s) => (
                            <Labelled key={s} align="start" label={SIZE_LABEL[s]}>
                                <TextField size={s} placeholder="Placeholder" aria-label={`${SIZE_LABEL[s]} field`} className="w-full max-w-[420px]" />
                            </Labelled>
                        ))}
                        <Labelled align="start" label="Display">
                            <TextField size="display" placeholder="Placeholder" aria-label="Display field" className="w-full max-w-[520px]" />
                        </Labelled>
                    </Well>
                </SectionCard>

                <SectionCard
                    title="Mega Inputs"
                    elevation={3}
                    intro={<p className="body-3xl">Used mainly for access codes or similar situations. One box per digit, four or six digits split by a dash; typing, pasting and arrow keys all just work, and the field can hand off the code the moment it is complete.</p>}
                >
                    <Well>
                        <Labelled align="start" label="Six digits, with a hint">
                            <VerificationCode digits={6} label="Verification code" helper="Enter the 6-digit code we sent you." />
                        </Labelled>
                        <Labelled align="start" label="Four digits, large, masked">
                            <VerificationCode digits={4} size="lg" label="PIN" mask />
                        </Labelled>
                    </Well>
                </SectionCard>

                <SectionCard
                    title="Search"
                    elevation={4}
                    intro={<p className="body-3xl">The search bar is a text field shaped for one job: a magnifying glass, a pill, a keyboard shortcut badge that gives way to a clear button once you've typed. Enter submits, Escape clears.</p>}
                >
                    <Well>
                        <Labelled align="start" label="With the shortcut badge">
                            <SearchBar placeholder="Search the docs…" shortcut="⌘K" aria-label="Search" className="w-full max-w-[520px]" />
                        </Labelled>
                        <Labelled align="start" label="Large, with a value — the badge gives way to the clear button">
                            <SearchBar size="lg" placeholder="Large search" defaultValue="anchors" aria-label="Large search" className="w-full max-w-[620px]" />
                        </Labelled>
                    </Well>
                </SectionCard>
            </div>
        </section>
    )
}
