import {LayeredDBlock} from '../../components/LayeredDBlock'
import {PageSection} from '../../components/PageSection'

/**
 * Anchors → Design Tokens. Figma screen 3170:10289 is final: copy verbatim
 * (the density modes listed as the three real ones), the TLDR as plain
 * text, and the homepage's Layered D as the closing graphic.
 */
export default function TokensContent() {
    return (
        <>
            <PageSection title="4 Layer Model Design Token Structure">
                <ol className="flex list-decimal flex-col gap-density-5xl pl-2xl body-xl text-text-secondary">
                    <li>
                        <strong>Primitives:</strong> Tokens begin with simple numbers and colors. The numbers are generally in multiples of 4 to keep everything mathematically consistent and limit the number of primitives to choose from. The colors are a specially curated set of named palettes, each with 15 shades from extremely light to almost black.
                    </li>
                    <li>
                        <strong>Density & Breakpoint Layer:</strong> Density and breakpoint tokens use the primitive numbers to create sets of tokens to control spacing, hierarchy, typography size, line height, and corner radii.
                        <br />
                        <br />
                        The breakpoint tokens automate the size of elements from larger desktop views to smaller mobile views. This means that when the screen width hits a certain width, typography, spacing, and corner radii all reduce in size, while controls keep their heights. Currently, there is only a mobile breakpoint, but tablet and ultra-wide breakpoints will be added soon.
                        <br />
                        <br />
                        Density can be pre-determined for specific apps or pages within the code, individual components, or even by the user if you give them a control in the interface. Density currently has 3 modes:
                        <ul className="list-inside list-[lower-alpha] pl-2xl">
                            <li>Tight</li>
                            <li>Normal</li>
                            <li>Loose</li>
                        </ul>
                    </li>
                    <li>
                        <strong>Brand Layer:</strong> This is where the look and feel really starts to take shape. Each brand should have its own “mode”, where all colors and size tokens can be selected. The colors will pull from the primitive palette, while the size tokens will be pulled from the breakpoint layer. This is also where a brand could have multiple modes, i.e. if a “premium” mode for a brand uses a different color scheme than the base scheme.
                    </li>
                    <li>
                        <strong>Semantic Layer:</strong> This is the “surface” layer. These are the top-level tokens that are seen in the final interface. This layer also allows for a dark mode and light mode by pulling the colors from the brand tokens and the brand token color inversions, which all pull from the primitives.
                    </li>
                </ol>
                <div className="flex flex-col gap-density-lg pt-density-2xl">
                    <h2 className="header-4xl-bold text-text-primary">TLDR; You can see all of this in action right now by using the control panel at the top of the site</h2>
                    <p className="header-xl text-text-secondary">(or shrinking your screen width to see the breakpoint tokens take effect).</p>
                </div>
            </PageSection>
            <LayeredDBlock defaultExpanded />
        </>
    )
}
