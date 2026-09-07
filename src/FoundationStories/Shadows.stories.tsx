import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';

const ShadowBox = ({className, label}: {className: string; label: string}) => (
    <div className={`${className} bg-surface-elevation-1 rounded-sm p-lg`} style={{width: 180, height: 120, display: 'flex', alignItems: 'flex-end'}}>
        <span className="body-md text-text-secondary">{label}</span>
    </div>
);

const NeuBox = ({className, label}: {className: string; label: string}) => (
    <div className={`${className} bg-surface-elevation-1 p-lg`} style={{width: 180, height: 120, display: 'flex', alignItems: 'flex-end'}}>
        <span className="body-md text-text-secondary">{label}</span>
    </div>
);

const elevationGroups = [
    {
        label: 'Mono',
        items: [
            {value: 'bg-surface-elevation-0', label: 'Elev 0'},
            {value: 'bg-surface-elevation-1', label: 'Elev 1'},
            {value: 'bg-surface-elevation-2', label: 'Elev 2'},
            {value: 'bg-surface-elevation-3', label: 'Elev 3'},
            {value: 'bg-surface-elevation-4', label: 'Elev 4'},
            {value: 'bg-surface-elevation-5', label: 'Elev 5'},
        ],
    },
    {
        label: 'Mono Inv',
        items: [
            {value: 'bg-surface-elevation-0-inverted', label: 'Inv 0'},
            {value: 'bg-surface-elevation-1-inverted', label: 'Inv 1'},
            {value: 'bg-surface-elevation-2-inverted', label: 'Inv 2'},
            {value: 'bg-surface-elevation-3-inverted', label: 'Inv 3'},
            {value: 'bg-surface-elevation-4-inverted', label: 'Inv 4'},
            {value: 'bg-surface-elevation-5-inverted', label: 'Inv 5'},
        ],
    },
    {
        label: 'Primary',
        items: [
            {value: 'bg-surface-primary-elevation-1', label: 'Pri 1'},
            {value: 'bg-surface-primary-elevation-2', label: 'Pri 2'},
            {value: 'bg-surface-primary-elevation-3', label: 'Pri 3'},
            {value: 'bg-surface-primary-elevation-4', label: 'Pri 4'},
            {value: 'bg-surface-primary-elevation-5', label: 'Pri 5'},
        ],
    },
    {
        label: 'Primary Inv',
        items: [
            {value: 'bg-surface-primary-elevation-1-inverted', label: 'Pri Inv 1'},
            {value: 'bg-surface-primary-elevation-2-inverted', label: 'Pri Inv 2'},
            {value: 'bg-surface-primary-elevation-3-inverted', label: 'Pri Inv 3'},
            {value: 'bg-surface-primary-elevation-4-inverted', label: 'Pri Inv 4'},
            {value: 'bg-surface-primary-elevation-5-inverted', label: 'Pri Inv 5'},
        ],
    },
    {
        label: 'Secondary',
        items: [
            {value: 'bg-surface-secondary-elevation-1', label: 'Sec 1'},
            {value: 'bg-surface-secondary-elevation-2', label: 'Sec 2'},
            {value: 'bg-surface-secondary-elevation-3', label: 'Sec 3'},
            {value: 'bg-surface-secondary-elevation-4', label: 'Sec 4'},
            {value: 'bg-surface-secondary-elevation-5', label: 'Sec 5'},
        ],
    },
    {
        label: 'Secondary Inv',
        items: [
            {value: 'bg-surface-secondary-elevation-1-inverted', label: 'Sec Inv 1'},
            {value: 'bg-surface-secondary-elevation-2-inverted', label: 'Sec Inv 2'},
            {value: 'bg-surface-secondary-elevation-3-inverted', label: 'Sec Inv 3'},
            {value: 'bg-surface-secondary-elevation-4-inverted', label: 'Sec Inv 4'},
            {value: 'bg-surface-secondary-elevation-5-inverted', label: 'Sec Inv 5'},
        ],
    },
    {
        label: 'Tertiary',
        items: [
            {value: 'bg-surface-tertiary-elevation-1', label: 'Ter 1'},
            {value: 'bg-surface-tertiary-elevation-2', label: 'Ter 2'},
            {value: 'bg-surface-tertiary-elevation-3', label: 'Ter 3'},
            {value: 'bg-surface-tertiary-elevation-4', label: 'Ter 4'},
            {value: 'bg-surface-tertiary-elevation-5', label: 'Ter 5'},
        ],
    },
    {
        label: 'Tertiary Inv',
        items: [
            {value: 'bg-surface-tertiary-elevation-1-inverted', label: 'Ter Inv 1'},
            {value: 'bg-surface-tertiary-elevation-2-inverted', label: 'Ter Inv 2'},
            {value: 'bg-surface-tertiary-elevation-3-inverted', label: 'Ter Inv 3'},
            {value: 'bg-surface-tertiary-elevation-4-inverted', label: 'Ter Inv 4'},
            {value: 'bg-surface-tertiary-elevation-5-inverted', label: 'Ter Inv 5'},
        ],
    },
];

