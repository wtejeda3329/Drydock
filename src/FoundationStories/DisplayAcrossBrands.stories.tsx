import {useEffect, useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';

// One headline in every brand at one size name (Tej, 2026-11-03: "the display typefaces differ so much... when you
// translate from brand to brand on the same page, they need to fill a similar amount of space"). The faces are measured
// live, so each column's factors come from the real fonts: CombJelly's Alice is the reference (factor 1), and every
// other face is scaled so it fills what Alice fills, by one of three rules. Tej picked Matched Area (2026-11-03): it's
// built in, as each brand's --dd-type-factor-display / -accent (type-scale.mjs), and In Use shows the real classes.

const BRANDS = [
    {brand: 'combjelly', name: 'CombJelly'},
    {brand: 'drydock', name: 'Drydock'},
    {brand: 'dd-mono-sharp', name: 'DD Mono Sharp'},
    {brand: 'lyfeboat', name: 'Lyfeboat'},
    {brand: 'swaytide', name: 'Swaytide'},
    {brand: 'deadbyte', name: 'DeadByte'},
] as const;
type Brand = (typeof BRANDS)[number]['brand'];

const RULES = {
    same: {label: 'Same Pixels', about: 'Every face at the size’s pixels, no factor.'},
    today: {label: 'Before 0.5.0', about: 'The tokens before the factors (0.5.0): Drydock and DD Mono Sharp one display step bigger, the rest as is.'},
    width: {label: 'Matched Width', about: 'A line is as long in every face: the same headline wraps the same.'},
    area: {label: 'Matched Area (In Use)', about: 'Width × cap height matched: halfway between matching length and matching height. The rule Drydock uses.'},
    cap: {label: 'Matched Cap Height', about: 'Capitals stand as tall in every face; lines run longer or shorter.'},
} as const;
type Rule = keyof typeof RULES;

// The display steps in pixels, and the one-step-up the condensed face had before 0.5.0's factors (28 → 36, 36 → 48 …).
const LADDER = [28, 32, 36, 40, 48, 60, 72, 84, 100];
const TODAY_UP: Record<number, number> = {28: 36, 36: 48, 48: 60, 60: 72, 72: 84, 84: 100};

// What the factors are measured on: a mixed-case headline, a pangram and a set of capitals, so no one string decides.
const CALIBRATION = ['Work from Home, Anywhere in the World', 'The quick brown fox jumps over the lazy dog', 'SHIP IT IN 2026'];

type Face = {family: string; weight: string; transform: string; width: number; cap: number};

/** Each brand's face for a role, measured at 100px on a canvas once the fonts have loaded. */
function useFaces(role: 'display' | 'accent', weight: string, theme: string) {
    const [faces, setFaces] = useState<Partial<Record<Brand, Face>>>({});
    useEffect(() => {
        let stop = false;
        (async () => {
            const out: Partial<Record<Brand, Face>> = {};
            for (const {brand} of BRANDS) {
                const host = document.createElement('div');
                host.setAttribute('data-brand', brand);
                host.setAttribute('data-theme', theme);
                document.body.appendChild(host);
                const vars = getComputedStyle(host);
                const family = vars.getPropertyValue(`--dd-font-${role}`).trim();
                const w = vars.getPropertyValue(`--dd-weight-${role}-${weight}`).trim() || '400';
                const transform = vars.getPropertyValue(`--dd-transform-${role}`).trim() || 'none';
                host.remove();
                const font = `${w} 100px ${family}`;
                await document.fonts.load(font, CALIBRATION.join(' '));
                const ctx = document.createElement('canvas').getContext('2d')!;
                ctx.font = font;
                const cased = (s: string) => (transform === 'uppercase' ? s.toUpperCase() : s);
                const width = CALIBRATION.reduce((sum, s) => sum + ctx.measureText(cased(s)).width, 0) / CALIBRATION.length;
                out[brand] = {family, weight: w, transform, width, cap: ctx.measureText('H').actualBoundingBoxAscent};
            }
            if (!stop) setFaces(out);
        })();
        return () => {
            stop = true;
        };
    }, [role, weight, theme]);
    return faces;
}

function factor(rule: Rule, face: Face, ref: Face) {
    if (rule === 'width') return ref.width / face.width;
    if (rule === 'cap') return ref.cap / face.cap;
    if (rule === 'area') return Math.sqrt((ref.width * ref.cap) / (face.width * face.cap));
    return 1;
}

function sizeFor(rule: Rule, brand: Brand, px: number, face: Face, ref: Face) {
    if (rule === 'today') return brand === 'drydock' || brand === 'dd-mono-sharp' ? (TODAY_UP[px] ?? px) : px;
    return px * factor(rule, face, ref);
}

type Args = {text: string; size: number; role: 'display' | 'accent'; weight: string; boxWidth: number};

function Compare({text, size, role, weight, boxWidth, theme}: Args & {theme: string}) {
    const faces = useFaces(role, weight, theme);
    const ref = faces.combjelly;
    if (!ref) return <p className="body-sm text-text-tertiary">Measuring the faces…</p>;
    return (
        <div className="flex flex-col gap-density-xl">
            <p className="body-sm text-text-secondary">
                {role === 'display' ? 'Display' : 'Accent'} at {size}px. Each box is {boxWidth}px wide; the number under each face is the pixels it
                gets and its factor against CombJelly’s Alice.
            </p>
            {/* It scrolls sideways, so it takes focus: a keyboard can scroll it too. */}
            <div className="flex gap-xl overflow-x-auto pb-density-md" tabIndex={0} role="region" aria-label="The rules side by side">
                {(Object.keys(RULES) as Rule[]).map((rule) => (
                    <section key={rule} className="flex shrink-0 flex-col gap-density-md" style={{width: boxWidth}}>
                        <div className="flex flex-col gap-density-3xs">
                            <h2 className="header-xl-semibold text-text-primary">{RULES[rule].label}</h2>
                            <p className="body-xs text-text-tertiary">{RULES[rule].about}</p>
                        </div>
                        {BRANDS.map(({brand, name}) => {
                            const face = faces[brand];
                            if (!face) return null;
                            const px = sizeFor(rule, brand, size, face, ref);
                            return (
                                <div key={brand} className="flex flex-col gap-density-3xs">
                                    <span className="body-xs text-text-tertiary tabular-nums">
                                        {name} · {face.family.split(',')[0].replace(/"/g, '')} · {Math.round(px * 10) / 10}px · ×{(px / size).toFixed(2)}
                                    </span>
                                    <div data-brand={brand} data-theme={theme} className="rounded-sm outline outline-stroke-neutral-subtle">
                                        <p
                                            className="text-text-primary"
                                            style={{
                                                fontFamily: face.family,
                                                fontWeight: face.weight,
                                                textTransform: face.transform as 'none',
                                                fontSize: px,
                                                lineHeight: 'var(--dd-lh-normal)',
                                            }}
                                        >
                                            {text}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </section>
                ))}
            </div>
        </div>
    );
}

/** The rule as built: every brand's real `display-7xl` and `accent-8xl`, factor and all. */
function InUse({theme}: {theme: string}) {
    const [sizes, setSizes] = useState<Record<string, string>>({});
    useEffect(() => {
        const read = () =>
            setSizes(Object.fromEntries([...document.querySelectorAll<HTMLElement>('[data-measure]')].map((el) => [el.dataset.measure!, getComputedStyle(el).fontSize])));
        document.fonts.ready.then(read);
    }, [theme]);
    const px = (key: string) => (sizes[key] ? `${Math.round(parseFloat(sizes[key]) * 10) / 10}px` : '…');
    return (
        <div className="flex flex-col gap-density-xl">
            <p className="body-sm max-w-[720px] text-text-secondary">
                The same two classes in every brand. Display and accent are the step × the brand’s factor, measured so each face covers the
                same area as CombJelly’s: <code>display-7xl</code> is 48px in CombJelly and about 54 in Drydock.
            </p>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(420px,1fr))] gap-xl">
                {BRANDS.map(({brand, name}) => (
                    <div key={brand} data-brand={brand} data-theme={theme} className="flex flex-col gap-density-sm rounded-md bg-surface-elevation-1 p-lg">
                        <span className="body-xs tabular-nums text-text-tertiary">
                            {name} · display-7xl {px(`${brand}-display`)} · accent-8xl {px(`${brand}-accent`)}
                        </span>
                        <p data-measure={`${brand}-display`} className="display-7xl text-text-primary">Work from Home, Anywhere in the World</p>
                        <p data-measure={`${brand}-accent`} className="accent-8xl text-primary-action">Anywhere</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

const meta: Meta<Args> = {
    title: 'Anchors/Display Across Brands',
    parameters: {layout: 'padded'},
    args: {text: 'Work from Home, Anywhere in the World', size: 48, role: 'display', weight: 'regular', boxWidth: 420},
    argTypes: {
        size: {control: 'select', options: LADDER},
        role: {control: 'inline-radio', options: ['display', 'accent']},
        weight: {control: 'select', options: ['light', 'regular', 'medium', 'semibold', 'bold', 'extrabold']},
        boxWidth: {control: {type: 'range', min: 240, max: 720, step: 20}},
    },
    render: (args, context) => <Compare {...args} theme={(context.globals.theme as string) || 'dark'} />,
};
export default meta;

type Story = StoryObj<Args>;
export const InUseStory: Story = {name: 'In Use', render: (_args, context) => <InUse theme={(context.globals.theme as string) || 'dark'} />};
export const Compare48: Story = {name: 'Display 48'};
export const Compare72: Story = {name: 'Display 72', args: {size: 72, boxWidth: 560}};
export const Accent: Story = {args: {role: 'accent', size: 60, text: 'Anywhere'}};
