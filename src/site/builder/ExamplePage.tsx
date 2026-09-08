import {useMemo} from 'react'
import {DrydockLogo} from '../../Components/Brand/DrydockLogo'
import {cn} from '../../lib/cn'
import {buildBrandCss, deriveBrand, humanize, paletteSteps} from './derive'
import type {BuilderState, ShadowPreset} from './store'

const SHADOW: Record<ShadowPreset, string> = {soft: 'primary-shadow-lg', paper: 'paper-shadow-lg', mist: 'mist-shadow-lg', neu: 'neu-shadow-lg'}

/** Figma "BuilderExamplePage": the live sample, scoped to the custom brand's tokens (data-brand="custom" + its own style tag). */
export function ExamplePage({state, theme}: {state: BuilderState; theme: 'dark' | 'light'}) {
    const {css} = useMemo(() => buildBrandCss(deriveBrand(state), 'custom', {display: state.type.displayCaps, header: state.type.headerCaps}), [state])
    const shadow = SHADOW[state.styles.shadow]
    const name = state.name.trim() || 'Your Brand Name'
    const card = cn('flex flex-col gap-density-md rounded-lg bg-surface-primary-elevation-2 px-xl py-density-xl', shadow)
    return (
        <div data-brand="custom" data-theme={theme} data-density={state.styles.density} className="flex min-w-0 flex-1 flex-col gap-density-xl rounded-lg bg-surface-primary-elevation-1 px-xl py-density-xl text-text-primary">
            <style>{css}</style>
            <div className="flex flex-col gap-density-md">
                {state.logo ? <img src={state.logo} alt={`${name} logo`} className="h-[40px] w-auto max-w-[240px] self-start" /> : <DrydockLogo variant="mark" className="h-[40px] w-auto text-primary-action" />}
                <h2 className="display-2xl-bold">{name}</h2>
                <p className="header-xl text-text-secondary">Checkout your new design system at a glance</p>
                <p className="body-lg text-text-tertiary">This is just an example of what your fonts, styles, and brand will feel like with your new design system.</p>
            </div>

            <div className="grid grid-cols-1 gap-xl md:grid-cols-2">
                <div className={cn(card, 'items-center')}>
                    <h3 className="header-lg-semibold text-center">This is a Card with Your Styles!</h3>
                    <div className="relative size-[200px]">
                        <div aria-hidden className="size-full rounded-pill" style={{background: 'conic-gradient(var(--dd-primary-action) 0 62%, var(--dd-secondary-action) 62% 84%, var(--dd-tertiary-action) 84% 100%)', WebkitMask: 'radial-gradient(circle, transparent 60%, black 61%)', mask: 'radial-gradient(circle, transparent 60%, black 61%)'}} />
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="display-sm-bold text-primary-action">$15,212</span>
                            <span className="header-sm-bold text-text-secondary">Total</span>
                        </div>
                    </div>
                    <ul className="flex w-full flex-col gap-density-2xs body-lg-medium">
                        {([['Primary Color', '$11,107', 'bg-primary-action text-primary-action'], ['Secondary Color', '$2,927', 'bg-secondary-action text-secondary-action'], ['Tertiary Color', '$1,149', 'bg-tertiary-action text-tertiary-action']] as const).map(([label, value, cls]) => (
                            <li key={label} className={cn('flex items-center gap-xs', cls.split(' ')[1])}>
                                <span aria-hidden className={cn('size-[10px] shrink-0 rounded-pill', cls.split(' ')[0])} />
                                <span className="flex-1">{label}</span>
                                <span>{value}</span>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className={card}>
                    <h3 className="header-lg-semibold text-center">This is a Another!</h3>
                    <p className="body-md text-text-secondary">This is some random text to fill space. Check out your color palette below. Do the colors feel good together? Do they have harmony?</p>
                    {(['primary', 'secondary', 'tertiary'] as const).map((role) => (
                        <div key={role} className="flex flex-col gap-density-3xs">
                            <p className="body-md text-text-secondary">
                                {humanize(role)} Palette: <span className={cn('body-md-semibold', role === 'primary' ? 'text-primary-action' : role === 'secondary' ? 'text-secondary-action' : 'text-tertiary-action')}>{humanize(state.colors[role])}</span>
                            </p>
                            <div className="flex h-[36px] w-full overflow-hidden rounded-sm border border-stroke-subtle">
                                {paletteSteps(state.colors[role]).map(([step, hex]) => <span key={step} title={step} className="min-w-0 flex-1" style={{background: hex}} />)}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className={card}>
                <p className="body-lg text-text-secondary">Now checkout your surface colors. Do these feel right? If they don't feel perfect, don't worry, when you export the tokens, you can edit the entirety of the color mapping however you like.</p>
                <div className="flex flex-col gap-sm">
                    <div className="flex h-[60px] items-center justify-center rounded-md border border-stroke-subtle bg-surface-primary-elevation-3 body-lg-semibold">Primary Surface</div>
                    <div className="flex h-[60px] items-center justify-center rounded-md border border-stroke-subtle bg-surface-secondary-elevation-3 body-lg-semibold">Secondary Surface</div>
                    <div className="flex h-[60px] items-center justify-center rounded-md border border-stroke-subtle bg-surface-tertiary-elevation-3 body-lg-semibold">Tertiary Surface</div>
                    <div className="grid grid-cols-2 gap-sm md:grid-cols-4">
                        <div className="flex h-[60px] items-center justify-center rounded-md bg-splash-1 body-lg-semibold text-text-on-splash-1">Splash 1</div>
                        <div className="flex h-[60px] items-center justify-center rounded-md bg-splash-2 body-lg-semibold text-text-on-splash-2">Splash 2</div>
                        <div className="flex h-[60px] items-center justify-center rounded-md bg-splash-3 body-lg-semibold text-text-on-splash-3">Splash 3</div>
                        <div className="flex h-[60px] items-center justify-center rounded-md bg-splash-4 body-lg-semibold text-text-on-splash-4">Splash 4</div>
                    </div>
                </div>
            </div>

            <div className={card}>
                <h3 className="header-md-semibold">Want to see more to make sure everything looks right?</h3>
                <p className="body-lg text-text-secondary">You can click the “Add Brand to Site” button at the top of this page and it will actually temporarily add your brand as another theme to the site. Then, you can check out all of the different components across the site and really test how your design system could look in action.</p>
                <p className="body-lg text-text-secondary">Before you're done, don't forget to export your tokens so that you can use them in code and in Figma!</p>
                <p className="accent-md text-text-secondary">{name}</p>
            </div>
        </div>
    )
}
