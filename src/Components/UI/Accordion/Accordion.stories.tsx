import {useState} from 'react'
import {expect, fireEvent, userEvent, waitFor} from 'storybook/test'
import type {Meta, StoryObj} from '@storybook/react-vite'
import {Accordion} from './Accordion'
import {WavesIcon, SparkleIcon, SlidersHorizontalIcon, BrowserIcon} from '@phosphor-icons/react'

const meta: Meta<typeof Accordion> = {
    title: 'Components/Universal/Accordion',
    component: Accordion,
    parameters: {
        docs: {
            description: {
                component: `
The Accordion component features a unique "connect" interaction on hover.

## States
- **Default**: A pill-shaped label with icon sits alongside a circular + button, separated by a gap.
- **Hover**: An organic connector SVG scales in from center between the pill and circle, visually bridging them. Pill, connector and circle all step up one surface elevation.
- **Expanded**: The pill morphs into a card (corner-sm / md / xl by size, 36px side padding) with body copy indented under the title. The + rotates 45° to become ×. Clicking again collapses it.

## Props
- \`icon\` — Phosphor icon component displayed in the pill
- \`title\` — Text label in the pill (truncated with ellipsis when closed, wraps when open)
- \`children\` — Expandable body content
- \`isOpen\` / \`onToggle\` — Controlled open state
- \`elevation\` — Base surface elevation (1–5), controls the background shade; hover uses the next one up. Each accordion in a group can use a different elevation for visual depth.
- \`size\` — \`sm\` 48px · \`md\` 70px · \`lg\` 124px minimum rows (Figma Small / Medium / Large). The circle always matches the pill's closed height, so Large renders 128px at normal density.

## Tokens used
- \`surface-primary-elevation-{n}\` — base background per elevation
- \`corner-sm\` / \`corner-md\` / \`corner-xl\` — expanded card and button corners per size
- \`space-xs\` inner gap, \`space-xl\` pill-to-button gap, \`space-4xl\` expanded side padding
- Titles \`header-md/md/2xl-medium\`, body \`body-sm/xl/2xl\`

## Accessibility
Built on Base UI Accordion. The icon + title is an \`<h3>\` heading wrapping a \`<button aria-expanded aria-controls>\`; the body is a labeled \`region\`. Tab reaches the trigger, Enter / Space toggle it, and the panel animates through Base UI's \`data-starting-style\` / \`data-ending-style\`. The whole row is still clickable; the circle is a visual echo (\`aria-hidden\`).

## Animation
All transitions are 500ms ease-in-out. The connector uses a center-outward scale. The + icon rotates to × on open. Border radii, padding, and content height all animate simultaneously.
                `,
            },
        },
    },
    argTypes: {
        icon: {table: {disable: true}},
        children: {table: {disable: true}},
        isOpen: {control: 'boolean'},
        elevation: {control: {type: 'range', min: 1, max: 5, step: 1}},
        size: {control: 'select', options: ['sm', 'md', 'lg']},
    },
}

export default meta
type Story = StoryObj<typeof Accordion>

// Interactive wrapper to handle state
function AccordionDemo({elevation, size}: {elevation?: number, size?: 'sm' | 'md' | 'lg'}) {
    const [open, setOpen] = useState<number | null>(null)
    return (
        <div className="flex flex-col gap-density-xl" style={{maxWidth: 900}}>
            <Accordion
                icon={WavesIcon}
                title="Depth & Character"
                isOpen={open === 0}
                onToggle={() => setOpen(open === 0 ? null : 0)}
                elevation={elevation ?? 2}
                size={size ?? 'lg'}
            >
                <p className="mb-density-md">Like all things cosmetic, the trends seen in digital interfaces have experienced constant change over the years. These trends are often shaped by technology. As user experience matured and interfaces became simpler and more intuitive as flat design took over, something was lost along the way; <strong>character.</strong></p>
                <p>Now, in the age of AI, it's easier than ever to design a user interface, though many end up looking more or less the same. Drydock aims to break the mold and encourages expression and playfulness within the UI.</p>
            </Accordion>
        </div>
    )
}

