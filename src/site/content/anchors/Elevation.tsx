import {Button} from '../../../Components/UI/Button/Button'
import {cn} from '../../../lib/cn'

// The crumpled paper is a licensed stock photo, so it isn't in git (scripts/licensed-pictures.mjs): found through a
// glob, a clone without it builds and draws no paper.
const crumpled = Object.values(import.meta.glob<string>('../../../Assets/images/jpegs and pngs/Crumpled.png', {eager: true, import: 'default'}))[0]

// Literal class names — Tailwind only emits classes it can see in the source.
/** The six neutral/primary surfaces, in elevation order (grid rows, and the cards on each row). */
const SURFACES = [
    'bg-surface-elevation-0',
    'bg-surface-primary-elevation-1',
    'bg-surface-primary-elevation-2',
    'bg-surface-primary-elevation-3',
    'bg-surface-primary-elevation-4',
    'bg-surface-primary-elevation-5',
]
/** Every surface except the row's own — each row shows its shadows on the five other surfaces. */
const others = (row: number) => SURFACES.filter((_, i) => i !== row)

const PRIMARY = [
    {label: 'xs', className: 'primary-shadow-xs'}, {label: 'sm', className: 'primary-shadow-sm'}, {label: 'md', className: 'primary-shadow-md'},
    {label: 'lg', className: 'primary-shadow-lg'}, {label: 'xl', className: 'primary-shadow-xl'}, {label: '2xl', className: 'primary-shadow-2xl'},
]
const PAPER = [
    {label: 'xs', className: 'paper-shadow-xs'}, {label: 'sm', className: 'paper-shadow-sm'}, {label: 'md', className: 'paper-shadow-md'},
    {label: 'lg', className: 'paper-shadow-lg'}, {label: 'xl', className: 'paper-shadow-xl'},
]
const MIST = [
    {label: 'xs', className: 'mist-shadow-xs'}, {label: 'sm', className: 'mist-shadow-sm'}, {label: 'md', className: 'mist-shadow-md'},
    {label: 'lg', className: 'mist-shadow-lg'}, {label: 'xl', className: 'mist-shadow-xl'}, {label: 'glow', className: 'mist-shadow-glow'},
]

/** Figma "ShadowTestDark": a 162-tall cell holding one corner-lg card that carries the shadow under test. */
function Cell({surface, shadow, label, className}: {surface: string; shadow: string; label: string; className?: string}) {
    return (
        <div className={cn('flex h-[162px] min-w-[33%] flex-1 items-start px-md py-density-5xl md:min-w-0 md:px-xl', className)}>
            <div className={cn('flex min-w-0 flex-1 items-center justify-center self-stretch rounded-lg px-2xs py-density-3xl', surface, shadow)}>
                <p className="min-w-0 flex-1 text-center body-sm text-text-primary">{label}</p>
            </div>
        </div>
    )
}

/** One grid row: a surface with a card per shadow size on top of it. */
function Row({surface, cards}: {surface: string; cards: {surface: string; shadow: string; label: string}[]}) {
    return (
        <div className={cn('flex w-full flex-wrap items-center', surface)}>
            {cards.map((c, i) => <Cell key={i} {...c} />)}
        </div>
    )
}

/**
 * Six rows (one per surface) × every size of a shadow family, on the five other surfaces. Primary has a sixth size:
 * its 2xl shares the xl card's surface, so the top two steps sit side by side on the same ground.
 */
function SizeGrid({sizes}: {sizes: {label: string; className: string}[]}) {
    return SURFACES.map((rowSurface, r) => {
        const grounds = others(r)
        return <Row key={rowSurface} surface={rowSurface} cards={sizes.map((size, i) => ({surface: grounds[Math.min(i, grounds.length - 1)], shadow: size.className, label: size.label}))} />
    })
}

function Group({label, children}: {label: string; children: React.ReactNode}) {
    return (
        <div className="flex w-full flex-col gap-density-xl">
            <p className="header-2xl text-text-primary">{label}</p>
            {children}
        </div>
    )
}

