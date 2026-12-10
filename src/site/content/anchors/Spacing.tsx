import desktop from '../../../../tokens/breakpoints/desktop.json'
import density from '../../../../tokens/density/normal.json'
import {PageSection} from '../../components/PageSection'
import {Callout, DemoCard, Principles, Token, useTokenValue} from '../shared'

const SPACING_KEYS = Object.keys((desktop as {spacing: Record<string, unknown>}).spacing).filter((k) => k !== 'none')
const CORNER_KEYS = Object.keys((desktop as {corners: Record<string, unknown>}).corners)
/** Every density step, 4xs to 23xl (the three modes share one set of names; `none` is not a step). */
const DENSITY_KEYS = Object.keys((density as {spacing: Record<string, unknown>}).spacing).filter((k) => k !== 'none')

function SpaceBar({token}: {token: string}) {
    const {ref, value} = useTokenValue(`--dd-space-${token}`)
    return (
        <div className="grid items-center gap-sm" style={{gridTemplateColumns: '64px 1fr 56px'}}>
            <Token>{token}</Token>
            <div className="h-[12px] rounded-3xs bg-primary-action" style={{width: `var(--dd-space-${token})`, minWidth: 1}} />
            <span ref={ref} className="body-sm text-text-tertiary">{value}</span>
        </div>
    )
}

function DensityBar({token}: {token: string}) {
    const {ref, value} = useTokenValue(`--dd-density-${token}`)
    // 112: `density-23xl` runs 98–100px wide on desktop in every brand, so no label wraps.
    return (
        <div className="grid items-center gap-sm" style={{gridTemplateColumns: '112px 1fr 56px'}}>
            <Token>density-{token}</Token>
            <div className="h-[12px] rounded-3xs bg-secondary-action" style={{width: `var(--dd-density-${token})`, minWidth: 1}} />
            <span ref={ref} className="body-sm text-text-tertiary">{value}</span>
        </div>
    )
}

function CornerBox({token}: {token: string}) {
    const {ref, value} = useTokenValue(`--dd-corner-${token}`)
    return (
        <div className="flex flex-col items-center gap-density-xs">
            <div className="size-[72px] border-2 border-primary-ink bg-surface-transparent-primary-action-10" style={{borderRadius: `var(--dd-corner-${token})`}} />
            <Token>{token}</Token>
            <span ref={ref} className="body-sm text-text-tertiary">{value}</span>
        </div>
    )
}

/** Anchors → Spacing & Sizing (added 2026-09-08; no Figma screen yet). Every value is read live from the tokens. */
export default function SpacingContent() {
    return (
        <>
            <PageSection title="One Scale for Everything">
                <p>Spacing and corner radii step along the same four-point progression, from a hairline to whole page gutters. Because a brand picks its values from that one scale, padding inside a button and the gap between two cards always feel related. Control heights work differently: buttons, chips, tabs, and fields sit on a fixed scale of their own, from 24 to 80 pixels, so a control is the same height in every brand, density, and breakpoint.</p>
                <Principles
                    items={[
                        {title: 'Spacing tokens', body: 'name distances — padding, gaps, margins — from 4xs up to 23xl. They are brand-scoped, so a brand with a roomier voice can widen them without touching a component.'},
                        {title: 'Density tokens', body: 'are references into that spacing scale, and they move. Tight points most steps at a smaller spacing token and Loose at a larger one (density-md is sm in Tight and lg in Loose), so an app, a page, or a single card can breathe or compress while every X-axis measurement stays put.'},
                        {title: 'Breakpoint tokens', body: 'shrink the whole scale — type, spacing and corners together — below the mobile width, so a layout tightens on a phone without a second set of rules.'},
                    ]}
                />
                <Callout title="The axis rule">
                    Vertical rhythm uses density tokens; horizontal spacing uses plain spacing tokens. That is why the density switcher in the
                    header changes how tall cards and sections are and how far apart they sit, but never how wide. Controls keep their
                    height at every density.
                </Callout>
            </PageSection>

            <PageSection title="Spacing Scale">
                <p>Live from the tokens for the current brand and breakpoint.</p>
                <DemoCard contentClassName="flex-col flex-nowrap items-stretch gap-density-xs">
                    {SPACING_KEYS.map((k) => <SpaceBar key={k} token={k} />)}
                </DemoCard>
            </PageSection>

            <PageSection title="Density">
                <p>The same distances resolved through the density setting. Flip Tight / Normal / Loose in the header to see them move.</p>
                <DemoCard contentClassName="flex-col flex-nowrap items-stretch gap-density-xs">
                    {DENSITY_KEYS.map((k) => <DensityBar key={k} token={k} />)}
                </DemoCard>
            </PageSection>

            <PageSection title="Corners">
                <p>Radii follow the same progression, with <Token>sharp</Token> and <Token>pill</Token> at the ends and a separate <Token>button-*</Token> set so a brand can round its buttons differently from its cards.</p>
                <DemoCard contentClassName="gap-xl">
                    {CORNER_KEYS.map((k) => <CornerBox key={k} token={k} />)}
                </DemoCard>
            </PageSection>
        </>
    )
}