export const Default: Story = {
    render: () => <AccordionDemo />,
}

// Group with staggered elevations
function AccordionGroupDemo() {
    const [open, setOpen] = useState<number | null>(null)
    return (
        <div className="flex flex-col gap-density-xl" style={{maxWidth: 900}}>
            <Accordion icon={WavesIcon} title="Depth & Character" isOpen={open === 0} onToggle={() => setOpen(open === 0 ? null : 0)} elevation={2}>
                <p className="mb-density-md">Like all things cosmetic, the trends seen in digital interfaces have experienced constant change over the years. These trends are often shaped by technology.</p>
                <p>Drydock aims to break the mold and encourages expression and playfulness within the UI.</p>
            </Accordion>
            <Accordion icon={SparkleIcon} title="Heightened Interactivity & Motion" isOpen={open === 1} onToggle={() => setOpen(open === 1 ? null : 1)} elevation={3}>
                <p>Interactions should feel alive. From micro-animations to transitions between states, motion is a first-class design consideration that reinforces brand personality and guides the user.</p>
            </Accordion>
            <Accordion icon={SlidersHorizontalIcon} title="Brand Flexibility & Customization" isOpen={open === 2} onToggle={() => setOpen(open === 2 ? null : 2)} elevation={4}>
                <p>The token architecture is built so that any brand can diverge meaningfully while sharing the same underlying component system. Fonts, colors, corners, spacing, and density are all brand-configurable.</p>
            </Accordion>
            <Accordion icon={BrowserIcon} title="Novelty without Compromising Established Mental Models" isOpen={open === 3} onToggle={() => setOpen(open === 3 ? null : 3)} elevation={5}>
                <p>Drydock brands push visual boundaries while respecting the interaction patterns users already know. Innovation lives in the aesthetic layer, not at the expense of usability.</p>
            </Accordion>
        </div>
    )
}

export const Group: Story = {
    render: () => <AccordionGroupDemo />,
    parameters: {
        docs: {
            description: {
                story: 'Four accordions with staggered elevations (2–5). Only one can be open at a time.',
            },
        },
    },
}

// Elevation variants
export const Elevation2: Story = {
    render: () => <AccordionDemo elevation={2} />,
    parameters: {docs: {description: {story: 'Surface primary elevation 2 — lightest.'}}},
}

export const Elevation3: Story = {
    render: () => <AccordionDemo elevation={3} />,
    parameters: {docs: {description: {story: 'Surface primary elevation 3.'}}},
}

export const Elevation4: Story = {
    render: () => <AccordionDemo elevation={4} />,
    parameters: {docs: {description: {story: 'Surface primary elevation 4.'}}},
}

export const Elevation5: Story = {
    render: () => <AccordionDemo elevation={5} />,
    parameters: {docs: {description: {story: 'Surface primary elevation 5 — darkest.'}}},
}

// Size variants
export const Small: Story = {
    render: () => <AccordionDemo size="sm" />,
    parameters: {docs: {description: {story: 'Small — 48px row, 20px icon, 16px title. Good for dense UIs and sidebars.'}}},
}

export const Medium: Story = {
    render: () => <AccordionDemo size="md" />,
    parameters: {docs: {description: {story: 'Medium — 70px row, 28px icon, 20px title. Standard size for most use cases.'}}},
}

export const Large: Story = {
    render: () => <AccordionDemo size="lg" />,
    parameters: {docs: {description: {story: 'Large — 128px row at normal density (124px minimum), 48px icon, 32px title. Hero/feature sections.'}}},
}

/**
 * **`tint="neutral"`** puts the rows on the generic `surface-elevation-*`
 * ramp instead of the branded one.
 *
 * ⚠️ There was no way to ask for it — the elevation was a step on a ramp the
 * component had already chosen, so a product wanting a plain list was
 * re-pointing `--dd-surface-primary-elevation-N` on a wrapper to change the
 * component's mind. A wall of branded pills reads as decoration rather than
 * as a list of questions, which is exactly what an FAQ does not want.
 */
