import {HandHeartIcon} from '@phosphor-icons/react'
import {Accordion} from '../../../Components/UI/Accordion/Accordion'
import {GraphicBlock, PageSection} from '../../components/PageSection'
import {DemoCard, Example} from '../shared'

/** Components → Accordions. Copy from Figma (3341:6069); the states are the live component. */
export default function AccordionsContent() {
    return (
        <>
            <PageSection>
                <p>The Drydock accordion consists of two smaller components next to each other, but the whole area remains clickable. Upon hover, these two components “connect” via a third element that is hidden until then. The connection is a simple scale animation of the hidden element. Once clicked, the connector disappears again and the accordion is expanded, with the corner tokens adjusted to a tighter radius.</p>
                <p>Use accordions for content a user may want but doesn't need — details, settings groups, long answers — never for the one thing the page is about.</p>
            </PageSection>

            <PageSection title="Accordion States">
                <DemoCard contentClassName="flex-col items-stretch gap-density-lg">
                    <Example label="Default (collapsed)" className="items-stretch">
                        <Accordion icon={HandHeartIcon} title="Accordion Title" isOpen={false} onToggle={() => undefined} elevation={3}>
                            <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
                        </Accordion>
                    </Example>
                    <Example label="Hover" className="items-stretch">
                        <Accordion icon={HandHeartIcon} title="Accordion Title" isOpen={false} onToggle={() => undefined} elevation={3} forceHover>
                            <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
                        </Accordion>
                    </Example>
                    <Example label="Expanded" className="items-stretch">
                        <Accordion icon={HandHeartIcon} title="Accordion Title" isOpen onToggle={() => undefined} elevation={3}>
                            <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
                        </Accordion>
                    </Example>
                </DemoCard>
            </PageSection>
            <GraphicBlock />
        </>
    )
}
