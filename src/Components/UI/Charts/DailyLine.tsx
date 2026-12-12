import {forwardRef, type KeyboardEvent, useState} from 'react'
import {cn} from '../../../lib/cn'
import {count, dayLabel, niceMax, useWidth} from './chartScale'

/**
 * DailyLine — one count per day as a line with a soft wash under it. Promoted from CombJelly Fleet's Analytics page
 * (Tej, 2026-12-01), where it draws visits by day.
 *
 * Drawn to the dataviz rules: a 2px line with round joins, a 10 % wash of the same colour under it, hairline solid
 * gridlines at 0, half and a round top (`niceMax`), the last day's value printed at the line's end, an 8px end dot with
 * a 2px ring in the surface colour, and text in text tokens, never in the line's colour. A crosshair finds the day
 * nearest the pointer and a readout gives its value; ← → move it from the keyboard (Home / End jump, Escape clears),
 * and a screen reader hears each day as it moves. Every value is also in a visually hidden table.
 *
 * The line is the brand's action colour; `generic` draws it in neutral ink for internal and text-heavy pages.
 * It measures its container and draws in real pixels, so its text never scales with the width.
 */
export type DailyLinePoint = {
    /** 'YYYY-MM-DD'. */
    day: string
    value: number
}

export type DailyLineProps = {
    points: DailyLinePoint[]
    /** What's counted, in sentence case: "Visits by day". The chart's accessible name and the hidden table's caption. */
    label: string
    /** How a value reads on the axis, in the readout and at the line's end. Default: the count in the reader's locale. */
    format?: (n: number) => string
    /** Height in px. Default 180. */
    height?: number
    /** Neutral ink instead of the brand's action colour, for internal tools and text-heavy pages. */
    generic?: boolean
    className?: string
}

const PAD = {right: 16, top: 12, bottom: 26}

