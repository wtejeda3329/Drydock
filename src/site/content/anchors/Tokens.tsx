import {Callout, Principles} from '../shared'
import {GraphicBlock, PageSection} from '../../components/PageSection'

/** Anchors → Design Tokens. Copy from the Figma screen (3170:10289); the density list fixed to the three real modes. */
export default function TokensContent() {
    return (
        <>
            <PageSection title="4 Layer Model Design Token Structure">
                <Principles
                    items={[
                        {
                            title: "Primitives:",
                            body: "Tokens begin with simple numbers and colors. The numbers are generally in multiples of 4 to keep everything mathematically consistent and limit the number of primitives to choose from. The colors are a specially curated set of named palettes, each with 15 shades from extremely light to almost black.",
                        },
                        {
                            title: "Density & Breakpoint Layer:",
                            body: (
                                <>
                                    Density and breakpoint tokens use the primitive numbers to create sets of tokens to control spacing, hierarchy, typography size, and anything else size related.
                                    <br />
                                    <br />
                                    The breakpoint tokens automate the size of elements from larger desktop views to smaller mobile views. This means that when the screen width hits a certain width, all elements; typography, spacing, corner radii, all reduce in size. Currently, there is only a mobile breakpoint, but tablet and ultra-wide breakpoints will be added soon.
                                    <br />
                                    <br />
                                    Density can be pre-determined for specific apps or pages within the code, individual components, or even by the user if you give them a control in the interface. Density currently has 3 modes:
                                    <ul className="list-disc pl-2xl pt-density-xs">
                                        <li>Tight</li>
                                        <li>Normal</li>
                                        <li>Loose</li>
                                    </ul>
                                </>
                            ),
                        },
                        {
                            title: "Brand Layer:",
                            body: "This is where the look and feel really starts to take shape. Each brand should have its own “mode”, where all colors and size tokens can be selected. The colors will pull from the primitive palette, while the size tokens will be pulled from the density layer. This is also where a brand could have multiple modes, i.e. if a “premium” mode for a brand uses a different color scheme than the base scheme.",
                        },
                        {
                            title: "Semantic Layer:",
                            body: "This is the “surface” layer. These are the top-level tokens that are seen in the final interface. This layer also allows for a dark mode and light mode by pulling the colors from the brand tokens and the brand token color inversions, which all pull from the primitives.",
                        },
                    ]}
                />
                <Callout title="TLDR; You can see all of this in action right now by using the control panel at the top of the site">
                    (or shrinking your screen width to see the breakpoint tokens take effect).
                </Callout>
            </PageSection>
            <PageSection title="From Figma to code">
                <p>
                    The tokens live as variables in Figma and are exported from there. A build turns that export into CSS custom
                    properties, a Tailwind theme and a SwiftUI package — the same four layers, resolved per brand, theme and
                    density — so what a designer picks in Figma is exactly what ships.
                </p>
            </PageSection>
            <GraphicBlock />
        </>
    )
}
