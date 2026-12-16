import {type ReactNode, useEffect, useLayoutEffect, useRef, useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {expect, userEvent, waitFor} from 'storybook/test';
import {AnchorIcon, DiamondsFourIcon, PencilSimpleLineIcon, RocketLaunchIcon} from '@phosphor-icons/react';
import {SectionNav, SectionNavGroup, SectionNavItem} from './SectionNav';

/** A doc site's chapters. The last title is long on purpose: titles wrap, never cut short. */
const CHAPTERS = [
    {title: "Getting Started", icon: RocketLaunchIcon, pages: ["Install the Package", "Brands and Themes", "Density"]},
    {title: "Anchors", icon: AnchorIcon, pages: ["Colors", "Typography", "Spacing and Sizing"]},
    {title: "Components", icon: DiamondsFourIcon, pages: ["Buttons", "Navigation", "Tabs and Toolbars", "Menus"]},
    {title: "Writing for Products and the People Who Use Them", icon: PencilSimpleLineIcon, pages: ["Titles and Labels", "Messages"]},
];
const PAGES = CHAPTERS.flatMap((chapter) => chapter.pages);

/** One page's sections, for the outline. */
const SECTIONS = ["Overview", "When to Use", "Recommendations", "Content", "Accessibility", "Related"];
const slug = (text: string) => text.toLowerCase().replace(/[^a-z]+/g, "-");

// The page sits on elevation-0, as a doc site's reading column does.
const page = {padding: 24, background: "var(--dd-surface-elevation-0)"} as const;

type Args = {variant: "contents" | "outline"; generic: boolean; label?: string; showLabel?: boolean};

/** A doc site's contents, holding its own current page as an app's router would. */
function ContentsExample({generic = false, start = "Navigation"}: {generic?: boolean; start?: string}) {
    const [current, setCurrent] = useState(start);
    return (
        <div className="flex flex-col gap-density-md">
            <SectionNav generic={generic} style={{width: 260}}>
                {CHAPTERS.map((chapter) => (
                    <SectionNavGroup key={chapter.title} title={chapter.title} icon={chapter.icon}>
                        {chapter.pages.map((name) => (
                            <SectionNavItem
                                key={name}
                                href={`#${slug(name)}`}
                                active={current === name}
                                onClick={(event) => {
                                    event.preventDefault();
                                    setCurrent(name);
                                }}
                            >
                                {name}
                            </SectionNavItem>
                        ))}
                    </SectionNavGroup>
                ))}
            </SectionNav>
            {/* The reader moves on: when the next page is in a closed chapter, that chapter opens. */}
            <button
                type="button"
                className="self-start rounded-sm body-sm text-text-secondary underline hover:text-text-primary pressed:text-text-primary focus-visible:outline-2 focus-visible:outline-primary-ink"
                onClick={() => setCurrent(PAGES[(PAGES.indexOf(current) + 1) % PAGES.length])}
            >
                Next Page
            </button>
        </div>
    );
}

/**
 * A page and its "On This Page" outline with a scroll-spy. A click marks the section at once and holds the spy until
 * the scroll stops, so the mark doesn't walk through every section on the way (SectionNav.mdx, "Scroll-Spy").
 */
function OutlineExample({generic = false, contents = false}: {generic?: boolean; contents?: boolean}) {
    const scroller = useRef<HTMLDivElement>(null);
    const [current, setCurrent] = useState(SECTIONS[0]);
    const held = useRef(false);
    const idle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

    useEffect(() => {
        const box = scroller.current;
        if (!box) return;
        const read = () => {
            // The scroll a click started: wait for it to stop, then let the spy read again.
            if (held.current) {
                clearTimeout(idle.current);
                idle.current = setTimeout(() => (held.current = false), 120);
                return;
            }
            const line = box.getBoundingClientRect().top + 24;
            let found = SECTIONS[0];
            for (const name of SECTIONS) {
                const section = box.querySelector<HTMLElement>(`#${slug(name)}`);
                if (section && section.getBoundingClientRect().top <= line) found = name;
            }
            // At the very end, the last section is the one being read even if its top never reaches the line.
            if (box.scrollTop + box.clientHeight >= box.scrollHeight - 2) found = SECTIONS[SECTIONS.length - 1];
            setCurrent(found);
        };
        box.addEventListener("scroll", read, {passive: true});
        return () => {
            box.removeEventListener("scroll", read);
            clearTimeout(idle.current);
        };
    }, []);

    const go = (name: string) => (event: {preventDefault: () => void}) => {
        event.preventDefault();
        const box = scroller.current;
        const section = box?.querySelector<HTMLElement>(`#${slug(name)}`);
        if (!box || !section) return;
        setCurrent(name);
        held.current = true;
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        box.scrollTo({top: section.offsetTop, behavior: reduce ? "auto" : "smooth"});
        // If it can't scroll (already there), nothing would release the spy.
        clearTimeout(idle.current);
        idle.current = setTimeout(() => (held.current = false), 600);
    };

    return (
        <div className="flex items-start gap-3xl">
            {contents && (
                <div className="hidden shrink-0 lg:block">
                    <ContentsExample generic={generic} />
                </div>
            )}
            <div ref={scroller} className="relative h-[420px] min-w-0 max-w-[34rem] flex-1 overflow-y-auto pr-md" tabIndex={0} aria-label="Article">
                <h1 className="header-3xl-semibold text-text-primary">Navigation</h1>
                {SECTIONS.map((name) => (
                    <section key={name} id={slug(name)} className="flex flex-col gap-density-xs pt-density-xl">
                        <h2 className="header-xl-semibold text-text-primary">{name}</h2>
                        <p className="body-md text-text-secondary">
                            A paragraph of the guide, long enough that the page scrolls and the outline has somewhere to go. Each
                            section has a heading, and the outline lists them in order.
                        </p>
                        <p className="body-md text-text-secondary">
                            A second paragraph, so a section is taller than the line the spy reads at and the current one changes
                            as you read, not all at once.
                        </p>
                    </section>
                ))}
                <div className="h-[200px]" />
            </div>
            <SectionNav variant="outline" generic={generic} className="w-[11rem] shrink-0">
                {SECTIONS.map((name) => (
                    <SectionNavItem key={name} href={`#${slug(name)}`} active={current === name} onClick={go(name)}>
                        {name}
                    </SectionNavItem>
                ))}
            </SectionNav>
        </div>
    );
}

const meta: Meta<Args> = {
    title: "Components/Universal/Navigation/SectionNav",
    component: SectionNav as never,
    parameters: {layout: "fullscreen"},
    args: {variant: "contents", generic: false},
    argTypes: {
        variant: {control: "inline-radio", options: ["contents", "outline"]},
        generic: {control: "boolean"},
        label: {control: "text"},
        showLabel: {control: "boolean"},
    },
    render: (args) => (
        <div style={page}>
            {args.variant === "outline" ? (
                <SectionNav variant="outline" generic={args.generic} label={args.label} showLabel={args.showLabel} style={{width: 200}}>
                    {SECTIONS.map((name) => (
                        <SectionNavItem key={name} href={`#${slug(name)}`} active={name === "Recommendations"}>
                            {name}
                        </SectionNavItem>
                    ))}
                </SectionNav>
            ) : (
                <SectionNav generic={args.generic} label={args.label} showLabel={args.showLabel} style={{width: 260}}>
                    {CHAPTERS.map((chapter) => (
                        <SectionNavGroup key={chapter.title} title={chapter.title} icon={chapter.icon}>
                            {chapter.pages.map((name) => (
                                <SectionNavItem key={name} href={`#${slug(name)}`} active={name === "Navigation"}>
                                    {name}
                                </SectionNavItem>
                            ))}
                        </SectionNavGroup>
                    ))}
                </SectionNav>
            )}
        </div>
    ),
};

export default meta;

type Story = StoryObj<Args>;

/** Switch `variant` between a doc site's contents and a page's outline. */
export const Playground: Story = {};

/** Both variants in a page, as a handbook lays them out: the chapters on the left, this page's sections on the right. */
export const InAPage: Story = {
    render: () => (
        <div style={page}>
            <OutlineExample contents />
        </div>
    ),
};

/**
 * `contents`: the chapter holding the current page starts open, and its title reads `text-primary`. A click on a
 * chapter opens or closes it; a page shows as picked at once, as in every Drydock nav. "Next Page" walks the reader on:
 * moving into a closed chapter opens it, and chapters opened by hand stay open.
 */
export const Contents: Story = {
    render: () => (
        <div style={page}>
            <ContentsExample />
        </div>
    ),
    play: async ({canvas}) => {
        const nav = canvas.getByRole("navigation", {name: "Contents"});
        const trigger = (name: string) => canvas.getByRole("button", {name});
        await expect(nav).toBeVisible();
        await expect(trigger("Components"), "the chapter holding the current page starts open").toHaveAttribute("aria-expanded", "true");
        await expect(trigger("Anchors"), "the others start closed").toHaveAttribute("aria-expanded", "false");
        await expect(canvas.getByRole("link", {name: "Navigation"})).toHaveAttribute("aria-current", "page");
        // A closed chapter's links are hidden until the browser's Find matches one (`hidden="until-found"`).
        const hidden = nav.querySelector<HTMLElement>('a[href="#colors"]');
        await expect(hidden === null || !hidden.checkVisibility(), "a closed chapter's links can't be seen").toBe(true);

        // A chapter opens and closes from the keyboard (Base UI Collapsible).
        // The keyboard's ring draws (an `outline-none` once left it set but invisible).
        await userEvent.tab();
        await expect(document.activeElement).toBe(trigger("Getting Started"));
        await expect(getComputedStyle(trigger("Getting Started")).outlineStyle, "a chapter title's focus ring").toBe("solid");
        trigger("Anchors").focus();
        await userEvent.keyboard("{Enter}");
        await waitFor(() => expect(trigger("Anchors")).toHaveAttribute("aria-expanded", "true"));
        const colors = await canvas.findByRole("link", {name: "Colors"});

        await userEvent.tab();
        await expect(document.activeElement).toBe(colors);
        await expect(getComputedStyle(colors).outlineStyle, "a link's focus ring").toBe("solid");

        // A pick shows at once (data-active), and the page's own `aria-current` follows.
        await userEvent.click(colors);
        await expect(colors).toHaveAttribute("data-active");
        await waitFor(() => expect(colors).toHaveAttribute("aria-current", "page"));
        await expect(canvas.getByRole("link", {name: "Navigation"})).not.toHaveAttribute("aria-current");
        await expect(trigger("Components"), "a chapter stays open when the reader leaves it").toHaveAttribute("aria-expanded", "true");

        // The next page after Menus is in the closed last chapter.
        await userEvent.click(canvas.getByRole("link", {name: "Menus"}));
        await expect(trigger("Writing for Products and the People Who Use Them")).toHaveAttribute("aria-expanded", "false");
        await userEvent.click(canvas.getByRole("button", {name: "Next Page"}));
        await waitFor(() => expect(trigger("Writing for Products and the People Who Use Them"), "the reader moved into a closed chapter: it opens").toHaveAttribute("aria-expanded", "true"));
        await expect(canvas.getByRole("link", {name: "Titles and Labels"})).toHaveAttribute("aria-current", "page");
    },
};

/**
 * `outline`: "On This Page", the label shown above the list and naming the landmark. The current section is
 * `aria-current="location"` and keeps its weight, so the list never re-wraps as the reader scrolls. A click marks its
 * section at once and the page scrolls to it.
 */
export const OnThisPage: Story = {
    render: () => (
        <div style={page}>
            <OutlineExample />
        </div>
    ),
    play: async ({canvas}) => {
        const nav = canvas.getByRole("navigation", {name: "On This Page"});
        await expect(nav.querySelector("p"), "the label is shown").toHaveTextContent("On This Page");
        await expect(canvas.getByRole("link", {name: "Overview"})).toHaveAttribute("aria-current", "location");
        const accessibility = canvas.getByRole("link", {name: "Accessibility"});
        const weight = getComputedStyle(accessibility).fontWeight;
        await userEvent.click(accessibility);
        await expect(accessibility, "marked at once").toHaveAttribute("aria-current", "location");
        await expect(getComputedStyle(accessibility).fontWeight, "the current section keeps its weight").toBe(weight);
        const article = canvas.getByLabelText("Article");
        await waitFor(() => expect(article.scrollTop).toBeGreaterThan(100), {timeout: 2000});
        // Once the scroll stops, the spy reads again and agrees.
        await new Promise((resolve) => setTimeout(resolve, 900));
        await expect(accessibility).toHaveAttribute("aria-current", "location");
        await expect(canvas.getByRole("link", {name: "Overview"})).not.toHaveAttribute("aria-current");
    },
};

/** `generic`: the bar, the icons and the title fills in neutral, for internal tools and text-heavy pages. */
export const Generic: Story = {
    render: () => (
        <div style={page}>
            <OutlineExample generic contents />
        </div>
    ),
};

/** Marks a part of the exhibit as hovered or held, as the Pressed story does. */
function Mark({selector, attribute, children}: {selector: string; attribute: "data-hover" | "data-pressing"; children: ReactNode}) {
    const ref = useRef<HTMLDivElement>(null);
    useLayoutEffect(() => {
        ref.current?.querySelector(selector)?.setAttribute(attribute, "");
    });
    return <div ref={ref}>{children}</div>;
}

const STATE_LINKS = ["Current", "Hover", "Held", "Rest"] as const;
const linkState = (name: string) => (name === "Hover" ? {"data-hover": ""} : name === "Held" ? {"data-pressing": ""} : {});

/** Every state, tinted and generic, both variants: link rest, hover, held and current; a chapter's title at rest, hovered and held, open and closed. */
export const Matrix: Story = {
    render: () => (
        <div style={page} className="flex flex-wrap gap-5xl">
            {[false, true].map((generic) => (
                <div key={String(generic)} className="flex gap-3xl">
                    <div className="flex flex-col gap-density-sm">
                        <span className="body-xs-semibold text-text-secondary">{generic ? "Generic" : "Tinted"} · Contents</span>
                        <SectionNav generic={generic} label={generic ? "Contents, Generic" : "Contents, Tinted"} style={{width: 220}}>
                            <SectionNavGroup title="Current Chapter" icon={DiamondsFourIcon}>
                                {STATE_LINKS.map((name) => (
                                    <SectionNavItem key={name} href="#" active={name === "Current"} {...(linkState(name) as object)}>
                                        {name}
                                    </SectionNavItem>
                                ))}
                            </SectionNavGroup>
                            <Mark selector="button" attribute="data-hover">
                                <SectionNavGroup title="Hover" icon={AnchorIcon}>
                                    <SectionNavItem href="#">Colors</SectionNavItem>
                                </SectionNavGroup>
                            </Mark>
                            <Mark selector="button" attribute="data-pressing">
                                <SectionNavGroup title="Held" icon={RocketLaunchIcon}>
                                    <SectionNavItem href="#">Install</SectionNavItem>
                                </SectionNavGroup>
                            </Mark>
                            <SectionNavGroup title="Open, Not Current" icon={PencilSimpleLineIcon} defaultOpen>
                                <SectionNavItem href="#">Titles and Labels</SectionNavItem>
                            </SectionNavGroup>
                        </SectionNav>
                    </div>
                    <div className="flex flex-col gap-density-sm">
                        <span className="body-xs-semibold text-text-secondary">{generic ? "Generic" : "Tinted"} · Outline</span>
                        <SectionNav variant="outline" generic={generic} label={generic ? "On This Page, Generic" : "On This Page, Tinted"} style={{width: 160}}>
                            {STATE_LINKS.map((name) => (
                                <SectionNavItem key={name} href="#" active={name === "Current"} {...(linkState(name) as object)}>
                                    {name}
                                </SectionNavItem>
                            ))}
                        </SectionNav>
                    </div>
                </div>
            ))}
        </div>
    ),
};