export const DailyLine = forwardRef<HTMLDivElement, DailyLineProps>(
    ({points, label, format = count, height = 180, generic = false, className}, ref) => {
        const [boxRef, width] = useWidth<HTMLDivElement>()
        const [index, setIndex] = useState<number | null>(null)
        const ink = generic ? 'var(--dd-text-secondary)' : 'var(--dd-primary-action)'

        const top = niceMax(Math.max(0, ...points.map((p) => p.value)))
        const ticks = [0, top / 2, top]
        // Room on the left for the widest tick label, so "12,000" isn't cut off.
        const left = Math.max(32, Math.max(...ticks.map((t) => format(t).length)) * 7 + 12)
        const plot = height - PAD.top - PAD.bottom
        const step = (width - left - PAD.right) / Math.max(1, points.length)
        const x = (i: number) => left + step * (i + 0.5)
        const y = (v: number) => PAD.top + plot - (v / top) * plot
        const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ')
        const area = points.length ? `${line} L${x(points.length - 1).toFixed(1)},${y(0)} L${x(0).toFixed(1)},${y(0)} Z` : ''
        const total = points.reduce((n, p) => n + p.value, 0)
        const last = points.length - 1
        // The first, middle and last days, each once: with two days the middle one is the first.
        const labelled = points.length <= 1 ? [0] : [...new Set([0, Math.floor(last / 2), last])]
        const at = index !== null && index <= last ? index : null
        const atPoint = at === null ? null : points[at]
        const lastPoint = points[last]

        const onKey = (e: KeyboardEvent) => {
            if (points.length === 0) return
            const next =
                e.key === 'ArrowRight'
                    ? Math.min(last, (at ?? -1) + 1)
                    : e.key === 'ArrowLeft'
                      ? Math.max(0, (at ?? points.length) - 1)
                      : e.key === 'Home'
                        ? 0
                        : e.key === 'End'
                          ? last
                          : e.key === 'Escape'
                            ? null
                            : undefined
            if (next === undefined) return
            e.preventDefault()
            setIndex(next)
        }

        return (
            <div ref={ref} className={cn('relative w-full', className)}>
                <div
                    ref={boxRef}
                    role="group"
                    tabIndex={points.length ? 0 : -1}
                    aria-label={
                        points.length
                            ? `${label}: ${format(total)} over ${points.length} days. Use the left and right arrow keys to read each day.`
                            : `${label}: no data yet.`
                    }
                    onKeyDown={onKey}
                    onBlur={() => setIndex(null)}
                    className="relative w-full rounded-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-ink"
                    style={{height}}
                >
                    {points.length === 0 ? (
                        <p className="grid h-full place-items-center body-sm text-text-tertiary">No data yet.</p>
                    ) : (
                        width > 0 && (
                            <svg
                                width={width}
                                height={height}
                                aria-hidden
                                className="block"
                                onPointerMove={(e) => {
                                    const box = e.currentTarget.getBoundingClientRect()
                                    setIndex(Math.max(0, Math.min(last, Math.floor((e.clientX - box.left - left) / step))))
                                }}
                                onPointerLeave={() => setIndex(null)}
                            >
                                <g className="body-xs" fill="var(--dd-text-tertiary)">
                                    {ticks.map((t) => (
                                        <g key={t}>
                                            <line x1={left} x2={width - PAD.right} y1={y(t)} y2={y(t)} stroke="var(--dd-stroke-neutral-subtle)" strokeWidth={1} />
                                            <text x={left - 8} y={y(t)} textAnchor="end" dominantBaseline="middle">
                                                {format(t)}
                                            </text>
                                        </g>
                                    ))}
                                    {labelled.map((i) => (
                                        <text
                                            key={i}
                                            x={x(i)}
                                            y={height - 6}
                                            textAnchor={points.length > 1 && i === 0 ? 'start' : points.length > 1 && i === last ? 'end' : 'middle'}
                                        >
                                            {dayLabel(points[i]?.day ?? '')}
                                        </text>
                                    ))}
                                </g>
                                <path d={area} fill={ink} fillOpacity={0.1} />
                                <path d={line} fill="none" stroke={ink} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
                                {at === null && lastPoint !== undefined && (
                                    <>
                                        <circle cx={x(last)} cy={y(lastPoint.value)} r={4} fill={ink} stroke="var(--dd-surface-elevation-1)" strokeWidth={2} />
                                        <text
                                            x={x(last) - 8}
                                            // Above the dot, unless that runs into the top: then below it.
                                            y={y(lastPoint.value) - 10 < PAD.top + 8 ? y(lastPoint.value) + 18 : y(lastPoint.value) - 10}
                                            textAnchor="end"
                                            className="body-xs-semibold"
                                            fill="var(--dd-text-primary)"
                                        >
                                            {format(lastPoint.value)}
                                        </text>
                                    </>
                                )}
                                {at !== null && atPoint && (
                                    <>
                                        <line x1={x(at)} x2={x(at)} y1={PAD.top} y2={PAD.top + plot} stroke="var(--dd-stroke-neutral-primary)" strokeWidth={1} />
                                        <circle cx={x(at)} cy={y(atPoint.value)} r={4} fill={ink} stroke="var(--dd-surface-elevation-1)" strokeWidth={2} />
                                    </>
                                )}
                            </svg>
                        )
                    )}
                    {atPoint && at !== null && (
                        <div
                            aria-hidden
                            className="pointer-events-none absolute top-0 -translate-x-1/2 rounded-sm border border-stroke-neutral-primary bg-surface-elevation-1 px-sm py-density-2xs body-xs whitespace-nowrap text-text-secondary"
                            // Follows the crosshair, kept inside the chart.
                            style={{left: Math.min(Math.max(x(at), 70), width - 70)}}
                        >
                            <span className="body-sm-semibold text-text-primary">{format(atPoint.value)}</span> {dayLabel(atPoint.day)}
                        </div>
                    )}
                </div>
                {/* What the keyboard lands on, read out as it moves. */}
                <span aria-live="polite" className="sr-only">
                    {atPoint ? `${format(atPoint.value)} on ${dayLabel(atPoint.day)}` : ''}
                </span>
                <table className="sr-only">
                    <caption>{label}</caption>
                    <thead>
                        <tr>
                            <th scope="col">Day</th>
                            <th scope="col">Value</th>
                        </tr>
                    </thead>
                    <tbody>
                        {points.map((p) => (
                            <tr key={p.day}>
                                <td>{dayLabel(p.day)}</td>
                                <td>{format(p.value)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        )
    },
)
DailyLine.displayName = 'DailyLine'
