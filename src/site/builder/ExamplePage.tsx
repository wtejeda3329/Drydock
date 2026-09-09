import {useLayoutEffect, useRef} from 'react'
import {DrydockLogo} from '../../Components/Brand/DrydockLogo'
import {BrandMark} from './BrandMark'
import {NeuChart} from '../content/components/NeuChart'
import {cn} from '../../lib/cn'
import {humanize, paletteSteps} from './derive'
import type {BuilderState, ShadowPreset} from './store'

/** The card shadow per preset (Figma draws the example in Neu always-black). */
const SHADOW: Record<ShadowPreset, {lg: string; sm: string}> = {
    soft: {lg: 'primary-shadow-lg', sm: 'primary-shadow-sm'},
    paper: {lg: 'paper-shadow-lg', sm: 'paper-shadow-sm'},
    mist: {lg: 'mist-shadow-lg', sm: 'mist-shadow-sm'},
    neu: {lg: 'neu-shadow-lg-always-black', sm: 'neu-shadow-sm-always-black'},
}

/** The smallest the chart's number may go before it is allowed to overflow (it never has to at 220px). */
const FIT_MIN_PX = 18

/**
 * Text clamped to its parent's content width: the font size is the composite style's own size, shrunk (never grown)
 * until the line fits, with a floor. A hidden probe at the base size is what gets measured, so re-fitting after a
 * typeface change (the Builder swaps fonts through CSS variables) or a font load never feeds back on itself.
 */
function FitText({children, className}: {children: string; className?: string}) {
    const probe = useRef<HTMLSpanElement>(null)
    const text = useRef<HTMLSpanElement>(null)
    useLayoutEffect(() => {
        const p = probe.current
        const t = text.current
        const parent = t?.parentElement
        if (!p || !t || !parent) return
        const fit = () => {
            const ps = getComputedStyle(parent)
            const avail = parent.clientWidth - parseFloat(ps.paddingLeft) - parseFloat(ps.paddingRight)
            const base = parseFloat(getComputedStyle(p).fontSize)
            const width = p.getBoundingClientRect().width
            const next = width > avail ? Math.max(FIT_MIN_PX, (base * avail) / width) : base
            t.style.fontSize = next < base ? `${next.toFixed(2)}px` : ''
        }
        fit()
        const ro = new ResizeObserver(fit)
        ro.observe(p)
        ro.observe(parent)
        document.fonts?.addEventListener('loadingdone', fit)
        return () => {
            ro.disconnect()
            document.fonts?.removeEventListener('loadingdone', fit)
        }
    }, [children])
    return (
        <>
            <span ref={probe} aria-hidden className={cn(className, 'pointer-events-none invisible absolute whitespace-nowrap')}>{children}</span>
            <span ref={text} className={cn(className, 'whitespace-nowrap')}>{children}</span>
        </>
    )
}

