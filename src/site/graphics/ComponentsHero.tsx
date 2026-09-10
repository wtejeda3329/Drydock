import {useEffect, useRef, useState, type ReactNode} from 'react'
import {cn} from '../../lib/cn'
import {OffsetDrydock} from './OffsetDrydock'
import {OffsetDrydockVertical} from './OffsetDrydockVertical'
import {Texture} from './Texture'

/**
 * The Components-page hero template — the base every Components hero card shares in Figma ("Frame 56526", 620×500,
 * e.g. 3330:9983 on the Buttons page):
 *
 *   card         surface-primary-elevation-2, corner lg, clipped
 *   drydock      "Layer_1" (3334:5429), the isometric DRYDOCK illustration, 1682×989 at (-531, -302) — it sits
 *                mostly outside the card so a diagonal slice of it shows; secondary-action, 50% (Tej: "drydock static
 *                background - primary color used and opacity adjusted for subtlety")
 *   texture      "D&S 2", 992×635 at (-186, -24), color-dodge 20%
 *   page layer   each page's own "Layer_1" (~520×340, roughly centred) — passed as `children`
 *
 * One card (Snackbars) swaps the drydock for its upright variant (3416:4649, 699×1205 at (-39, -410), 60%):
 * `backdrop="vertical"`.
 *
 * Layout: the background is laid out in the card's 620×500 units and scaled to COVER the real card (`--bg` px per
 * unit, centred), so the slice of drydock and grain matches Figma at any card size. The page layer gets its own
 * 620×500 box scaled to FIT (`--s`), so a page's graphic is never cropped; position its parts in card units with
 * `cu()`. A page that draws the whole card itself (the Navigation game) takes `layer="cover"`: its children then fill
 * the real card edge to edge instead of the fit box. The template itself is static — motion belongs to each page's layer.
 */
export const CARD_W = 620
export const CARD_H = 500
/** A length in card units, for the page layer (uses the fit scale). `--sn` / `--bgn` are the fit / cover scales as
 * plain numbers, for scaling real components or a whole scene into card units. */
export const cu = (n: number | string) => `calc((${n}) * var(--s))`
const bg = (n: number) => `calc(${n} * var(--bg))`

export function ComponentsHero({children, className, drydockClassName, backdrop = 'diagonal', decorative = true, layer = 'fit'}: {children?: ReactNode; className?: string; /** Extra classes on the drydock layer, for pages that animate it. */ drydockClassName?: string; /** Which drydock illustration sits behind the page layer ('none': the page draws its own, e.g. the Navigation game's ocean). */ backdrop?: 'diagonal' | 'vertical' | 'none'; /** Pass false when the page layer is a real UI (the Navigation game) so it isn't hidden from assistive tech. */ decorative?: boolean; /** 'fit': children sit in the 620×500 fit box; 'cover': children fill the real card edge to edge. */ layer?: 'fit' | 'cover'}) {
    const root = useRef<HTMLDivElement>(null)
    const [scales, setScales] = useState({bg: 1, s: 1})
    useEffect(() => {
        const el = root.current
        if (!el) return
        const fit = () => {
            const w = el.clientWidth / CARD_W, h = el.clientHeight / CARD_H
            setScales({bg: Math.max(w, h), s: Math.min(w, h)})
        }
        fit()
        const ro = new ResizeObserver(fit)
        ro.observe(el)
        return () => ro.disconnect()
    }, [])
    return (
        <div
            ref={root}
            aria-hidden={decorative || undefined}
            className={cn('group/components relative flex min-h-[420px] w-full items-center justify-center overflow-hidden rounded-lg bg-surface-primary-elevation-2', className)}
            style={{['--bg' as string]: `${scales.bg}px`, ['--bgn' as string]: scales.bg, ['--s' as string]: `${scales.s}px`, ['--sn' as string]: scales.s}}
        >
            {/* background: the card's 620×500 comp, scaled to cover */}
            {backdrop !== 'none' && (
                <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" style={{width: bg(CARD_W), height: bg(CARD_H)}}>
                    {backdrop === 'vertical'
                        ? <OffsetDrydockVertical className={cn('absolute opacity-60', drydockClassName)} style={{left: bg(-39), top: bg(-410), width: bg(699), height: bg(1205)}} />
                        : <OffsetDrydock className={cn('absolute text-secondary-action opacity-50', drydockClassName)} style={{left: bg(-531), top: bg(-302), width: bg(1682), height: bg(989)}} />}
                    <div className="absolute" style={{left: bg(-186), top: bg(-24), width: bg(992), height: bg(635.5)}}>
                        <Texture kind="dust2" opacity={0.2} />
                    </div>
                </div>
            )}
            {/* the page layer: the same 620×500 comp, scaled to fit — or the whole card */}
            {children && (layer === 'cover'
                ? <div className="absolute inset-0">{children}</div>
                : <div className="relative" style={{width: cu(CARD_W), height: cu(CARD_H)}}>{children}</div>)}
        </div>
    )
}
