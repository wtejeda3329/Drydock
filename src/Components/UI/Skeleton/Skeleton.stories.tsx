import type {Meta, StoryObj} from '@storybook/react-vite';
import {Fragment, useEffect, useRef, useState} from 'react';
import {Button} from '../Button/Button';
import {Card} from '../Card/Card';
import {Skeleton, SkeletonGroup, SkeletonText, useLoadingDelay} from './Skeleton';

const meta: Meta<typeof Skeleton> = {
    title: "Components/Universal/Loading/Skeleton",
    component: Skeleton,
    args: {shape: "block", generic: false, className: "h-24 w-64"},
    argTypes: {
        shape: {control: "inline-radio", options: ["block", "circle", "pill"]},
        generic: {control: "boolean"},
        className: {control: "text"},
    },
};

export default meta;

type Story = StoryObj<typeof Skeleton>;

/** One shape, sized by its classes. It pulses softly; with reduced motion it holds still. */
export const Playground: Story = {};

export const Shapes: Story = {
    render: (args) => (
        <div style={{display: "flex", alignItems: "center", gap: 24}}>
            <Skeleton {...args} shape="block" className="h-16 w-28" />
            <Skeleton {...args} shape="circle" className="size-12" />
            <Skeleton {...args} shape="pill" className="h-10 w-28" />
            <Skeleton {...args} shape="block" className="h-4 w-48" />
        </div>
    ),
};

/** Lines at a type size, the last one short. */
export const Text: Story = {
    render: (args) => (
        <div style={{display: "grid", gridTemplateColumns: "repeat(4, 220px)", gap: 32}}>
            {(["xs", "sm", "md", "lg"] as const).map((size) => (
                <div key={size} style={{display: "flex", flexDirection: "column", gap: 8}}>
                    <span className="body-xs text-text-tertiary">{size}</span>
                    <SkeletonText size={size} lines={4} generic={args.generic ?? false} />
                </div>
            ))}
        </div>
    ),
};

/** The shape of what's coming: a list of rows, a card, a stat tile. One status for each, its shapes hidden. */
export const InContext: Story = {
    render: (args) => (
        <div style={{display: "flex", gap: 32, alignItems: "flex-start"}}>
            <SkeletonGroup label="Loading messages" className="flex w-80 flex-col">
                {Array.from({length: 4}, (_, i) => (
                    <div key={i} className="flex gap-xs border-b border-stroke-subtle px-sm py-density-xs">
                        <Skeleton generic={args.generic ?? false} shape="circle" className="size-8" />
                        <div className="flex min-w-0 flex-1 flex-col gap-density-2xs">
                            <div className="flex justify-between gap-xs">
                                <Skeleton generic={args.generic ?? false} className="h-3.5 w-32" />
                                <Skeleton generic={args.generic ?? false} className="h-3 w-10" />
                            </div>
                            <Skeleton generic={args.generic ?? false} className="h-3.5 w-48" />
                            <Skeleton generic={args.generic ?? false} className="h-3 w-full" />
                        </div>
                    </div>
                ))}
            </SkeletonGroup>
            <SkeletonGroup label="Loading the report" className="w-72">
                <Card tint={args.generic ? "neutral" : undefined} elevated={!args.generic}>
                    <Skeleton generic={args.generic ?? false} className="h-32 w-full" />
                    <Skeleton generic={args.generic ?? false} className="h-5 w-40" />
                    <SkeletonText generic={args.generic ?? false} size="sm" lines={3} />
                </Card>
            </SkeletonGroup>
            <SkeletonGroup label="Loading visits" className="flex w-48 flex-col gap-density-xs">
                <Skeleton generic={args.generic ?? false} className="h-3 w-20" />
                <Skeleton generic={args.generic ?? false} className="h-9 w-28" />
                <Skeleton generic={args.generic ?? false} className="h-3 w-24" />
            </SkeletonGroup>
        </div>
    ),
};

/** Neutral: for internal tools and text-heavy pages. */
export const Generic: Story = {
    ...InContext,
    args: {generic: true},
};

function Delayed({wait}: {wait: number}) {
    const [loading, setLoading] = useState(false)
    const shown = useLoadingDelay(loading)
    // One load at a time: a second click starts it over.
    const timer = useRef<number | undefined>(undefined)
    useEffect(() => () => window.clearTimeout(timer.current), [])
    return (
        <div style={{display: "flex", flexDirection: "column", gap: 12, width: 320}}>
            <Button size="sm" pill onClick={() => {
                window.clearTimeout(timer.current)
                setLoading(true)
                timer.current = window.setTimeout(() => setLoading(false), wait)
            }}>
                Load ({wait} ms)
            </Button>
            {shown ? (
                <SkeletonGroup label="Loading">
                    <SkeletonText lines={3} />
                </SkeletonGroup>
            ) : (
                <p className="body-md text-text-secondary">{loading ? "(still loading, nothing shown yet)" : "Loaded."}</p>
            )}
        </div>
    )
}

/** `useLoadingDelay`: a 150 ms load shows nothing; a 2 s load shows the skeleton after 300 ms, and the content the moment it lands. */
export const Timing: Story = {
    render: () => (
        <div style={{display: "flex", gap: 48}}>
            <Delayed wait={150} />
            <Delayed wait={2000} />
        </div>
    ),
};

/** Every shape and text size, tinted and generic, side by side (the reference until Skeleton has a Figma set). */
export const Matrix: Story = {
    render: () => (
        <div style={{display: "grid", gridTemplateColumns: "auto repeat(2, 280px)", gap: 24, alignItems: "center"}}>
            <span />
            <span className="body-xs text-text-tertiary">Tinted</span>
            <span className="body-xs text-text-tertiary">Generic</span>
            {(["block", "circle", "pill"] as const).map((shape) => (
                <Fragment key={shape}>
                    <span className="body-xs text-text-tertiary">{shape}</span>
                    {[false, true].map((generic) => (
                        <Skeleton key={String(generic)} shape={shape} generic={generic} className={shape === "circle" ? "size-10" : shape === "pill" ? "h-10 w-28" : "h-10 w-40"} />
                    ))}
                </Fragment>
            ))}
            {(["xs", "sm", "md", "lg"] as const).map((size) => (
                <Fragment key={size}>
                    <span className="body-xs text-text-tertiary">text {size}</span>
                    {[false, true].map((generic) => (
                        <SkeletonText key={String(generic)} size={size} lines={2} generic={generic} />
                    ))}
                </Fragment>
            ))}
        </div>
    ),
};
