import {InfoIcon, QuestionIcon} from '@phosphor-icons/react'
import {Button} from '../../../Components/UI/Button/Button'
import {IconButton} from '../../../Components/UI/IconButton/IconButton'
import {Tooltip, TooltipProvider} from '../../../Components/UI/Tooltip/Tooltip'
import {GraphicBlock, PageSection} from '../../components/PageSection'
import {DemoCard, Example} from '../shared'

/** Components → Tooltips. Copy from Figma (3341:8906); the timing rule is Drydock's own. */
export default function TooltipsContent() {
    return (
        <>
            <PageSection>
                <p>You should be generous with tooltip implementation, especially if you have a non-technical user base. It is unlikely a user will ever get upset by seeing too many tooltips, but they will certainly get frustrated if they don't know what anything in your interface is.</p>
                <p>Drydock's rule: anything without a visible label shows its label as a tooltip — icon buttons, collapsed tabs, a collapsed side nav — and it shows quickly. Drydock doesn't make its users wait or guess.</p>
            </PageSection>

            <PageSection title="Tooltip Example">
                <p>Hover or focus the info icon. A tooltip can carry a supporting line under its label, and points from whichever side has room.</p>
                <TooltipProvider>
                    <DemoCard contentClassName="gap-xl">
                        <Example label="on an icon">
                            <Tooltip content="This is a tooltip">
                                <IconButton hierarchy="tertiary" size="md" circle icon={InfoIcon} aria-label="Info" tooltip={false} />
                            </Tooltip>
                        </Example>
                        <Example label="with supporting text">
                            <Tooltip content="Sync status" supporting="Last synced 2 minutes ago">
                                <IconButton hierarchy="tertiary" size="md" circle icon={QuestionIcon} aria-label="Sync status" tooltip={false} />
                            </Tooltip>
                        </Example>
                        {(['top', 'right', 'bottom', 'left'] as const).map((side) => (
                            <Example key={side} label={side}>
                                <Tooltip content={`Opens ${side}`} side={side}>
                                    <Button hierarchy="secondary" size="sm">{side}</Button>
                                </Tooltip>
                            </Example>
                        ))}
                    </DemoCard>
                </TooltipProvider>
            </PageSection>
            <GraphicBlock />
        </>
    )
}
