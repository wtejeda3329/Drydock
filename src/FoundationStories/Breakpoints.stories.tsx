import type {Meta, StoryObj} from '@storybook/react-vite';
import desktop from '../../tokens/breakpoints/desktop.json';
import mobile from '../../tokens/breakpoints/mobile.json';

type Scale = Record<string, {value: number}>;
type Breakpoint = {name: string; corners: Scale; spacing: Scale; 'font-size': Scale; 'line-height': Scale};
const d = desktop as unknown as Breakpoint;
const m = mobile as unknown as Breakpoint;

const groups: {key: keyof Omit<Breakpoint, 'name'>; label: string; unit: string; cssVar: (k: string) => string}[] = [
    {key: 'spacing', label: 'Spacing', unit: 'px', cssVar: (k) => `--dd-space-${k}`},
    {key: 'corners', label: 'Corners', unit: 'px', cssVar: (k) => `--dd-corner-${k}`},
    {key: 'font-size', label: 'Font size', unit: 'px', cssVar: (k) => `--dd-text-${k}`},
    {key: 'line-height', label: 'Line height', unit: '%', cssVar: (k) => `--dd-lh-${k}`},
];

function BreakpointsPage() {
    return (
        <div>
            <h1 className="display-7xl-bold" style={{marginBottom: 8}}>Breakpoints</h1>
            <p className="body-sm" style={{color: 'var(--dd-text-secondary)', marginBottom: 8, maxWidth: 720}}>
                Two modes: <strong>Desktop</strong> is the default; <strong>Mobile</strong> applies below
                768px (<code>width &lt; 48rem</code>, Tailwind's <code>md</code>, where the components switch too). Brand size tokens alias these, so a brand's own steps follow the
                breakpoint automatically. The text styles read the type ladder, which takes its pixels from these font sizes.
            </p>
            <p className="body-sm" style={{color: 'var(--dd-text-tertiary)', marginBottom: 48}}>
                Rows that change between modes are highlighted.
            </p>
            {groups.map((g) => (
                <section key={g.key} style={{marginBottom: 40}}>
                    <h2 className="header-xl-semibold" style={{marginBottom: 12, color: 'var(--dd-text-secondary)'}}>{g.label}</h2>
                    <table style={{borderCollapse: 'collapse', minWidth: 520}}>
                        <thead>
                            <tr className="body-sm-semibold" style={{color: 'var(--dd-text-tertiary)', textAlign: 'left'}}>
                                <th style={{padding: '6px 16px 6px 0'}}>Token</th>
                                <th style={{padding: '6px 16px'}}>Desktop</th>
                                <th style={{padding: '6px 16px'}}>Mobile</th>
                            </tr>
                        </thead>
                        <tbody className="body-sm">
                            {Object.keys(d[g.key]).map((k) => {
                                const dv = d[g.key][k]?.value;
                                const mv = m[g.key][k]?.value ?? dv;
                                const changed = dv !== mv;
                                return (
                                    <tr key={k} style={{borderTop: '1px solid var(--dd-stroke-subtle)', background: changed ? 'var(--dd-surface-transparent-primary-action-10)' : undefined}}>
                                        <td style={{padding: '6px 16px 6px 0'}}><code>{g.cssVar(k)}</code></td>
                                        <td style={{padding: '6px 16px'}}>{dv}{g.unit}</td>
                                        <td style={{padding: '6px 16px', fontWeight: changed ? 600 : undefined}}>{mv}{g.unit}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </section>
            ))}
        </div>
    );
}

const meta: Meta = {title: 'Anchors/Breakpoints', parameters: {layout: 'padded'}};
export default meta;
type Story = StoryObj;
export const Overview: Story = {render: () => <BreakpointsPage />};
