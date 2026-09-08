import desktop from '../../../../tokens/breakpoints/desktop.json'
import {GraphicBlock, PageSection} from '../../components/PageSection'
import {Callout, DemoCard, Principles, Token, useTokenValue} from '../shared'

const SPACING_KEYS = Object.keys((desktop as {spacing: Record<string, unknown>}).spacing).filter((k) => k !== 'none')
const CORNER_KEYS = Object.keys((desktop as {corners: Record<string, unknown>}).corners)
const DENSITY_KEYS = ['3xs', '2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl']

function SpaceBar({token}: {token: string}) {
    const {ref, value} = useTokenValue(`--dd-space-${token}`)
    return (
        <div className="grid items-center gap-sm" style={{gridTemplateColumns: '64px 1fr 56px'}}>
            <Token>{token}</Token>
            <div className="h-[12px] rounded-3xs bg-primary-action" style={{width: `var(--dd-space-${token})`, minWidth: 1}} />
            <span ref={ref} className="body-lg text-text-tertiary">{value}</span>
        </div>
    )
}

function DensityBar({token}: {token: string}) {
    const {ref, value} = useTokenValue(`--dd-density-${token}`)
    return (
        <div className="grid items-center gap-sm" style={{gridTemplateColumns: '96px 1fr 56px'}}>
            <Token>density-{token}</Token>
            <div className="h-[12px] rounded-3xs bg-secondary-action" style={{width: `var(--dd-density-${token})`, minWidth: 1}} />
            <span ref={ref} className="body-lg text-text-tertiary">{value}</span>
        </div>
    )
}

function CornerBox({token}: {token: string}) {
    const {ref, value} = useTokenValue(`--dd-corner-${token}`)
    return (
        <div className="flex flex-col items-center gap-density-xs">
            <div className="size-[72px] border-2 border-primary-action bg-surface-transparent-primary-action-10" style={{borderRadius: `var(--dd-corner-${token})`}} />
            <Token>{token}</Token>
            <span ref={ref} className="body-lg text-text-tertiary">{value}</span>
        </div>
    )
}

/** Anchors → Spacing & Sizing (added 2026-09-08; no Figma screen yet). Every value is read live from the tokens. */
export default function SpacingContent() {
    return (
        <>
            <PageSection title="One scale for everything">
                <p>Spacing, corner radii and component sizes all step along the same four-point progression, from a hairline to whole page gutters. Because a brand picks its values from that one scale, padding inside a button and the gap between two cards always feel related.</p>
                <Principles
                    items={[
                        {title: 'Spacing tokens', body: 'name distances — padding, gaps, margins — from 3xs up to 23xl. They are brand-scoped, so a brand with a roomier voice can widen them without touching a component.'},
                        {title: 'Density tokens', body: 'are references into that spacing scale, and they move. Tight remaps each step one notch down, Loose one notch up, so an app, a page or a single control can breathe or compress while every X-axis measurement stays put.'},
                        {title: 'Breakpoint tokens', body: 'shrink the whole scale — type, spacing and corners together — below the mobile width, so a layout tightens on a phone without a second set of rules.'},
                    ]}
                />
                <Callout title="The axis rule">
                    Vertical rhythm uses density tokens; horizontal spacing uses plain spacing tokens. That is why the density switcher in the
                    header changes how tall things are and how far apart they sit, but never how wide.
                </Callout>
            </PageSection>

            <PageSection title="Spacing scale">
                <p>Live from the tokens for the current brand and breakpoint.</p>
                <DemoCard contentClassName="flex-col items-stretch gap-density-xs">
                    {SPACING_KEYS.map((k) => <SpaceBar key={k} token={k} />)}
                </DemoCard>
            </PageSection>

            <PageSection title="Density">
                <p>The same distances resolved through the density setting. Flip Tight / Normal / Loose in the header to see them move.</p>
                <DemoCard contentClassName="flex-col items-stretch gap-density-xs">
                    {DENSITY_KEYS.map((k) => <DensityBar key={k} token={k} />)}
                </DemoCard>
            </PageSection>

            <PageSection title="Corners">
                <p>Radii follow the same progression, with <Token>sharp</Token> and <Token>pill</Token> at the ends and a separate <Token>button-*</Token> set so a brand can round its buttons differently from its cards.</p>
                <DemoCard contentClassName="gap-xl">
                    {CORNER_KEYS.map((k) => <CornerBox key={k} token={k} />)}
                </DemoCard>
            </PageSection>
            <GraphicBlock />
        </>
    )
}
