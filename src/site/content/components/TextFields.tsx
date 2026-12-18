import {Link} from 'react-router-dom'
import {EnvelopeSimpleIcon, LockIcon, UserIcon} from '@phosphor-icons/react'
import {DatePicker, toDateKey} from '../../../Components/UI/DatePicker/DatePicker'
import {Dropdown} from '../../../Components/UI/Selections/Dropdown'
import {SearchBar} from '../../../Components/UI/SearchBar/SearchBar'
import {Slider} from '../../../Components/UI/Slider/Slider'
import {TextField} from '../../../Components/UI/TextField/TextField'
import {VerificationCode} from '../../../Components/UI/TextField/VerificationCode'
import {TextLink} from '../../../Components/UI/TextLink/TextLink'
import {Labelled, SectionCard, Well} from '../shared'

// The control scale (src/lib/controlSize.ts): a size is the box's height, shared with every control of that size.
// The date picker demos are relative to the day the page loads.
const TODAY = new Date()
const SIX_WEEKS_OUT = new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() + 42)

const SIZE_LABEL = {sm: 'SM · 40', md: 'MD · 48', lg: 'LG · 56', xl: 'XL · 64'} as const

const FILLED_NOTES = "Brand-colored text, icons, and focus rings now use the brand's ink, so they hold their contrast on light surfaces. Fills keep the action color."

/**
 * Components → Forms (Figma "Forms", 3341:4914; the tab was "Text Fields" until 2026-12-18). Our copy on the site's
 * section-card pattern; Search folds in here (Tej 2026-09-08). Text Area (TextField `multiline`) and Text Link joined
 * 2026-12-10; Text Link sits here because Storybook files it under Text Fields. The Slider joined with the tab's
 * new name (Tej's pick "Broaden Two Tabs", 2026-12-18).
 */
export default function TextFieldsContent() {
    return (
        <section className="mx-auto flex w-full max-w-[968px] flex-col gap-density-15xl">
            <div className="flex flex-col gap-density-md header-2xl text-text-secondary">
                <p>Forms are where users tell an app what they need. Most of that is typing, so the text fields lead: the standard text field, the text area, the verification code (Figma's “mega input”), the search bar, and the date picker. They all share the same behavior — a clear rest state, a stronger hover, and an unmistakable active state that wins even while the pointer is still over the field.</p>
                <p>For a value that's easier to feel than to type, like a volume or a price range, there's the slider.</p>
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
                    title="Text Area"
                    elevation={3}
                    intro={<p className="body-xl">A text area is the standard input with multiline turned on, for anything longer than a line: a description, a note, or a message. It keeps the same label, hint, and states, but instead of a drag handle it grows with whatever is typed, so nothing ever hides behind a scrollbar. Give it a starting height in rows and it grows from there.</p>}
                >
                    <Well>
                        <Labelled align="start" label="Empty and filled, starting at three rows and growing with the text">
                            <div className="grid w-full grid-cols-1 items-start gap-xl md:grid-cols-2">
                                <TextField multiline rows={3} size="lg" label="Release notes" placeholder="What changed in this version?" helper="A sentence or two is plenty." />
                                <TextField multiline rows={3} size="lg" label="Summary" helper="A sentence or two is plenty." defaultValue={FILLED_NOTES} />
                            </div>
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
                        <Labelled align="start" label="Four digits, 3XL, masked">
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
                        <Labelled align="start" label="MD, with a value — the badge gives way to the clear button">
                            <SearchBar size="md" placeholder="MD search" defaultValue="anchors" aria-label="MD search" className="w-full max-w-[620px]" />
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

                <SectionCard
                    title="Slider"
                    elevation={5}
                    intro={
                        <div className="flex flex-col gap-density-md body-xl">
                            <p>A slider picks a value, or a range of values, along a track. Drag the thumb, tap anywhere on the track, or use the arrow keys, and the value updates beside the label as it moves, written however it should be read: a percentage, a price, or a plain number.</p>
                            <p>It's built for values where roughly right is right, like a volume or a budget. When the exact number matters, like a quantity or an amount to pay, a text field is still the better call.</p>
                        </div>
                    }
                >
                    <Well>
                        <Labelled align="start" label="One value, with its label and value">
                            <Slider label="Volume" defaultValue={0.4} format={{style: 'percent'}} min={0} max={1} step={0.01} largeStep={0.1} className="max-w-[420px]" />
                        </Labelled>
                        <Labelled align="start" label="A range, written as currency, LG">
                            <Slider size="lg" label="Price" defaultValue={[40, 160]} min={0} max={200} step={5} format={{style: 'currency', currency: 'USD', maximumFractionDigits: 0}} thumbLabels={['Minimum price', 'Maximum price']} className="max-w-[420px]" />
                        </Labelled>
                    </Well>
                </SectionCard>

                <SectionCard
                    title="Text Link"
                    elevation={5}
                    intro={
                        <div className="flex flex-col gap-density-md body-xl">
                            <p>A text link isn't a field, but it lives with them because it's what a sentence does when it points somewhere. It's dotted at rest, so it reads as an aside you can follow instead of competing with the copy around it, and it goes solid on hover so the affordance sharpens right when you're aiming at it.</p>
                            <p>A link that opens a new tab says so with a small arrow, bound to its last word so it never ends up on a line by itself. In an app, it renders your router's own link, which is how the links in this site's copy work.</p>
                        </div>
                    }
                >
                    <Well>
                        <Labelled align="start" label="In a sentence, dotted at rest and solid on hover">
                            <p className="max-w-[620px] body-xl text-text-secondary">
                                Every control sits on the same height scale as the <TextLink render={<Link to="/components/buttons" />}>buttons</TextLink>, and every color comes from <TextLink render={<Link to="/anchors/colors" />}>the brand's palette</TextLink>.
                            </p>
                        </Labelled>
                        <Labelled align="start" label="Opening a new tab, with the arrow that says so">
                            <p className="max-w-[620px] body-xl text-text-secondary">
                                Drydock installs from <TextLink href="https://www.npmjs.com/package/drydock-design-system" newTab>its package on npm</TextLink> with one command.
                            </p>
                        </Labelled>
                    </Well>
                </SectionCard>
            </div>
        </section>
    )
}
