import {usePageTitle} from '../components/usePageTitle'
import {useState} from 'react'
import {NavLink} from 'react-router-dom'
import {
    AnchorIcon,
    BoatIcon,
    CaretRightIcon,
    CheckerboardIcon,
    DiamondsFourIcon,
    FadersIcon,
    HandHeartIcon,
    PersonSimpleSkiIcon,
    WrenchIcon,
} from '@phosphor-icons/react'
import {Accordion} from '../../Components/UI/Accordion/Accordion'
import {Button} from '../../Components/UI/Button/Button'
import {DrydockLogo} from '../../Components/Brand/DrydockLogo'
import {DockStack} from '../../Components/DDWebsiteComponents/DockStack.tsx'
import {Wavider} from '../../Components/DDWebsiteComponents/Wavider.tsx'
import DrydockLayeredD from "../../Components/DDWebsiteComponents/DrydockLayeredD.tsx"
import {LayeredDGrid} from '../../Assets/images/LayeredD/LayeredDGrid.tsx'
import sailBlur from '../../Assets/images/jpegs and pngs/SailBlur.webp' // the 2917px PNG beside it is the source (16 MB); this is its 1600px WebP (385 KB)

export default function HomePage() {
    usePageTitle()
    const [layeredDExpanded, setLayeredDExpanded] = useState(false)
    const [openAccordion, setOpenAccordion] = useState<number | null>(null)

    return (
        <div className="pt-density-md pbe-density-23xl px-md md:pr-4xl md:pl-md flex flex-col gap-density-22xl">

            {/*Hero*/}
            <header
                className="flex items-center justify-center bg-surface-primary-elevation-2 px-3xl py-density-21xl rounded-xl max-h-[80vh]">
                <div className="flex flex-col justify-center items-center gap-density-12xl">
                    {/* "Design System" sits over the logo's bottom third (Tej, 2026-11-03), at any width: the wrapper is as wide as
                        the logo (it sizes to it; a fixed-width box couldn't shrink on a phone), so a % margin (measured against
                        the width) scales with it. The wordmark is 900 × 212, so a third of
                        its height is 7.85 % of its width; the 0.1em is the script's own room above its ink. */}
                    <div className="flex flex-col items-center">
                        <DrydockLogo className="mx-auto w-[900px] max-w-full text-primary-contrast"/>
                        <h1 className="accent-11xl -mt-[calc(7.85%+0.1em)] text-center text-primary-action">Design System</h1>
                    </div>
                    <div className="flex flex-col items-center gap-density-3xl">
                        <h2 className="header-5xl flex flex-col md:flex-row justify-center items-center text-text-secondary gap-3xs md:gap-md">Build
                            Apps that
                            <span className="text-primary-contrast accent-5xl">Stand Out</span>
                        </h2>
                        <p className="body-2xl flex flex-col text-center text-text-secondary max-w-[600px] items-baseline gap-md">
                            A design system optimized to manage completely different brands from one set of design
                            tokens.
                        </p>
                        <Button size="md" pill leadingIcon={WrenchIcon} render={<NavLink to="/playground" />}>
                            Build Your Own Brand
                        </Button>
                    </div>
                </div>
            </header>

            {/*Brand Architecture / Layered D*/}
            <section
                className="hidden lg:flex flex-auto flex-col gap-density-7xl py-density-7xl px-md lg:px-13xl items-start">
                <h2 className="display-7xl-bold flex flex-col text-left text-text-secondary items-baseline gap-md">
                    Multi-Brand Design System Architecture
                </h2>
                <div
                    className="relative z-0 w-full flex flex-col min-h-[50vh] justify-center items-center rounded-2xl bg-surface-primary-elevation-2 overflow-hidden">
                    {/* Grid background */}
                    <div
                        className="flex flex-col absolute inset-0 w-full max-w-full max-h-full items-center justify-center opacity-20">
                        <LayeredDGrid
                            className="h-[90%]"/>
                    </div>


                    {/* Content layer */}
                    <div className="relative flex items-center justify-center py-density-7xl px-xl">
                        <DrydockLayeredD expanded={layeredDExpanded}
                                         onToggle={() => setLayeredDExpanded(!layeredDExpanded)}/>
                    </div>
                </div>
            </section>

            {/*Accordions*/}
            <section className="flex flex-auto flex-col gap-density-7xl px-md lg:px-13xl items-start">
                <h2
                    className="display-7xl-bold flex flex-col text-center text-text-secondary items-baseline gap-md">
                    Design Principles
                </h2>


                <div className="flex flex-col flex-auto w-full gap-density-xl">
                    <Accordion icon={HandHeartIcon} title="Depth & Character" isOpen={openAccordion === 0}
                               onToggle={() => setOpenAccordion(openAccordion === 0 ? null : 0)} elevation={2}>
                        <p className="mb-density-md">Like all things cosmetic, the trends seen in digital interfaces
                            have experienced constant change over the years. These trends are often shaped by
                            technology. As user experience matured and interfaces became simpler and more intuitive as
                            flat design took over, something was lost along the way; <strong>character.</strong></p>
                        <p>Now, in the age of AI, it's easier than ever to design a user interface, though many end up
                            looking more or less the same. Drydock aims to break the mold and encourages expression and
                            playfulness within the UI.</p>
                    </Accordion>
                    <Accordion icon={PersonSimpleSkiIcon} title="Heightened Interactivity & Motion"
                               isOpen={openAccordion === 1}
                               onToggle={() => setOpenAccordion(openAccordion === 1 ? null : 1)} elevation={3}>
                        <p>Interactions should feel alive. From micro-animations to transitions between states, motion
                            is a first-class design consideration that reinforces brand personality and guides the
                            user.</p>
                    </Accordion>
                    <Accordion icon={FadersIcon} title="Brand Flexibility & Customization"
                               isOpen={openAccordion === 2}
                               onToggle={() => setOpenAccordion(openAccordion === 2 ? null : 2)} elevation={4}>
                        <p className="mb-density-md">Drydock was originally built with the purpose of being able to
                            quickly spin-up a new brand or
                            product, but as the brands using Drydock grew, Drydock needed to evolve to be able to handle
                            each brand’s unique voice without making them share any elements that would be off-brand.
                        </p>
                        <p>
                            Drydock is now a very robust and expansive token system, allowing brands to customize nearly
                            anything they need to just by adding a new brand to the existing token structure and
                            selecting the desired tokens to create the desired look and feel. Of course, each brand will
                            need its own unique components and elements, though Drydock provides a base set of universal
                            components a brand can start with. Even still, the one thing that ties all Drydock brands
                            together, is the token system. </p>
                    </Accordion>
                    <Accordion icon={CheckerboardIcon} title="Novelty without Compromising Established Mental Models"
                               isOpen={openAccordion === 3}
                               onToggle={() => setOpenAccordion(openAccordion === 3 ? null : 3)} elevation={5}>
                        <p className="mb-density-md">Let’s keep things interesting. There is so much you can do with a
                            UI component - really -
                            there are endless possibilities. So why do most components behave pretty much the same? The
                            answer is because people tend to think ‘if it ain’t broke, don’t fix it.’ But if that’s the
                            case, where does innovation come in? How is your UI supposed to stand out and
                            be <strong>memorable </strong>
                            for a user?
                        </p>
                        <p>
                            Drydock tackles this by exploring new patterns in areas that won’t negatively affect the
                            user. Think corner radius transitions, 3D UI elements, novel loading animations, things that
                            might pleasantly surprise the user, but not force them to learn something new.</p>
                    </Accordion>
                </div>
            </section>

            {/*Drydock Metaphor + picture*/}
            <section className="flex flex-col md:flex-row gap-md">
                <div
                    className="flex flex-1 rounded-lg px-7xl py-density-7xl gap-density-xl bg-surface-primary-elevation-2 w-full flex-col justify-center text-left text-text-secondary items-baseline">
                    <h2 className="display-7xl-bold text-left text-text-secondary items-baseline ">
                        The Drydock Metaphor
                    </h2>
                    <p className="body-2xl text-text-secondary">
                        A drydock is a place for ships to be maintained, repaired, and improved
                        <br></br>
                        <br></br>
                        In the Drydock Design System, each brand is a ship, each with their own unique set of needs, but
                        at their core, built and maintained with a common set of materials.
                    </p>

                </div>
                <div
                    className="flex content-center relative items-center justify-center gap-md flex-1 rounded-lg bg-surface-primary-elevation-2 w-full flex-col text-left text-text-secondary">
                    <img src={sailBlur} alt="Sail blur" className="rounded-lg"/>
                    <div className="absolute invisible md:visible -top-density-2xl right-8xl w-[235px]">
                        <div className="relative">
                            <LayeredDGrid fill="var(--dd-text-primary)"/>
                            <LayeredDGrid fill="var(--dd-primary-contrast)" className="absolute inset-0 blur-xs"/>
                        </div>
                    </div>
                    <DockStack fill="var(--dd-unchanging-white)"
                               className="absolute invisible md:visible top-density-12xl left-4xl w-[7px]"/>
                    <div className="absolute invisible md:visible bottom-[80px] -left-8xl w-[222px]">
                        <div className="relative">
                            <Wavider fill="var(--dd-text-primary)"/>
                            <Wavider fill="var(--dd-primary-contrast)" className="absolute inset-0 blur-xs"/>
                        </div>
                    </div>
                </div>
            </section>

            {/*Bento box area*/}
            <section className="flex flex-col md:flex-row gap-md">
                <div className="flex flex-col flex-4 gap-xl">
                    <NavLink
                        to="/anchors"
                        className="relative overflow-hidden bg-surface-primary-elevation-2 rounded-lg px-5xl py-density-15xl flex flex-4 items-center gap-md no-underline text-text-primary group">
                        <div
                            className="absolute inset-0 rounded-lg bg-surface-transparent-primary-action-10 opacity-0 group-hover:opacity-100 transition delay-75 duration-300"/>
                        <div className="flex flex-col md:flex-row gap-md">
                            <AnchorIcon size={60} weight="regular" className="text-text-primary shrink-0"/>
                            <div className="flex flex-col gap-density-xs">
                                <h3 className="display-6xl-semibold text-text-primary">Anchors</h3>
                                <p className="body-xl text-text-secondary">
                                    Anchors are what hold each brand down. Without these, the brands would stray too far
                                    and
                                    lose the efficiency that comes with a design system.
                                </p>
                            </div>
                        </div>
                        <CaretRightIcon size={40}
                                        className="text-text-primary shrink-0"/>
                    </NavLink>

                    <NavLink
                        to="/components"
                        className="relative overflow-hidden bg-surface-primary-elevation-3 rounded-lg px-5xl py-density-15xl flex flex-4 items-center gap-md no-underline text-text-primary group">
                        <div
                            className="absolute inset-0 rounded-lg bg-surface-transparent-primary-action-10 opacity-0 group-hover:opacity-100 transition delay-75 duration-300"/>
                        <div className="flex flex-col md:flex-row gap-md">
                            <DiamondsFourIcon size={60} weight="regular" className="text-text-primary shrink-0"/>
                            <div className="flex flex-col gap-density-xs">
                                <h3 className="display-6xl-semibold text-text-primary">Components</h3>
                                <p className="body-xl text-text-secondary">
                                    Components are the common reusable elements that make up an interface such as
                                    buttons, cards, tabs, etc.
                                </p>
                                <p className="body-xl text-text-secondary">
                                    Although any brands that use Drydock can customize their own components, we have a
                                    universal set to use as starting points.
                                </p>
                            </div>
                        </div>
                        <CaretRightIcon size={40}
                                        className="text-text-primary shrink-0"/>
                    </NavLink>
                </div>


                <NavLink
                    to="/playground"
                    className="flex-2 relative overflow-hidden bg-surface-primary-elevation-4 rounded-lg px-5xl py-density-15xl flex items-center gap-md no-underline text-text-primary group">
                    <div
                        className="absolute inset-0 rounded-lg bg-surface-transparent-primary-action-10 opacity-0 group-hover:opacity-100 transition delay-75 duration-300"/>
                    <div className="flex flex-col gap-md">
                        <BoatIcon size={60} weight="regular" className="text-text-primary shrink-0"/>
                        <div className="flex flex-col gap-density-xs">
                            <h3 className="display-6xl-semibold text-text-primary">Drydock Design System Builder</h3>
                            <p className="body-xl text-text-secondary">
                                Build your own brand and generate usable design tokens in the Drydock Design System
                                Builder.
                            </p>
                        </div>
                    </div>

                    <CaretRightIcon size={40}
                                    className="text-text-primary shrink-0"/>
                </NavLink>
            </section>

        </div>
    )
}