const GRID = 'relative isolate flex w-full flex-col overflow-clip rounded-2xl primary-shadow-lg'

/** Anchors → Elevation. Figma screen 4778:28615, section for section (one bracket typo fixed; Primary shadows ship xs–2xl). */
export default function ElevationContent() {
    return (
        <>
            {/* 1 · Surface color — reading block, then the nested secondary-surface example (Frame 56556). */}
            <section className="mx-auto flex w-full max-w-[968px] flex-col gap-density-5xl">
                <div className="flex w-full flex-col gap-density-xl header-2xl text-text-secondary">
                    <h2>Drydock determines elevation in two distinct manners; shadow styles &amp; surface color, or a combination of both.</h2>
                    <ol className="list-decimal pl-4xl" start={1}>
                        <li className="whitespace-pre-wrap">
                            Surface Color: Drydock has 71 semantic tokens for surface color + an inverted version of each for dark mode (the scrims and the neutral transparents are the exceptions).  These colors are completely customizable for each brand, but the general rule of thumb is to have the colors progress consistently in lightness/darkness throughout the surface tokens.
                            <br />
                            <br />
                            These are the sets of surface tokens currently in Drydock
                            <br />
                            (all of these except the scrims and neutral transparents also have matching inversions for dark mode)
                            <ol className="list-[lower-alpha] pl-4xl">
                                <li>Surface-Elevation-[0-5] (neutral colors)</li>
                                <li>Surface-Transparent-[10, 25, 50, 75, 90] (mono)</li>
                                <li>Surface-Transparent-[Neutral/Primary/Secondary/Tertiary]-[10, 25, 50, 75, 90]</li>
                                <li>Surface-Transparent-[Primary/Secondary/Tertiary]-Action-[10, 25, 50, 75, 90]</li>
                                <li>Surface-Primary-Elevation-[1-5]</li>
                                <li>Surface-Secondary-Elevation-[1-5]</li>
                                <li>Surface-Tertiary-Elevation-[1-5]</li>
                                <li>Surface-[Success/Warning/Error]</li>
                                <li>Surface-Splash-[1-4]</li>
                                <li>Surface-Scrim-[Light, Medium, Heavy]</li>
                            </ol>
                        </li>
                    </ol>
                </div>

                <div className="flex w-full items-center gap-density-md rounded-lg bg-surface-secondary-elevation-2 px-lg pt-density-5xl pb-density-xl md:px-5xl">
                    <div className="flex min-w-0 flex-1 flex-col gap-density-3xl">
                        <p className="text-text-primary">
                            <span className="display-6xl-bold">Surface Color Usage Example </span>
                            <span className="header-xl">(for brand secondary color)</span>
                        </p>
                        <p className="body-xl text-text-secondary">Surface-Secondary-Elevation-2</p>
                        <div className="flex w-full items-center gap-density-md rounded-md bg-surface-secondary-elevation-3 px-lg py-density-xl md:px-5xl">
                            <div className="flex min-w-0 flex-1 flex-col gap-density-lg">
                                <p className="body-xl text-text-secondary">Surface-Secondary-Elevation-3</p>
                                <div className="flex w-full items-center gap-density-md rounded-sm bg-surface-secondary-elevation-4 px-lg py-density-xl md:px-5xl">
                                    <div className="flex min-w-0 flex-1 flex-col gap-density-xl">
                                        <p className="body-xl text-text-secondary">Surface-Secondary-Elevation-4</p>
                                        <div className="flex w-full items-center gap-density-md rounded-sm bg-surface-secondary-elevation-5 px-lg py-density-xl md:px-5xl">
                                            <div className="flex min-w-0 flex-1 flex-col gap-density-xs">
                                                <p className="body-xl text-text-secondary">Surface-Secondary-Elevation-5</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 2 · Drop shadow styles — reading block, then the full-width shadow usage grid (Frame 56622). */}
            <section className="flex w-full flex-col gap-density-15xl">
                <div className="mx-auto flex w-full max-w-[968px] flex-col header-2xl text-text-secondary">
                    <ol className="list-decimal pl-4xl" start={2}>
                        <li className="whitespace-pre-wrap">
                            Drop Shadow Styles: Drydock has 23 preset styles for drop shadows. The themed drop shadow styles and “paper shadow” style are configured with branded color tokens that serve two purposes; first, to ensure the color of the shadow has a slight tint of a brand’s primary color, and second, to handle the color’s transparency in such a way that the shadow shows up subtly in light mode, but is still visible in dark mode (except on Surface-Elevation-0)
                            <br />
                            <br />
                            These are the shadow styles currently in Drydock:
                            <ol className="list-[lower-alpha] pl-4xl">
                                <li>Primary-Shadow-[xs-2xl]</li>
                                <li>Paper-Shadow-[xs-xl]</li>
                                <li>Mist-Shadow-[xs-xl &amp; Glow]</li>
                                <li>Neu-Shadow-[sm &amp; lg] (Regular, Always Black, and Action Color)</li>
                            </ol>
                        </li>
                    </ol>
                    <p className="mt-lg whitespace-pre-wrap">See usage of these shadows below</p>
                </div>

                <div className="flex w-full flex-col gap-density-10xl">
                    <h2 className="display-6xl-semibold text-text-primary">Shadow Usage Example Grid</h2>

                    <Group label="Primary Shadow">
                        <div className={GRID}><SizeGrid sizes={PRIMARY} /></div>
                    </Group>

                    <Group label="Paper Shadow">
                        <div className={GRID}>
                            {/* Figma: the crumpled-paper texture, rotated, multiplied over the whole grid. */}
                            {crumpled && <div aria-hidden className="pointer-events-none absolute inset-0 z-[7] rotate-180 bg-cover bg-center opacity-75 mix-blend-multiply" style={{backgroundImage: `url(${crumpled})`}} />}
                            <SizeGrid sizes={PAPER} />
                        </div>
                    </Group>

                    <Group label="Mist Shadow (style includes background blur and inner shadow)">
                        <div className="w-full rounded-2xl bg-surface-transparent-10 p-xl">
                            <div className="flex w-full flex-wrap items-center rounded-2xl bg-surface-transparent-10 mist-shadow-xl">
                                {MIST.map((s) => <Cell key={s.label} surface="bg-surface-transparent-10" shadow={s.className} label={s.label} className="h-[158px]" />)}
                            </div>
                        </div>
                    </Group>

                    <Group label="Neu Shadow - Regular">
                        <div className={GRID}>
                            <Row surface={SURFACES[4]} cards={others(4).map((surface) => ({surface, shadow: 'neu-shadow-sm', label: 'sm'}))} />
                            <Row surface={SURFACES[5]} cards={others(5).map((surface) => ({surface, shadow: 'neu-shadow-lg', label: 'lg'}))} />
                        </div>
                    </Group>

                    <Group label="Neu Shadow - Always Black">
                        <div className={GRID}>
                            <Row surface={SURFACES[4]} cards={others(4).map((surface) => ({surface, shadow: 'neu-shadow-sm-always-black', label: 'sm'}))} />
                            <Row surface={SURFACES[5]} cards={others(5).map((surface) => ({surface, shadow: 'neu-shadow-lg-always-black', label: 'lg'}))} />
                        </div>
                    </Group>

                    <Group label="Neu Shadow - Action Color">
                        <div className={GRID}>
                            <div className={cn('flex w-full items-center', SURFACES[4])}>
                                <div className="flex min-w-0 flex-1 items-start px-xl py-density-5xl">
                                    <Button hierarchy="secondary" size="xl" className="w-full border-0 bg-surface-primary-elevation-1 neu-shadow-sm-action">sm</Button>
                                </div>
                                <div className="flex min-w-0 flex-1 items-start px-xl py-density-5xl">
                                    <Button hierarchy="secondary" size="xl" className="w-full border-0 bg-surface-primary-elevation-1 neu-shadow-lg-action">lg</Button>
                                </div>
                            </div>
                        </div>
                    </Group>
                </div>
            </section>
        </>
    )
}
