import {useEffect, useState} from 'react'
import {NavLink, Outlet} from 'react-router-dom'
import {
    AnchorIcon,
    DiamondsFourIcon,
    HouseIcon,
    ListIcon,
    MoonIcon,
    SlidersHorizontalIcon,
    SunIcon,
    XIcon,
} from '@phosphor-icons/react'
import {IsoColumnSvg} from '../Components/Brand/IsoColumnSvg'
import {IsoNavItems} from '../Components/DDWebsiteComponents/IsoNavItems.tsx'

const brands = ['combjelly', 'lyfeboat', 'swaytide', 'drydock', 'deadbyte', 'dd-mono-sharp'] as const
const densities = ['tight', 'normal', 'loose'] as const

type Brand = (typeof brands)[number]
type Theme = 'light' | 'dark'
type Density = (typeof densities)[number]

const brandLabels: Record<Brand, string> = {
    combjelly: 'CJ',
    lyfeboat: 'LB',
    swaytide: 'ST',
    drydock: 'DD',
    deadbyte: 'DB',
    'dd-mono-sharp': 'MS',
}

const navItems = [
    {to: '/', label: 'Home', icon: HouseIcon},
    {to: '/anchors', label: 'Anchors', icon: AnchorIcon},
    {to: '/components', label: 'Components', icon: DiamondsFourIcon},
    {to: '/playground', label: 'Playground', icon: SlidersHorizontalIcon},
]

