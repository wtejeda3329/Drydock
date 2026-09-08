import {NavLink, useLocation} from 'react-router-dom'
import {useState} from 'react'
import {ISO_NAV_BG, ISO_NAV_ITEM_CLIP, ISO_NAV_ITEM_OVERLAP, ISO_NAV_LABELS} from '../Brand/IsoNav/IsoNavPaths'

const HOME_MAIN = ISO_NAV_LABELS.home
const ANCHORS_MAIN = ISO_NAV_LABELS.anchors
const COMPONENTS_MAIN = ISO_NAV_LABELS.components
const PLAYGROUND_MAIN = ISO_NAV_LABELS.playground
const NAV_BG = ISO_NAV_BG

const navItems = [
    { to: '/', label: 'Home', pathData: HOME_MAIN },
    { to: '/anchors', label: 'Anchors', pathData: ANCHORS_MAIN },
    { to: '/components', label: 'Components', pathData: COMPONENTS_MAIN },
    { to: '/playground', label: 'Playground', pathData: PLAYGROUND_MAIN },
]

interface NavItemProps {
    to: string
    label: string
    pathData: string
    isActive: boolean
}

function NavItemSvg({ to, label, pathData, isActive, isFirst }: NavItemProps & { isFirst: boolean }) {
    const [hovered, setHovered] = useState(false)

    const state = isActive ? 'active' : hovered ? 'hover' : 'default'

    return (
        <NavLink
            to={to}
            end={to === '/'}
            aria-label={label}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            className="block no-underline relative"
            style={{ marginTop: isFirst ? 0 : -ISO_NAV_ITEM_OVERLAP, clipPath: ISO_NAV_ITEM_CLIP }}
        >
            <svg viewBox="0 0 510 404" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', display: 'block' }}>
                {state !== 'default' && (
                    <path
                        d={NAV_BG}
                        style={{ fill: state === 'active'
                            ? 'var(--dd-surface-primary-elevation-4)'
                            : 'var(--dd-primary-action)' }}
                        opacity={state === 'active' ? 1 : 0.1}
                    />
                )}
                <path
                    d={pathData}
                    style={{ fill: state === 'default'
                        ? 'var(--dd-primary-action)'
                        : 'var(--dd-primary-contrast)' }}
                    opacity={state === 'default' ? 0.6 : 1}
                />
            </svg>
        </NavLink>
    )
}

interface IsoNavItemsProps {
    onNavigate?: () => void
}

export function IsoNavItems({ onNavigate }: IsoNavItemsProps) {
    void onNavigate // reserved for the mobile drawer; the desktop column has nothing to close
    const location = useLocation()

    return (
        <>
            {navItems.map(({ to, label, pathData }, i) => (
                <NavItemSvg
                    key={to}
                    to={to}
                    label={label}
                    pathData={pathData}
                    isActive={to === '/' ? location.pathname === '/' : location.pathname.startsWith(to)}
                    isFirst={i === 0}
                />
            ))}
        </>
    )
}
