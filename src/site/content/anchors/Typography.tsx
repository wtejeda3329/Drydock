import {PageSection} from '../../components/PageSection'
import {cn} from '../../../lib/cn'

/** Figma Frame 56553: one card per type style, stepping up the primary surface elevations. Label is the fifth set (added to Drydock after the design). Names on the type ladder (Tej, 2026-11-03). */
const SPECIMENS: {name: string; className: string; surface: string; body: string}[] = [
    {name: 'Body xl/Bold', className: 'body-xl-bold', surface: 'bg-surface-primary-elevation-2', body: 'The above is an example of body text. The body type styles are intended to be used for smaller, text heavy use cases. The typeface chosen for the body type style should be easily readable at small sizes.'},
    {name: 'Header 4xl/Medium', className: 'header-4xl-medium', surface: 'bg-surface-primary-elevation-3', body: 'This is an example of header text. The header type styles are meant for headlines, sub-headlines, or shorter, more graphic use cases. We recommend choosing a typeface with a little bit of character that suits the brand, but still highly readable as headers are generally used very often throughout a site/app.'},
    {name: 'Display 7xl/Light', className: 'display-7xl-light', surface: 'bg-surface-primary-elevation-4', body: 'This is an example of display text. The Display typeface should be your most impactful typeface and only used for your biggest, boldest headlines. If a brand needs a typeface with a ton of character, this is a great opportunity to inject that.'},
    {name: 'Accent 5xl', className: 'accent-5xl', surface: 'bg-surface-primary-elevation-5', body: 'This is an example of accent text. Currently, the accent type style is one of two style sets (with label) that do not support multiple weights, though it does support the widest range of font sizes by default. The accent font should be used sparingly and should emphasize brand moments as it’s expected to sacrifice legibility for style. We recommend having the accent font juxtapose your main fonts, e.g. if you use a sans-serif font as your header, a script or slab serif accent could be an interesting choice.'},
    {name: 'Label 2xl', className: 'label-2xl', surface: 'bg-surface-primary-elevation-5', body: 'This is an example of label text. Label styles set the header typeface at the brand’s own label weight and are reserved for controls — buttons, chips, tabs — so a brand’s controls share one voice no matter which header weights it uses elsewhere. Label sizes run from xs to 2xl on the same ladder as every other style.'},
]

/** Anchors → Typography. Figma screen 3280:1926 verbatim (one typo fixed), plus the Label set Drydock added since. */
export default function TypographyContent() {
    return (
        <>
            <PageSection>
                <ul className="flex list-disc flex-col gap-density-md pl-2xl">
                    <li>Drydock features five different type styles: <strong className="text-text-primary">Body, Header, Display, Accent, and Label</strong>.</li>
                    <li>A different typeface can be decided for body, header, display, and accent (label uses the header typeface), or you can choose the same typeface for multiple. Within each of these styles, are a variety of different sizes curated to fit the general usage of their respective title. Body, header, and display also come in a range of weights (four for body and header, six for display).</li>
                    <li>
                        The naming convention for Drydock type styles is very simple:
                        <br />
                        [style] [size] [weight]
                        <br />
                        e.g. Header 4xl/Medium → Space Grotesk, size: 32px, line height: 150%, weight: 500
                    </li>
                    <li>
                        Every style shares one size ladder, so a size means the same thing no matter which style you pick - md is 16px whether it’s
                        body, header, or label. The names start where Tailwind’s do (xs is 12px, sm is 14px, md is 16px) and keep counting
                        up to 11xl at 100px.
                    </li>
                    <li>
                        Display and accent typefaces can vary wildly from brand to brand, so those two styles are scaled per brand to fill the same
                        amount of space. A display headline takes up about the same room whether it’s set in a condensed face like Refrigerator
                        Deluxe or a wide one like Snowbell, which keeps a layout steady when you switch brands.
                    </li>
                    <li>Drydock doesn’t use semantic names for type styles and is not strict about usage, giving designers agency to use the styles as they see fit. Because the type style system was built on a mathematical size ladder, as long as foundational rules of typography are followed, the system should work successfully.</li>
                    <li>Note: In addition to using a unique typeface for each style, font weight can be customized per each as well, while line height percentages are set per brand and font sizes come from the shared ladder (display and accent times the brand’s factor).</li>
                </ul>
            </PageSection>

            <section className="mx-auto flex w-full max-w-[968px] flex-col gap-density-xl">
                {SPECIMENS.map((s) => (
                    <div key={s.name} className={cn('flex w-full items-center gap-density-md rounded-lg px-15xl py-density-5xl', s.surface)}>
                        <div className="flex min-w-0 flex-1 flex-col gap-density-md">
                            <p className={cn(s.className, 'whitespace-nowrap text-text-primary')}>{s.name}</p>
                            <p className="body-xl text-text-secondary">{s.body}</p>
                        </div>
                    </div>
                ))}
            </section>
        </>
    )
}
