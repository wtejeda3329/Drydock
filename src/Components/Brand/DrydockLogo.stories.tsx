import type {Meta, StoryObj} from '@storybook/react-vite';
import {DrydockLogo} from './DrydockLogo';

const meta: Meta<typeof DrydockLogo> = {
    title: 'Components/Brand Specific/Drydock Logo',
    component: DrydockLogo,
    parameters: {
        docs: {
            description: {
                component: 'The Drydock wordmark as an inline SVG. It fills with `currentColor`, so color it with any text token (`text-text-primary`, `text-primary-action`, …) and size it with width or height.',
            },
        },
    },
};

export default meta;
type Story = StoryObj<typeof DrydockLogo>;

export const Default: Story = {
    render: () => <DrydockLogo className="text-text-primary" style={{width: 480}} />,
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