export const NeutralTint: Story = {
    render: () => {
        const Demo = () => {
            const [open, setOpen] = useState<number | null>(null)
            return (
                <div className="flex flex-col gap-density-md" style={{maxWidth: 760}}>
                    {["Is my traffic actually private?", "What happens if my host goes offline?", "Can I move cities later?"].map((q, i) => (
                        <Accordion
                            key={q}
                            icon={WavesIcon}
                            title={q}
                            tint="neutral"
                            size="sm"
                            isOpen={open === i}
                            onToggle={() => setOpen(open === i ? null : i)}
                        >
                            <p>A plain list of questions, on the generic ramp.</p>
                        </Accordion>
                    ))}
                </div>
            )
        }
        return <Demo />
    },
}

/**
 * **`fill`** sets the colour straight from a token. A translucent one, such as
 * `surface-transparent-neutral-10`, takes on the page under it — here a tinted
 * page, where the neutral ramp's opaque grey reads as grey-on-blue. Hover lays
 * a 10 % neutral layer on top; while hovered the pill, connector and circle are
 * painted in the solid colour that makes over the page, so they join without seams.
 */
export const Fill: Story = {
    render: () => {
        const Demo = () => {
            const [open, setOpen] = useState<number | null>(null)
            return (
                <div className="flex flex-col gap-density-md bg-surface-primary-elevation-1 p-xl" style={{maxWidth: 760}}>
                    {["Push a Software Update to Everyone", "Set Up a New Travel Router", "Change a Server’s Firewall Safely"].map((q, i) => (
                        <Accordion
                            key={q}
                            icon={WavesIcon}
                            title={q}
                            fill="surface-transparent-neutral-10"
                            size="md"
                            isOpen={open === i}
                            onToggle={() => setOpen(open === i ? null : i)}
                        >
                            <p>The same 10 % wash as a neutral Card, so the two sit together on one page.</p>
                        </Accordion>
                    ))}
                </div>
            )
        }
        return <Demo />
    },
}

/**
 * **A wrapped title leaves an even row.** The circle used to be sized to the
 * pill's closed height, so a question running to two lines grew the pill AND
 * ballooned the circle beside it — and that row bulged out of the list.
 * Capped, a long question is a taller pill next to an ordinary circle, which
 * reads as a long question rather than as a mistake.
 *
 * Narrow the viewport to make the first one wrap further.
 */
export const WrappedTitle: Story = {
    render: () => {
        const Demo = () => {
            const [open, setOpen] = useState<number | null>(null)
            const rows = [
                "Does a question long enough to run onto two or even three lines still leave an even row down the list?",
                "A short one",
            ]
            return (
                <div className="flex flex-col gap-density-md" style={{maxWidth: 460}}>
                    {rows.map((q, i) => (
                        <Accordion key={q} icon={WavesIcon} title={q} size="sm" isOpen={open === i} onToggle={() => setOpen(open === i ? null : i)}>
                            <p>The circle beside it stays the size its size says it is.</p>
                        </Accordion>
                    ))}
                </div>
            )
        }
        return <Demo />
    },
}

/**
 * **A click in the open answer is the reader's.** Selecting its text, or pressing a link or a button an app put in
 * it, leaves the accordion open: any click in the panel used to fold it shut, because the whole row toggles. The pill,
 * the circle and the title still toggle. Not in the sidebar: it opens itself and checks.
 */