/** Figma "BuilderExamplePage" (3470:10485): the live sample. It renders in the page's own brand — the Playground root is data-brand="custom". */
export function ExamplePage({state}: {state: BuilderState}) {
    const shadow = SHADOW[state.styles.shadow]
    const name = state.name.trim() || 'Your Brand Name'
    const pie = cn('flex min-w-0 flex-1 flex-col gap-density-md rounded-lg bg-surface-primary-elevation-1 p-xl', shadow.lg)
    const tile = cn('flex items-center justify-center rounded-sm px-sm py-density-7xl header-md-bold', shadow.sm)
    return (
        <div className="flex min-w-0 flex-1 flex-col gap-density-5xl">
            <div className="flex flex-col gap-density-md">
                {state.logo ? <BrandMark logo={state.logo} label={`${name} logo`} className="h-[40px] max-w-[240px] self-start text-primary-action" /> : <DrydockLogo variant="mark" className="h-[40px] w-auto self-start text-primary-action" />}
                <h2 className="display-lg-bold text-text-primary">{name}</h2>
                <div className="flex flex-col gap-density-xs">
                    <p className="header-xl-medium text-text-primary">Checkout your new design system at a glance</p>
                    <p className="body-xl text-text-secondary">This is just an example of what your fonts, styles, and brand will feel like with your new design system.</p>
                </div>
            </div>

            <div className="flex flex-col gap-density-md rounded-md bg-surface-primary-elevation-3 px-xl py-density-xl primary-shadow-2xl">
                <div className="flex flex-col gap-5xl md:flex-row">
                    <div className={cn(pie, 'items-center')}>
                        <h3 className="header-lg-semibold text-center text-text-primary">This is a Card with Your Styles!</h3>
                        <div className="relative size-[220px] max-w-full">
                            {/* The Cards page's Neu ring (thick arcs, surface-colored cutouts where they overlap) in the brand's action colors. */}
                            <NeuChart fills={['var(--dd-tertiary-action)', 'var(--dd-secondary-action)', 'var(--dd-primary-action)']} className="absolute inset-[-1.94%] size-[103.88%] overflow-visible" />
                            {/* The ring's clear centre is ~64% of its width; the number is clamped to fit it in any typeface. */}
                            <div className="absolute inset-0 flex flex-col items-center justify-center px-[18%]">
                                <FitText className="display-md-semibold text-primary-action">$15,212</FitText>
                                <span className="header-md-bold text-text-secondary">Total</span>
                            </div>
                        </div>
                        <ul className="flex w-full flex-col gap-density-2xs body-2xl-medium">
                            <li className="flex items-center gap-xs text-primary-action"><span aria-hidden className="size-[12px] shrink-0 rounded-pill bg-primary-action" /><span className="flex-1">Primary Color</span><span>$11,107</span></li>
                            <li className="flex items-center gap-xs text-secondary-action"><span aria-hidden className="size-[12px] shrink-0 rounded-pill bg-secondary-action" /><span className="flex-1">Secondary Color</span><span>$2,927</span></li>
                            <li className="flex items-center gap-xs text-tertiary-action"><span aria-hidden className="size-[12px] shrink-0 rounded-pill bg-tertiary-action" /><span className="flex-1">Tertiary Color</span><span>$1,149</span></li>
                        </ul>
                    </div>
                    <div className={pie}>
                        <h3 className="header-lg-semibold text-center text-text-primary">This is a Another!</h3>
                        <p className="body-xl text-text-secondary">This is some random text to fill space. Check out your color palette below. Do the colors feel good together? Do they have harmony?</p>
                        {(['primary', 'secondary', 'tertiary'] as const).map((role) => (
                            <div key={role} className="flex flex-col gap-density-2xs">
                                <p className="body-xl text-text-secondary">
                                    {humanize(role)} Palette: <span className={cn('body-xl-semibold', role === 'primary' ? 'text-primary-action' : role === 'secondary' ? 'text-secondary-action' : 'text-tertiary-action')}>{humanize(state.colors[role])}</span>
                                </p>
                                <div className="flex h-[40px] w-full overflow-hidden rounded-sm">
                                    {paletteSteps(state.colors[role]).map(([step, hex]) => <span key={step} title={step} className="min-w-0 flex-1" style={{background: hex}} />)}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className={cn('flex flex-col gap-density-md rounded-md bg-surface-primary-elevation-1 px-xl py-density-xl', shadow.lg)}>
                    <p className="body-3xl text-text-primary">Now checkout your surface colors. Do these feel right? If they don’t feel perfect, don’t worry, when you export the tokens, you can edit the entirety of the color mapping however you like.</p>
                    <div className="flex flex-col gap-sm">
                        <div className={cn(tile, 'bg-surface-primary-elevation-3 text-text-primary')}>Primary Surface</div>
                        <div className={cn(tile, 'bg-surface-secondary-elevation-3 text-text-primary')}>Secondary Surface</div>
                        <div className={cn(tile, 'bg-surface-tertiary-elevation-3 text-text-primary')}>Tertiary Surface</div>
                        <div className="grid grid-cols-2 gap-sm md:grid-cols-4">
                            <div className={cn(tile, 'bg-splash-1 text-text-on-splash-1')}>Splash 1</div>
                            <div className={cn(tile, 'bg-splash-2 text-text-on-splash-2')}>Splash 2</div>
                            <div className={cn(tile, 'bg-splash-3 text-text-on-splash-3')}>Splash 3</div>
                            <div className={cn(tile, 'bg-splash-4 text-text-on-splash-4')}>Splash 4</div>
                        </div>
                    </div>
                </div>

                <div className={cn('flex flex-col gap-density-md rounded-md bg-surface-primary-elevation-1 px-xl py-density-xl', shadow.lg)}>
                    <div className="flex flex-col gap-density-md">
                        <h3 className="header-lg-semibold text-text-primary">Want to see more to make sure everything looks right?</h3>
                        <div className="flex flex-col gap-density-md body-3xl text-text-primary">
                            <p>You can click the “Add Brand to Site” button at the top of this page and it will actually temporarily add your brand as another theme to the site. Then, you can check out all of the different components across the site and really test how your design system could look in action.</p>
                            <p>Before you’re done, don’t forget to export your tokens so that you can use them in code and in Figma!</p>
                        </div>
                    </div>
                    <p className="accent-xl text-text-primary">{name}</p>
                </div>
            </div>
        </div>
    )
}
