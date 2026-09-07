import type {Meta, StoryObj} from '@storybook/react-vite';
import {DrydockLogo} from './DrydockLogo';

const meta: Meta<typeof DrydockLogo> = {
    title: 'Components/Brand Specific/Drydock Logo',
    component: DrydockLogo,
    parameters: {
        docs: {
            description: {
                component: 'The Drydock logo as an inline SVG in two variants: the **wordmark** (default) and the **mark** — the isometric cube D (`variant="mark"`, Figma\'s 40 × 35 `DrydockLogo` instance, the same drawing the Iso Nav column carries). Both fill with `currentColor`, so color them with any text token (`text-text-primary`, `text-primary-action`, …) and size them with width or height; `preserveAspectRatio` keeps the art left-aligned in a wider box.',
            },
        },
    },
};

export default meta;
type Story = StoryObj<typeof DrydockLogo>;

export const Default: Story = {
    render: () => <DrydockLogo className="text-text-primary" style={{width: 480}} />,
};

/** The D mark — the brand slot of `NavSideDrawer`, the art at the bottom of `SideNav`. */
export const Mark: Story = {
    render: () => (
        <div style={{display: 'flex', gap: 40, alignItems: 'flex-end'}}>
            <DrydockLogo variant="mark" className="text-primary-action" style={{width: 226}} />
            <DrydockLogo variant="mark" className="text-primary-action" style={{width: 72}} />
            <DrydockLogo variant="mark" className="text-text-primary" style={{width: 40}} />
        </div>
    ),
};

export const Colors: Story = {
    render: () => (
        <div style={{display: 'grid', gap: 24}}>
            <DrydockLogo className="text-text-primary" style={{width: 360}} />
            <DrydockLogo className="text-primary-action" style={{width: 360}} />
            <DrydockLogo className="text-text-tertiary" style={{width: 360}} />
        </div>
    ),
};

export const Sizes: Story = {
    render: () => (
        <div style={{display: 'grid', gap: 24}}>
            {[600, 360, 200, 120].map((w) => <DrydockLogo key={w} className="text-text-primary" style={{width: w}} />)}
        </div>
    ),
};
