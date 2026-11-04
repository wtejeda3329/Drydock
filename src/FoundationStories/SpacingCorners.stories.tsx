import {useLayoutEffect, useRef, useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import desktop from '../../tokens/breakpoints/desktop.json';
import normal from '../../tokens/density/normal.json';

const spacingKeys = Object.keys((desktop as {spacing: Record<string, unknown>}).spacing);
const cornerKeys = Object.keys((desktop as {corners: Record<string, unknown>}).corners);
const densityKeys = Object.keys((normal as {spacing: Record<string, unknown>}).spacing);

/** Reads a --dd-* custom property as resolved for the current brand / theme / density. */
function useTokenValue(cssVar: string) {
    const ref = useRef<HTMLSpanElement>(null);
    const [value, setValue] = useState('');
    useLayoutEffect(() => {
        if (!ref.current) return;
        const read = () => setValue(getComputedStyle(ref.current!).getPropertyValue(cssVar).trim());
        read();
        const obs = new MutationObserver(read);
        obs.observe(document.body, {attributes: true, subtree: true, attributeFilter: ['data-brand', 'data-theme', 'data-density']});
        return () => obs.disconnect();
    }, [cssVar]);
    return {ref, value};
}

function Bar({cssVar, label}: {cssVar: string; label: string}) {
    const {ref, value} = useTokenValue(cssVar);
    return (
        <div style={{display: 'grid', gridTemplateColumns: '120px 1fr 64px', alignItems: 'center', gap: 12, marginBottom: 6}}>
            <code className="body-sm" style={{color: 'var(--dd-text-secondary)'}}>{label}</code>
            <div style={{height: 12, width: `var(${cssVar})`, background: 'var(--dd-primary-action)', borderRadius: 2, minWidth: 1}} />
            <span ref={ref} className="body-sm" style={{color: 'var(--dd-text-tertiary)'}}>{value}</span>
        </div>
    );
}

function Corner({cssVar, label}: {cssVar: string; label: string}) {
    const {ref, value} = useTokenValue(cssVar);
    return (
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
            <div style={{width: 72, height: 72, borderRadius: `var(${cssVar})`, background: 'var(--dd-surface-primary-elevation-3)', border: '1px solid var(--dd-stroke-primary)'}} />
            <code className="body-sm">{label}</code>
            <span ref={ref} className="body-sm" style={{color: 'var(--dd-text-tertiary)'}}>{value}</span>
        </div>
    );
}

function SpacingPage() {
    return (
        <div>
            <h1 className="display-7xl-bold" style={{marginBottom: 8}}>Spacing &amp; Corners</h1>
            <p className="body-sm" style={{color: 'var(--dd-text-secondary)', marginBottom: 40, maxWidth: 720}}>
                Values below are read live from the active brand, so switch brands in the toolbar to see the
                brand-owned corner scale change. Spacing is the x-axis scale; density is the y-axis scale.
            </p>

            <h2 className="header-xl-semibold" style={{marginBottom: 12, color: 'var(--dd-text-secondary)'}}>Spacing — <code>--dd-space-*</code></h2>
            <p className="body-sm" style={{color: 'var(--dd-text-tertiary)', marginBottom: 12}}>Horizontal padding, gaps and fixed layout spacing. Tailwind: <code>px-md</code>, <code>gap-xl</code>.</p>
            {spacingKeys.map((k) => <Bar key={k} cssVar={`--dd-space-${k}`} label={k} />)}

            <h2 className="header-xl-semibold" style={{margin: '40px 0 12px', color: 'var(--dd-text-secondary)'}}>Density — <code>--dd-density-*</code></h2>
            <p className="body-sm" style={{color: 'var(--dd-text-tertiary)', marginBottom: 12}}>
                Vertical padding and gaps. Each density token references a brand spacing token, so <code>data-density</code> re-maps the whole scale. Tailwind: <code>py-density-sm</code>, <code>gap-density-md</code>.
            </p>
            <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24}}>
                {(['tight', 'normal', 'loose'] as const).map((d) => (
                    <div key={d} data-density={d}>
                        <h3 className="body-sm-semibold" style={{marginBottom: 8}}>{d}</h3>
                        {densityKeys.map((k) => <Bar key={k} cssVar={`--dd-density-${k}`} label={k} />)}
                    </div>
                ))}
            </div>

            <h2 className="header-xl-semibold" style={{margin: '40px 0 12px', color: 'var(--dd-text-secondary)'}}>Corners — <code>--dd-corner-*</code></h2>
            <p className="body-sm" style={{color: 'var(--dd-text-tertiary)', marginBottom: 12}}>Brand-owned. Tailwind: <code>rounded-md</code>, <code>rounded-pill</code>.</p>
            <div style={{display: 'flex', flexWrap: 'wrap', gap: 24, marginBottom: 32}}>
                {cornerKeys.map((k) => <Corner key={k} cssVar={`--dd-corner-${k}`} label={k} />)}
            </div>
            <h3 className="body-sm-semibold" style={{marginBottom: 12}}>Button corners — <code>--dd-corner-button-*</code></h3>
            <div style={{display: 'flex', flexWrap: 'wrap', gap: 24}}>
                {cornerKeys.map((k) => <Corner key={k} cssVar={`--dd-corner-button-${k}`} label={`button-${k}`} />)}
            </div>
        </div>
    );
}

const meta: Meta = {title: 'Anchors/Spacing & Corners', parameters: {layout: 'padded'}};
export default meta;
type Story = StoryObj;
export const Overview: Story = {render: () => <SpacingPage />};
