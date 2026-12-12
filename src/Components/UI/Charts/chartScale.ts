// Helpers the charts share: measuring the box they draw in, a round top for the y axis, and how a day and a count
// read. Not exported from the package — StatTile and DailyLine are the API.

import {useEffect, useRef, useState} from 'react'

/** The container's width, so a chart draws in real pixels and its text never scales with it. */
export function useWidth<T extends HTMLElement>() {
    const ref = useRef<T>(null)
    const [width, setWidth] = useState(0)
    useEffect(() => {
        const el = ref.current
        if (!el) return
        const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry?.contentRect.width ?? 0)))
        observer.observe(el)
        return () => observer.disconnect()
    }, [])
    return [ref, width] as const
}

/**
 * A round top for the y axis, ticked at 0, half and the top. Small counts get a top of 4. The middle tick is half the
 * top, and "32.5 visits" reads wrong, so when half of it isn't whole the top goes up a step instead, and on to the
 * next even number when that top is odd: under 10 a step is 1, and a top of 5, 7 or 9 put 2.5, 3.5 or 4.5 visits on
 * the middle tick.
 */
export function niceMax(max: number): number {
    if (max <= 4) return 4
    const step = 10 ** Math.floor(Math.log10(max))
    const half = Math.ceil(max / (step / 2)) * (step / 2)
    if (Number.isInteger(half / 2)) return half
    const top = Math.ceil(max / step) * step
    return top % 2 ? top + step : top
}

const SHORT_DAY = new Intl.DateTimeFormat(undefined, {month: 'short', day: 'numeric', timeZone: 'UTC'})

/** "Dec 1", in the reader's locale, for a 'YYYY-MM-DD' day (read as a calendar date, never shifted by time zone). */
export const dayLabel = (day: string) => SHORT_DAY.format(new Date(`${day}T00:00:00Z`))

/** 12,840 in the reader's locale. */
export const count = (n: number) => n.toLocaleString()
