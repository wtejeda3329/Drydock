import {GraphicBlock, PageSection} from '../../components/PageSection'
import {cn} from '../../../lib/cn'
import {Token} from '../shared'

const SPECIMENS: {name: string; className: string; body: string; surface: string}[] = [
    {name: 'Body 2xl/Bold', className: 'body-2xl-bold', surface: 'bg-surface-primary-elevation-2', body: 'The above is an example of body text. The body type styles are intended to be used for smaller, less heavy use cases. The typeface chosen for the body type style should be easily readable at small sizes.'},
    {name: 'Header 2xl/Medium', className: 'header-2xl-medium', surface: 'bg-surface-primary-elevation-3', body: 'This is an example of header text. The header type styles are meant for headlines, sub-headlines, or shorter, more guided use cases. We recommend choosing a typeface with a little bit of character that suits the brand, but still highly readable as headers are skimmed over more often than they are read.'},
    {name: 'Display lg/Light', className: 'display-lg-light', surface: 'bg-surface-primary-elevation-4', body: 'This is an example of display text. The display typeface should be your most impactful typeface and only used for your biggest, boldest headlines. If a brand needs a typeface with a ton of character, this is a good opportunity to select that.'},
    {name: 'Accent md', className: 'accent-md', surface: 'bg-surface-primary-elevation-5', body: 'This is an example of accent text. Currently, the accent type style is the one style set that does not support multiple weights, though it does support the widest range of font sizes. The accent font should be used sparingly and should be reserved for moments an it’s expected to perform legibly for styles. We recommend keeping the accent style to a single line.'},
]

/** Anchors → Typography. Copy from Figma (3280:1926); the specimens set themselves in the live composite styles. */
export default function TypographyContent() {
    return (
        <>
            <PageSection>
                <ul className="flex list-disc flex-col gap-density-md pl-2xl">
                    <li>Drydock features four different type styles: <strong className="text-text-primary">Body, Header, Display, and Accent</strong>.</li>
                    <li>A different typeface can be decided for each of these, or you can choose the same typeface for multiple. Within each of these styles, are a variety of different sizes curated to fit the general usage of their respective title. Each style also has the full array of available weights.</li>
                    <li>
                        The naming convention for Drydock type styles is very simple: <Token>[style] [size] [weight]</Token>
                        <br />
                        e.g. Header 2xl/Medium → Space Grotesk, size: 32px, line height: 150%, weight: 500
                    </li>
                    <li>Drydock doesn’t use semantic names for type styles and is not strict about usage, giving designers agency to use the styles as they see fit. Because the type style system was built in a mathematical 4 point progression, as long as foundational rules of typography are followed, the system should work successfully.</li>
                    <li>Note: In addition to using a unique typeface for each style, most other type variables can be customized per each as well: font size, line height percentage, and font weight.</li>
                    <li>In code every style is one class — <Token>header-2xl-medium</Token>, <Token>body-lg</Token>, <Token>accent-md</Token> — that sets typeface, size, weight and a line height that follows the density setting, so text is never assembled by hand.</li>
                </ul>
            </PageSection>

            <PageSection title="The four styles">
                <div className="flex flex-col gap-density-lg">
                    {SPECIMENS.map((s) => (
                        <div key={s.name} className={cn('flex flex-col gap-density-md rounded-lg px-xl py-density-xl', s.surface)}>
                            <p className={cn(s.className, 'text-text-primary')}>{s.name}</p>
                            <p className="body-xl text-text-secondary">{s.body}</p>
                        </div>
                    ))}
                </div>
            </PageSection>
            <GraphicBlock />
        </>
    )
}
