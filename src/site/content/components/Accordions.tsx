import {useState} from 'react'
import {HandHeartIcon} from '@phosphor-icons/react'
import {Accordion} from '../../../Components/UI/Accordion/Accordion'
import {Labelled, SectionCard, Well} from '../shared'

const SIZES = [
    ['sm', 'Small', '48px row, 20px icon, 16px title — for dense lists and settings.'],
    ['md', 'Medium', '70px row, 28px icon, 20px title — the standard size for most use cases.'],
    ['lg', 'Large', '124px row, 48px icon, 32px title — for a few prominent sections.'],
] as const

/** Components → Accordions. Copy from Figma (3341:6069); the three sizes are live — hover for the connector, click to expand. */
export default function AccordionsContent() {
    const [open, setOpen] = useState<string | null>(null)
    return (
        <section className="mx-auto flex w-full max-w-[968px] flex-col gap-density-15xl">
            <div className="flex flex-col gap-density-md header-2xl text-text-secondary">
                <p>The Drydock accordion consists of two smaller components next to each other, but the whole area remains clickable. Upon hover, these two components “connect” via a third element that is hidden until then. The connection is a simple scale animation of the hidden element. Once clicked, the connector disappears again and the accordion is expanded, with the corner tokens adjusted to a tighter radius.</p>
                <p>Use accordions for content a user may want but doesn't need — details, settings groups, long answers — never for the one thing the page is about.</p>
            </div>

            <div className="flex w-full flex-col gap-density-5xl">
                <SectionCard
                    title="Sizes"
                    elevation={2}
                    intro={<p className="body-xl">Three sizes, each with its own row height, icon and title scale, and expanded corner radius. An accordion narrower than 480px steps down to Small, so on a phone all three show as Small. They are live: hover one for the connector, click it to expand, and click again to collapse.</p>}
                >
                    <Well>
                        {SIZES.map(([size, label, note]) => (
                            <Labelled key={size} align="start" label={`${label} — ${note}`}>
                                <div className="w-full">
                                    <Accordion icon={HandHeartIcon} title="Accordion Title" size={size} elevation={4} isOpen={open === size} onToggle={() => setOpen((current) => (current === size ? null : size))}>
                                        <p>The panel opens to fit whatever sits inside it: a paragraph, a list, a form. The body keeps the title's indent so the copy reads as part of the same item, and the connector on the left ties the two together.</p>
                                    </Accordion>
                                </div>
                            </Labelled>
                        ))}
                    </Well>
                </SectionCard>
            </div>
        </section>
    )
}