export const ClicksInTheAnswer: Story = {
    tags: ['!dev', '!autodocs'],
    render: () => {
        const Demo = () => {
            const [open, setOpen] = useState(false)
            const [saved, setSaved] = useState(0)
            return (
                <div style={{maxWidth: 760}}>
                    <Accordion icon={WavesIcon} title="Can I move cities later?" size="md" isOpen={open} onToggle={() => setOpen((was) => !was)}>
                        <p>Yes. Your router follows you, and its server stays where it is.</p>
                        <button type="button" className="body-sm underline" onClick={() => setSaved((n) => n + 1)}>
                            Save this answer ({saved})
                        </button>
                    </Accordion>
                </div>
            )
        }
        return <Demo />
    },
    play: async ({canvas}) => {
        const trigger = canvas.getByRole('button', {name: 'Can I move cities later?'})
        const expanded = () => trigger.getAttribute('aria-expanded')
        await userEvent.click(trigger)
        await waitFor(() => expect(expanded()).toBe('true'))

        const answer = canvas.getByText(/Your router follows you/)
        await userEvent.click(answer)
        await expect(expanded(), 'a click on the answer leaves it open').toBe('true')

        await userEvent.click(canvas.getByRole('button', {name: /Save this answer/}))
        await expect(canvas.getByRole('button', {name: 'Save this answer (1)'}), 'the app’s button still works').toBeInTheDocument()
        await expect(expanded(), 'a press on the app’s button leaves it open').toBe('true')

        // A drag that selects the answer and lets go in the card's padding: the click lands on the card, with text
        // selected.
        const card = trigger.closest('h3')!.parentElement!
        const range = document.createRange()
        range.selectNodeContents(answer)
        getSelection()!.removeAllRanges()
        getSelection()!.addRange(range)
        fireEvent.click(card)
        await expect(expanded(), 'a drag that selected text leaves it open').toBe('true')
        getSelection()!.removeAllRanges()

        // The circle, the pill and the title still toggle.
        const circle = card.nextElementSibling!.nextElementSibling as HTMLElement
        await userEvent.click(circle)
        await waitFor(() => expect(expanded(), 'the circle closes it').toBe('false'))
        await userEvent.click(card)
        await waitFor(() => expect(expanded(), 'the pill opens it').toBe('true'))
        await userEvent.click(trigger)
        await waitFor(() => expect(expanded(), 'the title closes it').toBe('false'))
    },
}

/**
 * **Open while narrow, the title sits in its own small band.** An accordion that was open when it stepped down to the
 * small size (open from the start in a narrow column, or a window narrowed while it was open) kept the large size's
 * closed height until it was closed and opened again: a 16px title alone in a ~100px band. Not in the sidebar.
 */
export const OpenWhileNarrow: Story = {
    tags: ['!dev', '!autodocs'],
    render: () => {
        const Demo = () => {
            const [open, setOpen] = useState(true)
            const [width, setWidth] = useState(360)
            return (
                <div className="flex flex-col gap-density-md">
                    <button type="button" className="body-sm self-start underline" onClick={() => setWidth((w) => (w === 360 ? 900 : 360))}>
                        Width {width}
                    </button>
                    <div style={{width}}>
                        <Accordion icon={WavesIcon} title="Can I move cities later?" size="lg" isOpen={open} onToggle={() => setOpen((was) => !was)}>
                            <p>Yes. Your router follows you, and its server stays where it is.</p>
                        </Accordion>
                    </div>
                </div>
            )
        }
        return <Demo />
    },
    play: async ({canvas}) => {
        const trigger = canvas.getByRole('button', {name: 'Can I move cities later?'})
        const header = trigger.closest('h3')!
        const circle = header.parentElement!.nextElementSibling!.nextElementSibling as HTMLElement
        const snug = () => header.getBoundingClientRect().height - trigger.getBoundingClientRect().height
        const frames = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
        await expect(trigger.getAttribute('aria-expanded')).toBe('true')
        // Stepped down to the small size (its 48 circle), the band around the title is the title, give or take a
        // pixel: no room left over from the large size.
        await waitFor(() => expect(circle.getBoundingClientRect().width).toBe(48))
        await frames()
        await expect(snug(), 'open from the start in a narrow column').toBeLessThan(2)
        // Wide again (the large size), then narrowed while still open.
        await userEvent.click(canvas.getByRole('button', {name: 'Width 360'}))
        await waitFor(() => expect(circle.getBoundingClientRect().width).toBe(124))
        await userEvent.click(canvas.getByRole('button', {name: 'Width 900'}))
        await waitFor(() => expect(circle.getBoundingClientRect().width).toBe(48))
        await frames()
        await expect(snug(), 'narrowed while open').toBeLessThan(2)
    },
}
