import type {Meta, StoryObj} from '@storybook/react-vite'
import {IsoColumnSvg} from './IsoColumnSvg'

/**
 * The isometric column the site's Iso Nav sits in: three faces on the surface elevation tokens with the cube mark in
 * primary-action, stretched to the viewport height (the bottom vertices follow `bottomOffsetVh`). Documented on the Iso Nav page.
 */
const meta: Meta<typeof IsoColumnSvg> = {
    title: 'Components/Brand Specific/Iso Nav/Iso Column',
    component: IsoColumnSvg,
    args: {bottomOffsetVh: 5, topBarHeight: 24},
    argTypes: {bottomOffsetVh: {control: {type: 'number', min: 0, max: 40}}, topBarHeight: {control: {type: 'number', min: 0, max: 96}}},
    parameters: {layout: 'fullscreen'},
    decorators: [
        (Story) => (
            <div className="relative h-[640px] w-full overflow-hidden bg-surface-primary-elevation-1">
                <Story />
            </div>
        ),
    ],
}
export default meta
type Story = StoryObj<typeof IsoColumnSvg>

/** As the site mounts it: a fixed column at the left, the top bar height matching the header rule. */
export const Default: Story = {
    render: (args) => <IsoColumnSvg {...args} className="absolute left-[24px] w-[268px]" style={{top: 24}} />,
}
