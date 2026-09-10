import isoColumnSvgSrc from '../../Components/Brand/IsoColumnSvg.tsx?raw'
import logoPathsSrc from '../../Components/Brand/logoPaths.ts?raw'
import isoNavPathsSrc from '../../Components/Brand/IsoNav/IsoNavPaths.ts?raw'
import isoNavItemsSrc from '../../Components/DDWebsiteComponents/IsoNavItems.tsx?raw'
import isoNavigationSvgSrc from '../../Components/DDWebsiteComponents/IsoNavigationSvg.tsx?raw'
import {makeZip} from '../builder/zip'

/**
 * The prize for clearing the Navigation game: everything needed to put Drydock's isometric navigation in a Drydock
 * project, zipped in the browser from the live source files (so it never drifts from the site):
 *
 *   IsoNavigation/IsoColumnSvg.tsx       the column that spans the viewport (it measures the window)
 *   IsoNavigation/IsoNavItems.tsx        the four nav items — isometric labels with hover / active states
 *   IsoNavigation/IsoNavPaths.ts         the label + background vector paths (Home, Anchors, Components, Playground)
 *   IsoNavigation/logoPaths.ts           the Drydock mark on the column
 *   IsoNavigation/IsoNavigationSvg.tsx   the static column, for previews and print
 *   IsoNavigation/Example.tsx            how the site mounts it (the fixed left column on desktop)
 *   README.md                            install steps, requirements, the tokens it uses, how to add items
 */
const README = `# Drydock — Isometric Navigation

You unlocked it by dodging the cargo. This is the site's isometric navigation, packaged straight from the source it runs on.

## What's inside

| File | What it is |
|---|---|
| \`IsoNavigation/IsoColumnSvg.tsx\` | The isometric column that spans the viewport (it measures the window height and stretches the shaft) |
| \`IsoNavigation/IsoNavItems.tsx\` | The four navigation items — isometric labels with default / hover / active states |
| \`IsoNavigation/IsoNavPaths.ts\` | The vector paths for the labels and the item background |
| \`IsoNavigation/logoPaths.ts\` | The Drydock mark that sits on the column |
| \`IsoNavigation/IsoNavigationSvg.tsx\` | A static version of the whole column (279×955), for previews |
| \`IsoNavigation/Example.tsx\` | How drydock.design mounts it: a fixed 400px column on the left, desktop only |

## Requirements

- A Drydock project: the components color themselves with Drydock tokens (\`--dd-surface-primary-elevation-1/3/4\`, \`--dd-primary-action\`, \`--dd-primary-contrast\`, \`--dd-surface-elevation-0\`), so they follow whatever brand, theme and density the page is set to.
- React 18+ and \`react-router-dom\` (the items are \`NavLink\`s). Using another router? Swap \`NavLink\` for your link component in \`IsoNavItems.tsx\`; the rest is plain SVG.
- Tailwind is not required — the only classes used are a few utilities you can replace with inline styles.

## Install

1. Copy the \`IsoNavigation/\` folder into your project's components.
2. Mount it once, in your layout, the way \`Example.tsx\` does: the column (\`IsoColumnSvg\`) and the items (\`IsoNavItems\`) inside a fixed, left-anchored \`aside\`.
3. Point the items at your routes in \`IsoNavItems.tsx\` (\`navItems\`).

## Adding or renaming an item

The labels are vectors, not live text, so they keep their isometric extrusion. To add one: draw the label in Figma in the same isometric style (or duplicate an existing one and edit the text before flattening), export it as SVG, and paste its path into \`ISO_NAV_LABELS\` in \`IsoNavPaths.ts\`. The item background (\`ISO_NAV_BG\`) and the clip / overlap constants are shared by every item.

## License

Part of Drydock (drydock.design). Use it in your Drydock projects; keep this notice with the files.
`

const EXAMPLE = `import {IsoColumnSvg} from './IsoColumnSvg'
import {IsoNavItems} from './IsoNavItems'

/**
 * How drydock.design mounts the isometric navigation: a fixed 400px column on the left, desktop only (lg and up), with
 * the shadow under the column, the column itself and the items laid over it. The numbers are the column's own
 * geometry (a 268px-wide column, the items start 234px down and 44px in).
 */
export function IsoNavigationAside() {
    return (
        <aside className="pointer-events-none fixed top-0 bottom-0 left-0 z-50 hidden w-[400px] overflow-visible lg:block">
            <div className="relative h-full w-full">
                <svg className="absolute left-[24px] w-[287px]" style={{top: 'calc(95vh - 24px - 80px)', filter: 'blur(26px)'}} viewBox="0 0 287 163" fill="none" aria-hidden>
                    <path opacity="0.2" d="M287 27.8602L237.405 55.9828L49.4708 162.561L0 134.37L237.515 0L287 27.8602Z" fill="var(--dd-surface-elevation-0)" />
                </svg>
                <IsoColumnSvg className="absolute left-[24px] w-[268px]" style={{top: 24}} bottomOffsetVh={5} topBarHeight={24} />
                <div className="pointer-events-auto absolute" style={{left: 24 + 44, width: 213, top: 234}}>
                    <IsoNavItems />
                </div>
            </div>
        </aside>
    )
}
`

export function buildIsoNavPackage(): Blob {
    return makeZip([
        {name: 'README.md', data: README},
        {name: 'IsoNavigation/IsoColumnSvg.tsx', data: isoColumnSvgSrc},
        {name: 'IsoNavigation/logoPaths.ts', data: logoPathsSrc},
        // the site keeps the paths one folder over; in the package they sit beside the items
        {name: 'IsoNavigation/IsoNavItems.tsx', data: isoNavItemsSrc.replace("'../Brand/IsoNav/IsoNavPaths'", "'./IsoNavPaths'")},
        {name: 'IsoNavigation/IsoNavPaths.ts', data: isoNavPathsSrc},
        {name: 'IsoNavigation/IsoNavigationSvg.tsx', data: isoNavigationSvgSrc},
        {name: 'IsoNavigation/Example.tsx', data: EXAMPLE},
    ])
}

export function downloadIsoNavPackage() {
    const blob = buildIsoNavPackage()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'drydock-isometric-navigation.zip'
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
}
