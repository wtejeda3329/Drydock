import type {Meta, StoryObj} from '@storybook/react-vite';
import {CubeTransparentIcon} from '@phosphor-icons/react';
import {Button} from '../Button/Button';
import {Card, CardBody, CardCaption, CardTitle, tintedSurface, type SurfaceTint} from './Card';

const LINES = Array.from({length: 6}, () => "Put whatever content you want in here");

const meta: Meta<typeof Card> = {
    title: "Components/Universal/Card",
    component: Card,
    args: {
        interactive: false,
        elevated: true,
        tint: "brand",
    },
    argTypes: {
        interactive: {control: "boolean"},
        elevated: {control: "boolean"},
        tint: {control: "select", options: ["brand", "neutral"]},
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

/**
 * The SURFACE FAMILY, which is what `Modal`, `Drawer` and `Card` all draw
 * from so they cannot drift apart.
 *
 * `tintedSurface(tint, overlay)` answers one question: what fill does a panel
 * take, given whether it is the brand talking and whether it floats over a
 * scrim. Four answers, and they are all here.
 *
 * - **brand** — the glass: a 10 % primary tint over the subtle stroke.
 * - **brand + overlay** — an opaque `surface-elevation-1` base UNDER that
 *   tint. Without it the scrim bleeds through the 10 % glass and greys the
 *   panel in light mode.
 * - **neutral** — the same panel with the brand taken out: the fill loses the
 *   tint, the stroke goes neutral, and `bg-none` kills the gradient. Use it
 *   when the dialog is not the brand talking — a destructive confirm, a form.
 * - **neutral + overlay** — the neutral panel, opaque, over a scrim.
 *
 * ⚠️ `bg-none` matters as much as the colour: the tint is painted as a
 * gradient, so a background-color alone does not remove it.
 */
export const Surfaces: Story = {
    parameters: {layout: "fullscreen"},
    render: () => (
        <div style={{display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 24, padding: 24}}>
            {(["brand", "neutral"] as SurfaceTint[]).flatMap((tint) =>
                [false, true].map((overlay) => (
                    <section key={`${tint}-${overlay}`}>
                        <h2 className="header-md-semibold" style={{marginBottom: 12}}>
                            {tint}
                            {overlay ? " + overlay" : ""}
                        </h2>
                        <Card className={tintedSurface(tint, overlay)}>
                            <CardTitle>This is also a Headline</CardTitle>
                            <CardBody>
                                <p>{overlay ? "Opaque, for a panel over a scrim." : "Glass, for a panel on the page."}</p>
                            </CardBody>
                        </Card>
                    </section>
                )),
            )}
        </div>
    ),
};

/** `tint="neutral"`: the same card with the brand taken out of it, for anywhere the brand should not be speaking. */
export const Neutral: Story = {
    render: () => (
        <div style={{width: 400}}>
            <Card tint="neutral">
                <CardTitle>This is also a Headline</CardTitle>
                <CardBody>
                    <p>The same card with the brand taken out of it.</p>
                </CardBody>
            </Card>
        </div>
    ),
};

/**
 * Internal and text-heavy pages (help, docs, settings, admin consoles): `tint="neutral"` and `elevated={false}`, a
 * plain panel with no shadow or blur. The brand glass with Mist Shadow is for consumer pages.
 */
export const Flat: Story = {
    render: () => (
        <div style={{display: "grid", gridTemplateColumns: "repeat(2, 320px)", gap: 24}}>
            <Card tint="neutral" elevated={false}>
                <CardTitle>Servers</CardTitle>
                <CardBody>
                    <p>Neutral and flat, for a page that is mostly reading.</p>
                </CardBody>
            </Card>
            <Card tint="neutral" elevated={false} interactive>
                <CardTitle>Travel Routers</CardTitle>
                <CardBody>
                    <p>Interactive: the stroke and fill step up on hover.</p>
                </CardBody>
            </Card>
        </div>
    ),
};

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
                    <CardTitle className="header-xl-semibold">Complete Your Weekly Survey</CardTitle>
                    <span className="body-xs text-text-tertiary">Week of 6/17 - 6/24</span>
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
