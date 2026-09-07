import type {Meta, StoryObj} from '@storybook/react-vite';
import {CubeTransparentIcon} from '@phosphor-icons/react';
import {Button} from '../Button/Button';
import {Card, CardBody, CardCaption, CardTitle} from './Card';

const LINES = Array.from({length: 6}, () => "Put whatever content you want in here");

const meta: Meta<typeof Card> = {
    title: "Components/Universal/Card",
    component: Card,
    args: {
        interactive: false,
    },
    argTypes: {
        interactive: {control: "boolean"},
        render: {control: false},
    },
    render: (args) => (
        <div style={{width: 400}}>
            <Card {...args}>
                <CardTitle>This is also a Headline</CardTitle>
                <CardBody>
                    {LINES.map((line, i) => (
                        <p key={i}>{line}</p>
                    ))}
                </CardBody>
            </Card>
        </div>
    ),
};

export default meta;

type Story = StoryObj<typeof Card>;

/** The Figma CardBase: a headline over a stack of body lines on the glass surface. */
export const Playground: Story = {};

/** `interactive` makes the whole card a button with the mandatory hover state. */
export const Interactive: Story = {
    render: () => (
        <div style={{width: 400}}>
            <Card interactive onClick={() => console.log("card")}>
                <CardTitle>Open the market</CardTitle>
                <CardBody>
                    <p>Tap anywhere on this card.</p>
                </CardBody>
            </Card>
        </div>
    ),
};

/** `render` turns an interactive card into a link. */
export const AsLink: Story = {
    render: () => (
        <div style={{width: 400}}>
            <Card interactive render={<a href="#markets" />}>
                <CardTitle>Markets</CardTitle>
                <CardBody>
                    <p>A card that navigates.</p>
                </CardBody>
            </Card>
        </div>
    ),
};

/** Bespoke cards from the base — the Figma "Simple Card" and "Call to Action" examples. */
export const Bespoke: Story = {
    render: () => (
        <div style={{display: "grid", gap: 24, width: 400}}>
            <Card>
                <CubeTransparentIcon size={48} weight="light" className="text-primary-action" />
                <CardTitle>Transparency</CardTitle>
            </Card>
            <Card interactive className="flex-row items-center">
                <div className="flex min-w-0 flex-1 flex-col">
                    <CardTitle className="header-sm-semibold">Complete Your Weekly Survey</CardTitle>
                    <span className="body-md text-text-tertiary">Week of 6/17 - 6/24</span>
                </div>
                <Button hierarchy="tertiary" size="sm" render={<span />}>
                    Go
                </Button>
            </Card>
            <Card>
                <CardCaption>Caption</CardCaption>
                <CardTitle>With a caption</CardTitle>
                <CardBody>
                    <p>The caption sits in the top-right corner.</p>
                </CardBody>
            </Card>
        </div>
    ),
};

/** Default, hover (static via `data-hover`) and disabled interactive cards. */
export const Matrix: Story = {
    parameters: {layout: "fullscreen"},
    render: () => (
        <div style={{display: "grid", gap: 24, padding: 24, gridTemplateColumns: "repeat(2, 400px)"}}>
            <Card>
                <CardTitle>Static</CardTitle>
                <CardBody>
                    {LINES.slice(0, 3).map((line, i) => (
                        <p key={i}>{line}</p>
                    ))}
                </CardBody>
            </Card>
            <Card interactive>
                <CardTitle>Interactive</CardTitle>
                <CardBody>
                    {LINES.slice(0, 3).map((line, i) => (
                        <p key={i}>{line}</p>
                    ))}
                </CardBody>
            </Card>
            <Card interactive {...({"data-hover": ""} as object)}>
                <CardTitle>Interactive · hover</CardTitle>
                <CardBody>
                    {LINES.slice(0, 3).map((line, i) => (
                        <p key={i}>{line}</p>
                    ))}
                </CardBody>
            </Card>
            <Card interactive disabled>
                <CardTitle>Interactive · disabled</CardTitle>
                <CardBody>
                    {LINES.slice(0, 3).map((line, i) => (
                        <p key={i}>{line}</p>
                    ))}
                </CardBody>
            </Card>
        </div>
    ),
};