export default function Layout() {
    const [brand, setBrand] = useState<Brand>('drydock')
    const [theme, setTheme] = useState<Theme>('dark')
    const [density, setDensity] = useState<Density>('normal')
    const [mobileNav, setMobileNav] = useState(false)

    useEffect(() => {
        document.documentElement.setAttribute('data-brand', brand)
        document.documentElement.setAttribute('data-theme', theme)
        document.documentElement.setAttribute('data-density', density)
    }, [brand, theme, density])

    return (
        <div
            data-brand={brand}
            data-theme={theme}
            data-density={density}
            className="min-h-screen bg-surface-primary-elevation-1 text-text-primary transition-colors duration-300"
        >
            {/* ── top bar (wireframe) ─────────────────────────────── */}
            <header
                className="fixed top-0 left-0 right-0 z-40 h-[100px] flex items-center justify-between px-lg bg-surface-elevation-0 border-b border-stroke-subtle">
                <div className="flex items-center gap-sm">
                    <button
                        className="lg:hidden cursor-pointer p-2xs text-text-secondary"
                        onClick={() => setMobileNav(!mobileNav)}
                    >
                        {mobileNav ? <XIcon size={20}/> : <ListIcon size={20}/>}
                    </button>
                </div>

                <div className="flex items-center gap-xs">
                    {/* brand dots */}
                    <div className="hidden md:flex items-center gap-3xs">
                        {brands.map((b) => (
                            <button
                                key={b}
                                onClick={() => setBrand(b)}
                                title={b}
                                className={`w-[40px] h-[40px] rounded-sm cursor-pointer transition-all duration-200 flex items-center justify-center body-xs-bold ${
                                    brand === b
                                        ? 'bg-primary-action text-text-on-primary'
                                        : 'bg-surface-elevation-2 text-text-tertiary hover:bg-surface-elevation-3'
                                }`}
                            >
                                {brandLabels[b]}
                            </button>
                        ))}
                    </div>

                    {/* density */}
                    <div className="hidden sm:flex items-center gap-3xs ml-xs">
                        {densities.map((d) => (
                            <button
                                key={d}
                                onClick={() => setDensity(d)}
                                className={`h-[40px] px-sm rounded-sm cursor-pointer transition-all duration-200 body-xs-medium ${
                                    density === d
                                        ? 'bg-primary-action text-text-on-primary'
                                        : 'bg-surface-elevation-2 text-text-tertiary hover:bg-surface-elevation-3'
                                }`}
                            >
                                {d[0].toUpperCase()}
                            </button>
                        ))}
                    </div>

                    {/* theme toggle */}
                    <button
                        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                        className="cursor-pointer w-[40px] h-[40px] rounded-sm bg-surface-elevation-2 text-text-secondary hover:text-text-primary hover:bg-surface-elevation-3 transition-colors flex items-center justify-center ml-xs"
                    >
                        {theme === 'dark' ? <SunIcon size={18}/> : <MoonIcon size={18}/>}
                    </button>
                </div>
            </header>

            {/* ── isometric sidebar (desktop only) ────────────────── */}
            <aside className="fixed top-0 left-0 bottom-0 w-[400px] z-50 overflow-visible pointer-events-none hidden lg:block">
                <div className="relative w-full h-full">
                    {/* Shadow beneath the column */}
                    <svg
                        className="absolute left-[24px] w-[287px]"
                        style={{top: 'calc(95vh - 24px - 80px)', filter: 'blur(26px)'}}
                        viewBox="0 0 287 163"
                        fill="none"
                    >
                        <path opacity="0.2"
                              d="M287 27.8602L237.405 55.9828L49.4708 162.561L0 134.37L237.515 0L287 27.8602Z"
                              fill="#0B0C0E"/>
                    </svg>

                    {/* Isometric column */}
                    <IsoColumnSvg
                        className="absolute left-[24px] w-[268px]"
                        style={{top: 24}}
                        bottomOffsetVh={5}
                        topBarHeight={24}
                    />

                    {/* Interactive nav items */}
                    <div
                        className="absolute pointer-events-auto"
                        style={{
                            left: 24 + 44,
                            width: 213,
                            top: 234,
                        }}
                    >
                        <IsoNavItems onNavigate={() => setMobileNav(false)}/>
                    </div>
                </div>
            </aside>

            {/* ── mobile nav drawer ───────────────────────────────── */}
            <aside
                className={`fixed top-[100px] left-0 bottom-0 w-[280px] z-50 bg-surface-elevation-1 border-r border-stroke-subtle transition-transform duration-300 lg:hidden ${
                    mobileNav ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                <nav className="flex flex-col gap-density-xs p-md">
                    {navItems.map(({to, label, icon: Icon}) => (
                        <NavLink
                            key={to}
                            to={to}
                            onClick={() => setMobileNav(false)}
                            className={({isActive}) =>
                                `flex items-center gap-sm px-md py-sm rounded-sm body-lg-medium no-underline transition-colors duration-200 ${
                                    isActive
                                        ? 'text-primary-action bg-primary-action/10'
                                        : 'text-text-secondary hover:text-text-primary hover:bg-surface-elevation-2'
                                }`
                            }
                            end={to === '/'}
                        >
                            <Icon size={20} weight="regular"/>
                            {label}
                        </NavLink>
                    ))}
                </nav>

                {/* Mobile brand picker */}
                <div className="md:hidden p-md border-t border-stroke-subtle mt-density-sm">
                    <div className="body-xs-semibold text-text-tertiary mb-density-xs px-md">Brand</div>
                    <div className="flex flex-wrap gap-2xs px-md">
                        {brands.map((b) => (
                            <button
                                key={b}
                                onClick={() => setBrand(b)}
                                className={`body-sm-medium px-sm py-xs rounded-sm cursor-pointer transition-colors ${
                                    brand === b
                                        ? 'bg-primary-action text-text-on-primary'
                                        : 'bg-surface-elevation-2 text-text-tertiary'
                                }`}
                            >
                                {brandLabels[b]}
                            </button>
                        ))}
                    </div>
                </div>
            </aside>

            {/* ── mobile overlay ───────────────────────────────────── */}
            {mobileNav && (
                <div
                    className="fixed inset-0 z-30 bg-black/40 lg:hidden"
                    onClick={() => setMobileNav(false)}
                />
            )}

            {/* ── content ──────────────────────────────────────────── */}
            <main className="pt-[100px] lg:pl-[312px] min-h-screen">
                <Outlet context={{brand, theme, density}}/>
            </main>
        </div>
    )
}
