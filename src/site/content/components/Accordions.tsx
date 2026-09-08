import {useState} from 'react'
import {FadersIcon, HandHeartIcon, PersonSimpleSkiIcon} from '@phosphor-icons/react'
import {Accordion} from '../../../Components/UI/Accordion/Accordion'
import {GraphicBlock, PageSection} from '../../components/PageSection'
import {DemoCard} from '../shared'

const ITEMS = [
    {icon: HandHeartIcon, title: 'Depth & Character', body: 'As user experience matured and interfaces became simpler, something was lost along the way: character. Drydock aims to break the mold and encourages expression and playfulness within the UI.', elevation: 2},
    {icon: PersonSimpleSkiIcon, title: 'Heightened Interactivity & Motion', body: 'Interactions should feel alive. From micro-animations to transitions between states, motion is a first-class design consideration that reinforces brand personality and guides the user.', elevation: 3},
    {icon: FadersIcon, title: 'Brand Flexibility & Customization', body: 'Drydock is a robust token system, allowing brands to customize nearly anything they need just by adding a new brand to the existing token structure.', elevation: 4},
] as const

/** Components → Accordions. Copy from Figma (3341:6069); the states are the live component. */
export default function AccordionsContent() {
    const [open, setOpen] = useState<number | null>(0)
    return (
        <>
            <PageSection>
                <p>The Drydock accordion consists of two smaller components next to each other, but the whole area remains clickable. Upon hover, these two components “connect” via a third element that is hidden until then. The connection is a simple scale animation of the hidden element. Once clicked, the connector disappears again and the accordion is expanded, with the corner tokens adjusted to a tighter radius.</p>
                <p>Use accordions for content a user may want but doesn't need — details, settings groups, long answers — never for the one thing the page is about.</p>
            </PageSection>

            <PageSection title="Accordion States">
                <p>Default (collapsed), hover, and expanded. Hover the closed rows to see the connector bridge the gap; open one and the others stay put. Each row here sits one elevation step up from the last.</p>
                <DemoCard contentClassName="flex-col items-stretch gap-density-md">
                    {ITEMS.map((item, i) => (
                        <Accordion key={item.title} icon={item.icon} title={item.title} isOpen={open === i} onToggle={() => setOpen(open === i ? null : i)} elevation={item.elevation}>
                            <p>{item.body}</p>
                        </Accordion>
                    ))}
                </DemoCard>
            </PageSection>
            <GraphicBlock />
        </>
    )
}
