import {useState} from 'react'
import {CampfireIcon, ChartScatterIcon, CheckerboardIcon, CoatHangerIcon, DotsThreeVerticalIcon, SelectionAllIcon, TrashIcon} from '@phosphor-icons/react'
import {IconButton} from '../../../Components/UI/IconButton/IconButton'
import {Dropdown} from '../../../Components/UI/Selections/Dropdown'
import {Menu} from '../../../Components/UI/Selections/Menu'
import {MenuItem} from '../../../Components/UI/Selections/MenuItem'
import {Toggle} from '../../../Components/UI/Selections/Toggle'
import {GraphicBlock, PageSection} from '../../components/PageSection'
import {DemoCard, Example} from '../shared'

const OPTIONS = ['Abyssal grey', 'Phthalo green', 'Coastal aqua', 'Arctic cyan', 'Bioluminescent blue', 'Trench navy', 'Fathom purple', 'Anemone pink'].map((label) => ({value: label.toLowerCase().replace(/ /g, '-'), label}))

/** Components → Menus. Copy from Figma (3341:6641); Dropdown and Toggle are the Storybook siblings on the Selections page. */
export default function MenusContent() {
    const [last, setLast] = useState<string | null>(null)
    return (
        <>
            <PageSection>
                <p>Menus are a simple component, but can be opened from many different components and have a variety of actions or content within them. Every row is the same menu item: a label, an optional icon, and a hover, selected and destructive treatment.</p>
            </PageSection>

            <PageSection title="Menu Example">
                <p>This example features a menu coming out of an overflow button. Arrow keys move through the items, Enter picks one, Escape closes it.</p>
                <DemoCard contentClassName="items-center gap-xl">
                    <Menu trigger={<IconButton hierarchy="secondary" size="md" circle icon={DotsThreeVerticalIcon} aria-label="More actions" />}>
                        <MenuItem onSelect={() => setLast('Menu Item 1')}><span className="flex items-center gap-xs"><CheckerboardIcon size={20} />Menu Item 1</span></MenuItem>
                        <MenuItem onSelect={() => setLast('Menu Item 2')}><span className="flex items-center gap-xs"><CoatHangerIcon size={20} />Menu Item 2</span></MenuItem>
                        <MenuItem onSelect={() => setLast('Menu Item 3')}><span className="flex items-center gap-xs"><ChartScatterIcon size={20} />Menu Item 3</span></MenuItem>
                        <MenuItem onSelect={() => setLast('Menu Item 4')}><span className="flex items-center gap-xs"><CampfireIcon size={20} />Menu Item 4</span></MenuItem>
                        <MenuItem onSelect={() => setLast('Select all')}><span className="flex items-center gap-xs"><SelectionAllIcon size={20} />Select all</span></MenuItem>
                        <MenuItem onSelect={() => setLast('Delete')}><span className="flex items-center gap-xs text-status-error"><TrashIcon size={20} />Destructive Item</span></MenuItem>
                    </Menu>
                    <span className="body-lg text-text-tertiary">{last ? `picked: ${last}` : 'open the menu'}</span>
                </DemoCard>
            </PageSection>

            <PageSection title="Dropdowns">
                <p>A dropdown is a menu attached to a field: the trigger shows the choice, the popup holds the options. Add a search box when the list is long, or checkboxes when several can be chosen at once.</p>
                <DemoCard contentClassName="grid grid-cols-1 items-start gap-xl md:grid-cols-3">
                    <Dropdown label="Palette" placeholder="Pick a palette" options={OPTIONS} />
                    <Dropdown label="Palette (searchable)" placeholder="Search palettes" options={OPTIONS} searchable helper="Type to filter." />
                    <Dropdown label="Palettes (multiple)" placeholder="Pick several" options={OPTIONS} multiple />
                </DemoCard>
            </PageSection>

            <PageSection title="Toggle">
                <p>For a single on/off choice, a switch says it faster than a menu.</p>
                <DemoCard contentClassName="gap-xl">
                    <Example label="on"><Toggle defaultChecked label="Notifications" /></Example>
                    <Example label="off"><Toggle label="Autoplay" /></Example>
                    <Example label="large"><Toggle size="lg" defaultChecked label="Dark mode" /></Example>
                </DemoCard>
            </PageSection>
            <GraphicBlock />
        </>
    )
}
