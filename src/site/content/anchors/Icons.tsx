import {AnchorIcon, ArrowSquareOutIcon, CompassIcon, LifebuoyIcon, SailboatIcon, WavesIcon} from '@phosphor-icons/react'
import type {IconWeight} from '@phosphor-icons/react/dist/lib/types'
import {Button} from '../../../Components/UI/Button/Button'
import {GraphicBlock, PageSection} from '../../components/PageSection'
import {DemoCard, Example, Token} from '../shared'

const WEIGHTS: IconWeight[] = ['thin', 'light', 'regular', 'bold', 'fill']
const SAMPLE = [AnchorIcon, SailboatIcon, LifebuoyIcon, WavesIcon, CompassIcon]

/** Anchors → Icons. Figma (3250:1761) is a hero and a link to Phosphor; the graphic will carry the icons. */
export default function IconsContent() {
    return (
        <>
            <PageSection>
                <p>Rather than draw and maintain its own set, Drydock adopts Phosphor wholesale. Every component in the system draws its icons from it, so a brand never has to source glyphs — it only chooses how they look.</p>
                <p>
                    Drydock's default weight is <strong className="text-text-primary">Light</strong>: every icon inside a component is Light unless the component says otherwise (an active Bottom Nav item switches to Fill, a Text Field's warning glyph is Regular). Components expose a weight setting for the moments a brand wants something heavier.
                </p>
                <Button size="md" hierarchy="secondary" trailingIcon={ArrowSquareOutIcon} render={<a href="https://phosphoricons.com" target="_blank" rel="noreferrer" />}>
                    Check out Phosphor Icons
                </Button>
            </PageSection>
            <PageSection title="Weights">
                <p>The same five glyphs across Phosphor's weights. In code an icon is a component: <Token>{'<AnchorIcon size={24} weight="light" />'}</Token>.</p>
                <DemoCard contentClassName="gap-xl">
                    {WEIGHTS.map((w) => (
                        <Example key={w} label={w}>
                            <div className="flex items-center gap-sm text-text-primary">
                                {SAMPLE.map((Icon, i) => <Icon key={i} size={28} weight={w} />)}
                            </div>
                        </Example>
                    ))}
                </DemoCard>
            </PageSection>
            <GraphicBlock />
        </>
    )
}