const grid = {display: 'flex', flexWrap: 'wrap' as const, gap: 32};

const ShadowShowcase = () => {
    const [bg, setBg] = useState('bg-surface-elevation-0');
    const [openGroup, setOpenGroup] = useState<string | null>(null);

    return (
        <div>
            <div className="mb-density-lg">
                <span className="header-sm-bold text-text-primary mb-density-xs" style={{display: 'block'}}>Background Surface:</span>
                <div style={{display: 'flex', gap: 4, flexWrap: 'wrap'}}>
                    {elevationGroups.map(group => (
                        <div key={group.label} style={{position: 'relative'}}>
                            <button
                                onClick={() => setOpenGroup(openGroup === group.label ? null : group.label)}
                                className={`body-md px-sm py-xs rounded-xs cursor-pointer border ${
                                    group.items.some(i => i.value === bg)
                                        ? 'border-primary-action text-primary-action bg-primary-action/10'
                                        : 'border-stroke-subtle text-text-secondary bg-surface-elevation-1'
                                }`}
                            >
                                {group.label}
                            </button>
                            {openGroup === group.label && (
                                <div className="bg-surface-elevation-2 border border-stroke-subtle rounded-sm" style={{position: 'absolute', top: '100%', left: 0, zIndex: 10, marginTop: 4, minWidth: 120}}>
                                    {group.items.map(item => (
                                        <button
                                            key={item.value}
                                            onClick={() => { setBg(item.value); setOpenGroup(null); }}
                                            className={`body-md px-sm py-xs cursor-pointer w-full text-left ${bg === item.value ? 'text-primary-action' : 'text-text-secondary hover:text-text-primary'}`}
                                            style={{display: 'block'}}
                                        >
                                            {item.label}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            <div className={`${bg} rounded-md p-xl`} style={{transition: 'background-color 0.3s'}}>
                <div className="mb-density-xl">
                    <h2 className="header-lg-bold text-text-primary mb-density-md">Primary Shadow</h2>
                    <div style={grid}>
                        <ShadowBox className="primary-shadow-xs" label="xs" />
                        <ShadowBox className="primary-shadow-sm" label="sm" />
                        <ShadowBox className="primary-shadow-md" label="md" />
                        <ShadowBox className="primary-shadow-lg" label="lg" />
                        <ShadowBox className="primary-shadow-xl" label="xl" />
                        <ShadowBox className="primary-shadow-2xl" label="2xl" />
                    </div>
                </div>

                <div className="mb-density-xl">
                    <h2 className="header-lg-bold text-text-primary mb-density-md">Paper Shadow</h2>
                    <div style={grid}>
                        <ShadowBox className="paper-shadow-xs" label="xs" />
                        <ShadowBox className="paper-shadow-sm" label="sm" />
                        <ShadowBox className="paper-shadow-md" label="md" />
                        <ShadowBox className="paper-shadow-lg" label="lg" />
                        <ShadowBox className="paper-shadow-xl" label="xl" />
                    </div>
                </div>

                <div className="mb-density-xl">
                    <h2 className="header-lg-bold text-text-primary mb-density-md">Mist Shadow</h2>
                    <div style={grid}>
                        <ShadowBox className="mist-shadow-xs" label="xs" />
                        <ShadowBox className="mist-shadow-sm" label="sm" />
                        <ShadowBox className="mist-shadow-md" label="md" />
                        <ShadowBox className="mist-shadow-lg" label="lg" />
                        <ShadowBox className="mist-shadow-xl" label="xl" />
                        <ShadowBox className="mist-shadow-heavy" label="heavy" />
                        <ShadowBox className="mist-shadow-glow" label="glow" />
                    </div>
                </div>

                <div className="mb-density-xl">
                    <h2 className="header-lg-bold text-text-primary mb-density-md">Neu Shadow — Regular</h2>
                    <div style={grid}>
                        <NeuBox className="neu-shadow-sm" label="sm" />
                        <NeuBox className="neu-shadow-lg" label="lg" />
                    </div>
                </div>

                <div className="mb-density-xl">
                    <h2 className="header-lg-bold text-text-primary mb-density-md">Neu Shadow — Always Black</h2>
                    <div style={grid}>
                        <NeuBox className="neu-shadow-sm-always-black" label="sm" />
                        <NeuBox className="neu-shadow-lg-always-black" label="lg" />
                    </div>
                </div>

                <div className="mb-density-xl">
                    <h2 className="header-lg-bold text-text-primary mb-density-md">Neu Shadow — Action</h2>
                    <div style={grid}>
                        <NeuBox className="neu-shadow-sm-action" label="sm" />
                        <NeuBox className="neu-shadow-lg-action" label="lg" />
                    </div>
                </div>
            </div>
        </div>
    );
};

const meta: Meta = {
    title: "Anchors/Shadows & Blurs",
    component: ShadowShowcase,
};

export default meta;

type Story = StoryObj;

export const AllShadows: Story = {};
