import {EnvelopeSimpleIcon, LockIcon, UserIcon} from '@phosphor-icons/react'
import {DatePicker, toDateKey} from '../../../Components/UI/DatePicker/DatePicker'
import {Dropdown} from '../../../Components/UI/Selections/Dropdown'
import {SearchBar} from '../../../Components/UI/SearchBar/SearchBar'
import {TextField} from '../../../Components/UI/TextField/TextField'
import {VerificationCode} from '../../../Components/UI/TextField/VerificationCode'
import {Labelled, SectionCard, Well} from '../shared'

// The control scale (src/lib/controlSize.ts): a size is the box's height, shared with every control of that size.
// The date picker demos are relative to the day the page loads.
const TODAY = new Date()
const SIX_WEEKS_OUT = new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() + 42)

const SIZE_LABEL = {sm: 'SM · 40', md: 'MD · 48', lg: 'LG · 56', xl: 'XL · 64'} as const

/** Components → Text Fields (Figma "Forms", 3341:4914). Our copy on the site's section-card pattern; Search folds in here (Tej 2026-09-08). */
export default function TextFieldsContent() {
    return (
        <section className="mx-auto flex w-full max-w-[968px] flex-col gap-density-15xl">
            <div className="header-2xl text-text-secondary">
                <p>Text fields are where users type. Drydock has four: the standard text field, the verification code (Figma's “mega input”), the search bar, and the date picker. All four share the same behavior — a clear rest state, a stronger hover, and an unmistakable active state that wins even while the pointer is still over the field.</p>
            </div>

            <div className="flex w-full flex-col gap-density-5xl">
                <SectionCard
                    title="Standard Input"
                    elevation={2}
                    intro={<p className="body-xl">This example input features each item of an input's anatomy that could exist for a given input: a label with an info tooltip, a leading icon, placeholder text, and hint text underneath that turns into the error message when validation fails.</p>}
                >
                    <Well>
                        <Labelled align="start" label="Anatomy — label, tooltip, leading icon, placeholder, hint and error">
                            <div className="grid w-full grid-cols-1 items-start gap-xl md:grid-cols-2">
                                <TextField size="lg" label="Email" tooltip="We only use this to send your receipt." icon={EnvelopeSimpleIcon} placeholder="bryan@drydock.design" helper="This is a hint text to help user." required />
                                <TextField size="lg" label="Password" icon={LockIcon} type="password" placeholder="At least 8 characters" error="Passwords need a number." defaultValue="sailboat" />
                                <TextField size="lg" label="Name" icon={UserIcon} placeholder="Disabled field" disabled />
                                <TextField label="Display size" size="display" placeholder="For hero forms" />
                            </div>
                        </Labelled>
                    </Well>
                    <p className="body-xl text-text-secondary">SM to XL on the control scale every Drydock control shares, so a field sits level with the buttons and dropdowns of its size, plus Display in the display face for hero forms. Size sets the type and the icon too.</p>
                    <Well>
                        {(['sm', 'md', 'lg', 'xl'] as const).map((s) => (
                            <Labelled key={s} align="start" label={SIZE_LABEL[s]}>
                                <TextField size={s} placeholder="Placeholder" aria-label={`${SIZE_LABEL[s]} field`} className="w-full max-w-[420px]" />
                            </Labelled>
                        ))}
                        <Labelled align="start" label="Display · 72">
                            <TextField size="display" placeholder="Placeholder" aria-label="Display field" className="w-full max-w-[520px]" />
                        </Labelled>
                    </Well>
                </SectionCard>

                <SectionCard
                    title="Mega Inputs"
                    elevation={3}
                    intro={<p className="body-xl">Used mainly for access codes or similar situations. One box per digit, four or six digits split by a dash; typing, pasting and arrow keys all just work, and the field can hand off the code the moment it is complete.</p>}
                >
                    <Well>
                        <Labelled align="start" label="Six digits, with a hint">
                            <VerificationCode size="xl" digits={6} label="Verification code" helper="Enter the 6-digit code we sent you." />
                        </Labelled>
                        <Labelled align="start" label="Four digits, large, masked">
                            <VerificationCode digits={4} size="3xl" label="PIN" mask />
                        </Labelled>
                    </Well>
                </SectionCard>

                <SectionCard
                    title="Search"
                    elevation={4}
                    intro={<p className="body-xl">The search bar is a text field shaped for one job: a magnifying glass, a pill, a keyboard shortcut badge that gives way to a clear button once you've typed. Enter submits, Escape clears.</p>}
                >
                    <Well>
                        <Labelled align="start" label="With the shortcut badge">
                            <SearchBar size="sm" placeholder="Search the docs…" shortcut="⌘K" aria-label="Search" className="w-full max-w-[520px]" />
                        </Labelled>
                        <Labelled align="start" label="Large, with a value — the badge gives way to the clear button">
                            <SearchBar size="md" placeholder="Large search" defaultValue="anchors" aria-label="Large search" className="w-full max-w-[620px]" />
                        </Labelled>
                    </Well>
                </SectionCard>

                <SectionCard
                    title="Date Picker"
                    elevation={5}
                    intro={<p className="body-xl">One day, picked from a month. The trigger is a dropdown's, on the same sizes, so a date sits level with the dropdowns beside it in a form. Arrow keys move by day and week, Page Up and Page Down turn the month, and a × clears the date.</p>}
                >
                    <Well>
                        <Labelled align="start" label="In a form row, LG beside LG dropdowns">
                            <div className="grid w-full grid-cols-1 items-start gap-xl md:grid-cols-2">
                                <Dropdown size="lg" label="Column" defaultValue="pressing" options={[{value: 'pressing', label: 'Pressing'}, {value: 'backlog', label: 'Backlog'}]} />
                                <DatePicker size="lg" label="Due date" defaultValue={toDateKey(TODAY)} />
                            </div>
                        </Labelled>
                        <Labelled align="start" label="SM, with a range and a hint">
                            <DatePicker
                                size="sm"
                                label="Delivery"
                                min={toDateKey(TODAY)}
                                max={toDateKey(SIX_WEEKS_OUT)}
                                helper="We deliver within the next six weeks."
                                fieldClassName="max-w-[320px]"
                            />
                        </Labelled>
                    </Well>
                </SectionCard>
            </div>
        </section>
    )
}
