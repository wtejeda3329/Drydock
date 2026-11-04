import {useLayoutEffect, useRef, useState} from "react";
import type {Meta, StoryObj} from "@storybook/react-vite";
import typeLadder from "../lib/typeLadder.json";

// The type ladder (Tej, 2026-11-03), drawn from the same data the build uses (src/lib/typeLadder.json): one size
// name, one size, in every family. Display and accent are the step × the brand's factor, so switch brands in the
// toolbar to watch them change while everything else holds still.

type FamilyName = keyof typeof typeLadder.families;
const STEPS = typeLadder.ladder.map(([step]) => step);
const FAMILIES = Object.entries(typeLadder.families).map(([name, f]) => ({
    name: name as FamilyName,
    steps: STEPS.slice(STEPS.indexOf(f.from), STEPS.indexOf(f.to) + 1),
    weights: f.weights.map(([suffix]) => suffix),
    factor: "factor" in f && f.factor,
}));
const title = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const className = (family: string, step: string, suffix = "") => (suffix ? `${family}-${step}-${suffix}` : `${family}-${step}`);

/** A sample with its rendered size, read off the element (so a brand's factor shows). */
function Sample({cls, text = "Ag"}: {cls: string; text?: string}) {
    const ref = useRef<HTMLSpanElement>(null);
    const [px, setPx] = useState("");
    useLayoutEffect(() => {
        const el = ref.current;
        if (!el) return;
        const read = () => setPx(getComputedStyle(el).fontSize);
        read();
        const observer = new MutationObserver(read);
        observer.observe(document.documentElement, {attributes: true, subtree: true, attributeFilter: ["data-brand", "data-theme"]});
        return () => observer.disconnect();
    }, [cls]);
    return (
        <span className="flex items-baseline gap-sm">
            <span ref={ref} className={`${cls} text-text-primary`}>{text}</span>
            <span className="body-xs tabular-nums text-text-tertiary">
                {cls} · {px ? `${Math.round(parseFloat(px) * 10) / 10}px` : "…"}
            </span>
        </span>
    );
}

/** Every step, and the families that have it: the same name is the same size across a row. */
function Ladder() {
    return (
        <section className="flex flex-col gap-density-lg">
            <div className="flex flex-col gap-density-2xs">
                <h2 className="header-3xl-bold text-text-primary">The Ladder</h2>
                <p className="body-sm max-w-[720px] text-text-secondary">
                    One size name is one size in every family: <code>md</code> is 16px in body, header, label and accent alike. Display and accent
                    are the step × the brand’s factor, so their faces fill the same space in every brand.
                </p>
            </div>
            <div className="flex flex-col gap-density-md">
                {STEPS.map((step) => (
                    <div key={step} className="grid grid-cols-[4rem_1fr] items-baseline gap-md border-t border-stroke-neutral-subtle pt-density-sm">
                        <span className="header-md-semibold text-text-secondary">{step}</span>
                        <div className="flex flex-wrap items-baseline gap-x-xl gap-y-density-xs">
                            {FAMILIES.filter((f) => f.steps.includes(step)).map((f) => (
                                <Sample key={f.name} cls={className(f.name, step)} text={title(f.name)} />
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}

function Family({name}: {name: FamilyName}) {
    const f = FAMILIES.find((family) => family.name === name)!;
    return (
        <section className="flex flex-col gap-density-lg">
            <div className="flex flex-col gap-density-2xs">
                <h2 className="header-3xl-bold text-text-primary">{title(name)}</h2>
                <p className="body-sm text-text-secondary">
                    {f.steps[0]} to {f.steps[f.steps.length - 1]}
                    {f.factor ? `, × the brand’s ${name} factor` : ""}. {f.weights.length > 1 ? "Weights: regular, " + f.weights.slice(1).join(", ") + "." : ""}
                </p>
            </div>
            {[...f.steps].reverse().map((step) => (
                <div key={step} className="flex flex-col gap-density-2xs">
                    {f.weights.map((suffix) => (
                        <Sample key={suffix} cls={className(name, step, suffix)} />
                    ))}
                </div>
            ))}
        </section>
    );
}

const meta: Meta = {
    title: "Anchors/Typography",
    parameters: {layout: "padded"},
};
export default meta;

type Story = StoryObj;

export const AllStyles: Story = {
    render: () => (
        <div className="flex flex-col gap-density-5xl">
            <Ladder />
            {FAMILIES.map((f) => (
                <Family key={f.name} name={f.name} />
            ))}
        </div>
    ),
};
export const TheLadder: Story = {render: () => <Ladder />};
export const Display: Story = {render: () => <Family name="display" />};
export const Header: Story = {render: () => <Family name="header" />};
export const Body: Story = {render: () => <Family name="body" />};
export const Accent: Story = {render: () => <Family name="accent" />};
export const Label: Story = {render: () => <Family name="label" />};
