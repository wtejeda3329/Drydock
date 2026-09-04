import {useState} from 'react'
import {
    PlusIcon,
    ArrowRightIcon,
    TrashIcon,
    HeartIcon,
    ShareNetworkIcon,
    DownloadIcon,
    CheckIcon,
} from '@phosphor-icons/react'
import {Button} from '../../Components/UI/Button/Button'

/* ── types ─────────────────────────────────────────────────────── */

type Hierarchy = 'primary' | 'secondary' | 'tertiary' | 'textOnly'
type Size = 'xl' | 'lg' | 'md' | 'sm'

const hierarchies: Hierarchy[] = ['primary', 'secondary', 'tertiary', 'textOnly']
const sizes: Size[] = ['xl', 'lg', 'md', 'sm']

/* ── component ────────────────────────────────────────────────── */

export default function ButtonPage() {
    const [activeHierarchy, setActiveHierarchy] = useState<Hierarchy>('primary')

    return (
        <div>
            <h1 className="display-lg-bold mb-[8px]">Button</h1>
            <p className="body-xl text-text-secondary mb-[32px]">
                Four hierarchy levels, four sizes, icons, loading states, pills, and destructive variants.
                Fully token-driven — every color, radius, and font adapts to the active brand and theme.
            </p>

            {/* ── hierarchy showcase ─────────────────────── */}
            <section className="mb-[48px]">
                <h2 className="header-xl-bold mb-[16px]">Hierarchy</h2>
                <p className="body-md text-text-secondary mb-[20px]">
                    Use hierarchy to convey importance. Primary for the main action, secondary for alternatives,
                    tertiary for low-emphasis, and text-only for inline actions.
                </p>
                <div className="rounded-sm border border-stroke-subtle p-[24px] bg-surface-elevation-1/40">
                    <div className="flex items-center gap-[12px] flex-wrap mb-[20px]">
                        {hierarchies.map((h) => (
                            <Button key={h} hierarchy={h} size="lg">
                                {h === 'textOnly' ? 'Text only' : h.charAt(0).toUpperCase() + h.slice(1)}
                            </Button>
                        ))}
                    </div>
                    <div className="body-xs text-text-tertiary">
                        primary &middot; secondary &middot; tertiary &middot; textOnly
                    </div>
                </div>
            </section>

            {/* ── sizes ─────────────────────────────────── */}
            <section className="mb-[48px]">
                <h2 className="header-xl-bold mb-[16px]">Sizes</h2>
                <p className="body-md text-text-secondary mb-[20px]">
                    Four sizes from xl to sm. Each adjusts padding, font size, border radius, and icon dimensions.
                </p>

                {/* hierarchy selector */}
                <div className="flex gap-[4px] bg-surface-elevation-1 rounded-xs p-[3px] w-fit mb-[16px]">
                    {hierarchies.map((h) => (
                        <button
                            key={h}
                            onClick={() => setActiveHierarchy(h)}
                            className={`body-sm-medium px-[12px] py-[4px] rounded-2xs cursor-pointer transition-all duration-200 ${
                                activeHierarchy === h
                                    ? 'bg-primary-action text-text-on-primary'
                                    : 'bg-transparent text-text-secondary hover:text-text-primary'
                            }`}
                        >
                            {h}
                        </button>
                    ))}
                </div>

                <div className="rounded-sm border border-stroke-subtle p-[24px] bg-surface-elevation-1/40">
                    <div className="flex items-end gap-[12px] flex-wrap">
                        {sizes.map((s) => (
                            <div key={s} className="flex flex-col items-center gap-[6px]">
                                <Button hierarchy={activeHierarchy} size={s}>
                                    Button {s}
                                </Button>
                                <span className="body-xs text-text-tertiary">{s}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── icons ─────────────────────────────────── */}
            <section className="mb-[48px]">
                <h2 className="header-xl-bold mb-[16px]">With Icons</h2>
                <p className="body-md text-text-secondary mb-[20px]">
                    Leading icons, trailing icons, or icon-only buttons. Icons scale automatically with button size.
                </p>
                <div className="rounded-sm border border-stroke-subtle p-[24px] bg-surface-elevation-1/40">
                    <div className="flex items-center gap-[12px] flex-wrap mb-[16px]">
                        <Button hierarchy="primary" size="lg" leadingIcon={PlusIcon}>
                            Create
                        </Button>
                        <Button hierarchy="secondary" size="lg" trailingIcon={ArrowRightIcon}>
                            Continue
                        </Button>
                        <Button hierarchy="primary" size="lg" leadingIcon={DownloadIcon} trailingIcon={ArrowRightIcon}>
                            Download
                        </Button>
                    </div>
                    <div className="body-sm-semibold text-text-secondary mb-[8px]">Icon Only</div>
                    <div className="flex items-center gap-[8px] flex-wrap">
                        <Button hierarchy="primary" size="lg" iconOnly aria-label="Like" leadingIcon={HeartIcon} />
                        <Button hierarchy="secondary" size="lg" iconOnly aria-label="Share" leadingIcon={ShareNetworkIcon} />
                        <Button hierarchy="tertiary" size="lg" iconOnly aria-label="Check" leadingIcon={CheckIcon} />
                        <Button hierarchy="primary" size="md" iconOnly aria-label="Add" leadingIcon={PlusIcon} />
                        <Button hierarchy="primary" size="sm" iconOnly aria-label="Add" leadingIcon={PlusIcon} />
                    </div>
                </div>
            </section>

            {/* ── pill ──────────────────────────────────── */}
            <section className="mb-[48px]">
                <h2 className="header-xl-bold mb-[16px]">Pill</h2>
                <p className="body-md text-text-secondary mb-[20px]">
                    Fully rounded ends for a softer, more playful feel.
                </p>
                <div className="rounded-sm border border-stroke-subtle p-[24px] bg-surface-elevation-1/40">
                    <div className="flex items-center gap-[12px] flex-wrap">
                        <Button hierarchy="primary" size="lg" pill>Primary Pill</Button>
                        <Button hierarchy="secondary" size="lg" pill>Secondary Pill</Button>
                        <Button hierarchy="tertiary" size="md" pill leadingIcon={HeartIcon}>Like</Button>
                        <Button hierarchy="primary" size="sm" pill iconOnly aria-label="Add" leadingIcon={PlusIcon} />
                    </div>
                </div>
            </section>

            {/* ── destructive ───────────────────────────── */}
            <section className="mb-[48px]">
                <h2 className="header-xl-bold mb-[16px]">Destructive</h2>
                <p className="body-md text-text-secondary mb-[20px]">
                    Red-shifted variants for delete, remove, and other irreversible actions.
                </p>
                <div className="rounded-sm border border-stroke-subtle p-[24px] bg-surface-elevation-1/40">
                    <div className="flex items-center gap-[12px] flex-wrap">
                        <Button hierarchy="primary" size="lg" destructive leadingIcon={TrashIcon}>
                            Delete
                        </Button>
                        <Button hierarchy="secondary" size="lg" destructive>
                            Remove
                        </Button>
                        <Button hierarchy="tertiary" size="lg" destructive>
                            Cancel
                        </Button>
                        <Button hierarchy="textOnly" size="lg" destructive>
                            Delete account
                        </Button>
                    </div>
                </div>
            </section>

            {/* ── loading ───────────────────────────────── */}
            <section className="mb-[48px]">
                <h2 className="header-xl-bold mb-[16px]">Loading</h2>
                <p className="body-md text-text-secondary mb-[20px]">
                    Replaces content with a spinner (or CJ Lights for CombJelly brand). The button becomes disabled during loading.
                </p>
                <div className="rounded-sm border border-stroke-subtle p-[24px] bg-surface-elevation-1/40">
                    <div className="flex items-center gap-[12px] flex-wrap">
                        <Button hierarchy="primary" size="xl" loading>Loading</Button>
                        <Button hierarchy="primary" size="lg" loading>Loading</Button>
                        <Button hierarchy="secondary" size="lg" loading>Loading</Button>
                        <Button hierarchy="tertiary" size="md" loading>Loading</Button>
                        <Button hierarchy="primary" size="sm" loading>Loading</Button>
                    </div>
                </div>
            </section>

            {/* ── disabled ──────────────────────────────── */}
            <section className="mb-[48px]">
                <h2 className="header-xl-bold mb-[16px]">Disabled</h2>
                <p className="body-md text-text-secondary mb-[20px]">
                    50% opacity, pointer events disabled.
                </p>
                <div className="rounded-sm border border-stroke-subtle p-[24px] bg-surface-elevation-1/40">
                    <div className="flex items-center gap-[12px] flex-wrap">
                        <Button hierarchy="primary" size="lg" disabled>Disabled</Button>
                        <Button hierarchy="secondary" size="lg" disabled>Disabled</Button>
                        <Button hierarchy="tertiary" size="lg" disabled>Disabled</Button>
                        <Button hierarchy="textOnly" size="lg" disabled>Disabled</Button>
                    </div>
                </div>
            </section>

            {/* ── full width ────────────────────────────── */}
            <section className="mb-[48px]">
                <h2 className="header-xl-bold mb-[16px]">Full Width</h2>
                <div className="rounded-sm border border-stroke-subtle p-[24px] bg-surface-elevation-1/40 space-y-[8px]">
                    <Button hierarchy="primary" size="lg" fullWidth>Full Width Primary</Button>
                    <Button hierarchy="secondary" size="lg" fullWidth>Full Width Secondary</Button>
                </div>
            </section>

            {/* ── props table ───────────────────────────── */}
            <section>
                <h2 className="header-xl-bold mb-[16px]">Props</h2>
                <div className="rounded-sm border border-stroke-subtle overflow-hidden">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-surface-elevation-1 text-left">
                                <th className="body-sm-bold px-[16px] py-[10px]">Prop</th>
                                <th className="body-sm-bold px-[16px] py-[10px]">Type</th>
                                <th className="body-sm-bold px-[16px] py-[10px]">Default</th>
                            </tr>
                        </thead>
                        <tbody>
                            {[
                                ['hierarchy', '"primary" | "secondary" | "tertiary" | "textOnly"', '"primary"'],
                                ['size', '"xl" | "lg" | "md" | "sm"', '"md"'],
                                ['pill', 'boolean', 'false'],
                                ['fullWidth', 'boolean', 'false'],
                                ['destructive', 'boolean', 'false'],
                                ['iconOnly', 'boolean', 'false'],
                                ['loading', 'boolean', 'false'],
                                ['leadingIcon', 'PhosphorIcon', '—'],
                                ['trailingIcon', 'PhosphorIcon', '—'],
                                ['iconWeight', 'IconWeight', '"regular"'],
                            ].map(([prop, type, def]) => (
                                <tr key={prop} className="border-t border-stroke-subtle hover:bg-surface-elevation-1/40 transition-colors">
                                    <td className="body-md-semibold px-[16px] py-[8px]">{prop}</td>
                                    <td className="px-[16px] py-[8px]">
                                        <code className="body-xs bg-surface-elevation-1 px-[6px] py-[2px] rounded-3xs text-text-secondary">
                                            {type}
                                        </code>
                                    </td>
                                    <td className="body-md text-text-secondary px-[16px] py-[8px]">{def}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    )
}
