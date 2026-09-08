import {WaviderSmall} from "../../Components/DDWebsiteComponents/Wavider-Small.tsx";
import {AnchorIcon, PaletteIcon, StackIcon, TextAaIcon, SmileyIcon} from "@phosphor-icons/react"
import {ToolTabBar} from "../../Components/UI/Tabs/ToolTabBar"
import {ToolTab} from "../../Components/UI/Tabs/ToolTab"

export default function AnchorsPage() {
    return (
        <div
            className="pbe-density-23xl px-md md:pr-4xl justify-center items-left md:pl-md flex flex-col">

            <div
                className="md:self-start sticky bg-surface-primary-elevation-1 md:bg-surface-transparent-10/0 py-density-md top-[100px]">
                {/* Placeholder until the Anchors page template lands — the old TabBar component is gone. */}
                <ToolTabBar defaultValue="tokens" labels="always" size="md" aria-label="Anchors">
                    <ToolTab value="tokens" icon={AnchorIcon}>Tokens</ToolTab>
                    <ToolTab value="colors" icon={PaletteIcon}>Colors</ToolTab>
                    <ToolTab value="typography" icon={TextAaIcon}>Typography</ToolTab>
                    <ToolTab value="elevation" icon={StackIcon}>Elevation</ToolTab>
                    <ToolTab value="icons" icon={SmileyIcon}>Icons</ToolTab>
                </ToolTabBar>
            </div>

            <div
                className="justify-center items-center flex flex-col pt-density-3xl gap-density-22xl">
                {/*Header*/}
                <header
                    className="flex items-center justify-center bg-surface-primary-elevation-2 px-3xl py-density-xl rounded-xl">
                    <div>
                        <div className="flex flex-row justify-center items-center gap-md">
                            <div className="flex flex-col flex-1 items-left gap-density-xl">
                                <h1 className="display-2xl-bold text-left text-text-primary-action">Design Tokens</h1>
                                <p className="header-xl text-left text-text-secondary">Design tokens define what makes
                                    up
                                    each and every component within an interface. They start within the Figma designs
                                    and
                                    the very same tokens are used in final code.
                                    These tokens allow for a dynamic design system that makes it easy to change the
                                    brand,
                                    content density, size of responsive elements, and light/dark mode without additional
                                    effort.</p>
                            </div>
                            <div className="flex flex-1">test</div>
                        </div>
                    </div>
                </header>

                <WaviderSmall fill="var(--dd-text-primary)" className="w-[100px]"/>

                {/*Info*/}
                <div className="flex flex-col gap-density-5xl max-w-[1200px] px-22xl">
                    <h1 className="header-xl-bold">4 Layer Model Design Token Structure</h1>
                    <ol className="flex pl-2xl flex-col text-text-secondary body-3xl list-decimal items-center justify-center gap-density-5xl">
                        <li><strong>Primitives:</strong> Tokens begin with simple numbers and colors. The numbers are
                            generally in multiples of 4 to keep everything mathematically consistent and limit the
                            number of
                            primitives to choose from. The colors are a specially curated set of named palettes, each
                            with
                            15 shades from extremely light to almost black.
                        </li>
                        <li><strong>Density & Breakpoint Layer:</strong> Density and breakpoint tokens use the primitive
                            numbers to create sets of tokens to control spacing, hierarchy, typography size, and
                            anything
                            else size related.
                            <br></br>
                            <br></br>
                            The breakpoint tokens automate the size of elements from larger desktop views to smaller
                            mobile
                            views. This means that when the screen width hits a certain width, all elements; typography,
                            spacing, corner radii, all reduce in size. Currently, there is only a mobile breakpoint, but
                            tablet and ultra-wide breakpoints will be added soon.
                            <br></br>
                            <br></br>
                            Density can be pre-determined for specific
                            apps or pages within the code, individual components, or even by the user if you give them a
                            control in the interface. Density currently has 3 modes:
                            <br></br>
                            <ul className="list-disc list-inside pl-2xl">
                                <li>Tight</li>
                                <li>Tight</li>
                                <li>Tight</li>
                            </ul>
                        </li>
                        <li><strong>Brand Layer:</strong> This is where the look and feel really starts to take shape.
                            Each
                            brand should have
                            its own “mode”, where all colors and size tokens can be selected. The colors will pull from
                            the
                            primitive palette, while the size tokens will be pulled from the density layer. This is also
                            where a brand could have multiple modes, i.e. if a “premium” mode for a brand uses a
                            different
                            color scheme than the base scheme.
                        </li>
                        <li><strong>Semantic Layer:</strong> This is the “surface” layer. These are the top-level tokens
                            that are seen in the
                            final interface. This layer also allows for a dark mode and light mode by pulling the colors
                            from the brand tokens and the brand token color inversions, which all pull from the
                            primitives.
                        </li>
                    </ol>
                    <div className="flex flex-col gap-density-lg">
                        <h2 className="header-2xl-bold pt-2xl">TLDR; You can see all of this in action right now by
                            using the
                            control panel at the top of
                            the
                            site</h2>
                        <p className="text-text-secondary header-md">(or shrinking your screen width to see the
                            breakpoint tokens
                            take effect).</p>
                    </div>
                </div>

                {/*Layered D*/}
                <div>Layered D</div>
            </div>
        </div>
    )
}
