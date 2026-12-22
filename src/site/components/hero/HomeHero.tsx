import {lazy, Suspense, useEffect, useRef, useState, type CSSProperties, type ReactNode} from 'react'
import {NavLink} from 'react-router-dom'
import {WrenchIcon} from '@phosphor-icons/react'
import {DrydockLogo} from '../../../Components/Brand/DrydockLogo'
import {Button} from '../../../Components/UI/Button/Button'
import {cn} from '../../../lib/cn'
import {useReducedMotion} from '../../graphics/useReducedMotion'
import {cascadeEnd, useBrandAfter, usePageLook} from './heroMotion'

/**
 * The home page's hero (2026-12-21, Tej's pick "Into the Dry Dock", set as the "Exploded View"): the words beside a
 * technical drawing of Drydock's four layers, colours, type, components and an app, each named by a numbered callout.
 * "Stand Out" is the hero's one script (Tej: "We use the script twice, and it really throws off the header"), so the
 * name above the line is the Drydock mark and "Drydock Design System" in a label, not words in a second script. It
 * wears the header's brand, theme and density; a new pick climbs the layers and "Stand Out" takes it last.
 *
 * The words paint with the page; the picture is its own chunk, fetched once they have painted, in a box already its
 * size, so the words never wait for it and nothing moves when it lands.
 */
const DryDockScene = lazy(() => import('./DryDockScene'))

const BODY = 'A design system optimized to manage completely different brands from one set of design tokens.'

/** One step of the words' rise, in order (hero.css), with the element's own classes. */
const rise = (i: number, className?: string) => ({className: cn('dd-hero-rise', className), style: {'--rise': i} as CSSProperties})

/**
 * "Stand Out", the hero's one script, in the brand it has reached: it takes a new brand from the header after the
 * stack has (`delay`), the old face rising out as the new one rises in. Its room is held by an unseen copy in the
 * page's own brand, which changes with the header's pick, so the later swap moves nothing around it (a shift that
 * long after the click would count against the page's layout stability).
 */
function StandOut({className, delay}: {className: string; delay: number}) {
    const reduced = useReducedMotion()
    const {theme, density} = usePageLook()
    const brand = useBrandAfter(delay, reduced)
    const last = useRef(brand)
    const [swap, setSwap] = useState<{from: string; n: number} | null>(null)
    useEffect(() => {
        if (last.current === brand) return
        const from = last.current
        last.current = brand
        setSwap((s) => ({from, n: (s?.n ?? 0) + 1}))
        const id = window.setTimeout(() => setSwap(null), 480)
        return () => window.clearTimeout(id)
    }, [brand])
    const word = 'absolute bottom-0 left-0 whitespace-nowrap'
    return (
        <span className="relative block w-fit">
            <span aria-hidden className={cn(className, 'invisible whitespace-nowrap')}>Stand Out</span>
            {swap && !reduced && (
                <span key={`out-${swap.n}`} aria-hidden data-brand={swap.from} data-theme={theme} data-density={density} className={cn(className, word, 'dd-hero-word-out')}>Stand Out</span>
            )}
            <span key={`in-${swap?.n ?? 0}`} data-brand={brand} data-theme={theme} data-density={density} className={cn(className, word, swap && 'dd-hero-word-in')}>Stand Out</span>
        </span>
    )
}

function BuildButton({i}: {i: number}) {
    return (
        <div {...rise(i)}>
            <Button size="md" pill leadingIcon={WrenchIcon} render={<NavLink to="/playground"/>}>Build Your Own Brand</Button>
        </div>
    )
}

/**
 * The picture's place: the same size before it arrives as after, and fetched only once the words have painted. Asked
 * for during the first render, its chunk and the components it draws came in ahead of the first paint and held it back
 * (170 ms on a slow phone).
 */
function Scene({className, capVh, fallback}: {className?: string; capVh?: number; fallback: ReactNode}) {
    const [painted, setPainted] = useState(false)
    useEffect(() => {
        let timer = 0
        const frame = requestAnimationFrame(() => { timer = window.setTimeout(() => setPainted(true)) })
        return () => { cancelAnimationFrame(frame); window.clearTimeout(timer) }
    }, [])
    if (!painted) return fallback
    return <Suspense fallback={fallback}><DryDockScene className={className} capVh={capVh}/></Suspense>
}

/** The words, and the drawing beside them from `xl` (under them below it). */
export function HomeHero() {
    return (
        <header className="relative overflow-hidden rounded-xl bg-surface-primary-elevation-2 px-xl py-density-13xl md:px-10xl xl:py-density-13xl">
            <div className="mx-auto grid w-full max-w-[1520px] items-center gap-density-9xl xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] xl:gap-xl">
                <div className="flex flex-col items-start gap-density-7xl">
                    <h1 className="flex flex-col items-start gap-density-lg">
                        <span {...rise(0, 'label-lg flex items-center gap-xs text-primary-ink')}>
                            <DrydockLogo variant="mark" title="" className="h-[24px] w-auto text-primary-action"/>
                            Drydock Design System
                        </span>
                        <span {...rise(1, 'header-6xl flex flex-col items-start text-text-secondary')}>
                            <span>Build Apps that</span>
                            <StandOut delay={cascadeEnd(4)} className="accent-8xl text-primary-contrast"/>
                        </span>
                    </h1>
                    <p {...rise(2, 'body-2xl max-w-[480px] text-text-secondary')}>{BODY}</p>
                    <BuildButton i={3}/>
                </div>
                <Scene className="mx-auto max-w-[780px]" capVh={66} fallback={<div className="@container mx-auto w-full max-w-[780px]"><div className="mx-auto aspect-[540/740] w-full max-w-[540px] xl:max-h-[66vh] @[540px]:aspect-[780/740] @[540px]:max-w-full"/></div>}/>
            </div>
        </header>
    )
}
