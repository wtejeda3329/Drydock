import type { Meta, StoryObj } from "@storybook/react-vite";

interface StyleRow {
    label: string;
    className: string;
}

interface StyleGroup {
    name: string;
    rows: StyleRow[];
}

const displayStyles: StyleGroup[] = [
    { name: "Display 2xl", rows: [
        { label: "Light", className: "display-2xl-light" },
        { label: "Regular", className: "display-2xl" },
        { label: "Medium", className: "display-2xl-medium" },
        { label: "Semibold", className: "display-2xl-semibold" },
        { label: "Bold", className: "display-2xl-bold" },
        { label: "ExtraBold", className: "display-2xl-extrabold" },
    ]},
    { name: "Display xl", rows: [
        { label: "Light", className: "display-xl-light" },
        { label: "Regular", className: "display-xl" },
        { label: "Medium", className: "display-xl-medium" },
        { label: "Semibold", className: "display-xl-semibold" },
        { label: "Bold", className: "display-xl-bold" },
        { label: "ExtraBold", className: "display-xl-extrabold" },
    ]},
    { name: "Display lg", rows: [
        { label: "Light", className: "display-lg-light" },
        { label: "Regular", className: "display-lg" },
        { label: "Medium", className: "display-lg-medium" },
        { label: "Semibold", className: "display-lg-semibold" },
        { label: "Bold", className: "display-lg-bold" },
        { label: "ExtraBold", className: "display-lg-extrabold" },
    ]},
    { name: "Display md", rows: [
        { label: "Light", className: "display-md-light" },
        { label: "Regular", className: "display-md" },
        { label: "Medium", className: "display-md-medium" },
        { label: "Semibold", className: "display-md-semibold" },
        { label: "Bold", className: "display-md-bold" },
        { label: "ExtraBold", className: "display-md-extrabold" },
    ]},
    { name: "Display sm", rows: [
        { label: "Light", className: "display-sm-light" },
        { label: "Regular", className: "display-sm" },
        { label: "Medium", className: "display-sm-medium" },
        { label: "Semibold", className: "display-sm-semibold" },
        { label: "Bold", className: "display-sm-bold" },
        { label: "ExtraBold", className: "display-sm-extrabold" },
    ]},
];

const headerStyles: StyleGroup[] = [
    { name: "Header 4xl", rows: [
        { label: "Regular", className: "header-4xl" },
        { label: "Medium", className: "header-4xl-medium" },
        { label: "Semibold", className: "header-4xl-semibold" },
        { label: "Bold", className: "header-4xl-bold" },
    ]},
    { name: "Header 3xl", rows: [
        { label: "Regular", className: "header-3xl" },
        { label: "Medium", className: "header-3xl-medium" },
        { label: "Semibold", className: "header-3xl-semibold" },
        { label: "Bold", className: "header-3xl-bold" },
    ]},
    { name: "Header 2xl", rows: [
        { label: "Regular", className: "header-2xl" },
        { label: "Medium", className: "header-2xl-medium" },
        { label: "Semibold", className: "header-2xl-semibold" },
        { label: "Bold", className: "header-2xl-bold" },
    ]},
    { name: "Header xl", rows: [
        { label: "Regular", className: "header-xl" },
        { label: "Medium", className: "header-xl-medium" },
        { label: "Semibold", className: "header-xl-semibold" },
        { label: "Bold", className: "header-xl-bold" },
    ]},
    { name: "Header lg", rows: [
        { label: "Regular", className: "header-lg" },
        { label: "Medium", className: "header-lg-medium" },
        { label: "Semibold", className: "header-lg-semibold" },
        { label: "Bold", className: "header-lg-bold" },
    ]},
    { name: "Header md", rows: [
        { label: "Regular", className: "header-md" },
        { label: "Medium", className: "header-md-medium" },
        { label: "Semibold", className: "header-md-semibold" },
        { label: "Bold", className: "header-md-bold" },
    ]},
    { name: "Header sm", rows: [
        { label: "Regular", className: "header-sm" },
        { label: "Medium", className: "header-sm-medium" },
        { label: "Semibold", className: "header-sm-semibold" },
        { label: "Bold", className: "header-sm-bold" },
    ]},
];

const bodyStyles: StyleGroup[] = [
    { name: "Body xl", rows: [
        { label: "Regular", className: "body-xl" },
        { label: "Medium", className: "body-xl-medium" },
        { label: "Semibold", className: "body-xl-semibold" },
        { label: "Bold", className: "body-xl-bold" },
    ]},
    { name: "Body lg", rows: [
        { label: "Regular", className: "body-lg" },
        { label: "Medium", className: "body-lg-medium" },
        { label: "Semibold", className: "body-lg-semibold" },
        { label: "Bold", className: "body-lg-bold" },
    ]},
    { name: "Body md", rows: [
        { label: "Regular", className: "body-md" },
        { label: "Medium", className: "body-md-medium" },
        { label: "Semibold", className: "body-md-semibold" },
        { label: "Bold", className: "body-md-bold" },
    ]},
    { name: "Body sm", rows: [
        { label: "Regular", className: "body-sm" },
        { label: "Medium", className: "body-sm-medium" },
        { label: "Semibold", className: "body-sm-semibold" },
        { label: "Bold", className: "body-sm-bold" },
    ]},
    { name: "Body xs", rows: [
        { label: "Regular", className: "body-xs" },
        { label: "Medium", className: "body-xs-medium" },
        { label: "Semibold", className: "body-xs-semibold" },
        { label: "Bold", className: "body-xs-bold" },
    ]},
];

function StyleSection({ title, groups }: { title: string; groups: StyleGroup[] }) {
    return (
        <section style={{ marginBottom: 64 }}>
            <h2 className="header-xl-bold" style={{ marginBottom: 24, opacity: 0.5 }}>{title}</h2>
            {groups.map((group) => (
                <div key={group.name} style={{ marginBottom: 40 }}>
                    <div className="body-lg text-text-tertiary" style={{ marginBottom: 8 }}>{group.name}</div>
                    {group.rows.map((row) => (
                        <div key={row.className} style={{ marginBottom: 4 }}>
                            <span className={row.className}>Ag</span>
                            <span className="body-lg text-text-tertiary" style={{ marginLeft: 12 }}>
                                {row.label} &middot; {row.className}
                            </span>
                        </div>
                    ))}
                </div>
            ))}
        </section>
    );
}

function TypographyPage() {
    return (
        <div>
            <h1 className="display-xl-bold" style={{ marginBottom: 8 }}>Typography</h1>
            <p className="body-xl" style={{ opacity: 0.5, marginBottom: 64 }}>
                Use the toolbar above to switch brand and theme.
            </p>
            <div className="gradient-brand" style={{ height: 4, borderRadius: 9999, marginBottom: 64 }} />
            <StyleSection title="Display" groups={displayStyles} />
            <StyleSection title="Header" groups={headerStyles} />
            <StyleSection title="Body" groups={bodyStyles} />
        </div>
    );
}

const meta: Meta = {
    title: "Anchors/Typography",
    parameters: {
        layout: "fullscreen",
    },
};

export default meta;

type Story = StoryObj;

export const AllStyles: Story = {
    render: () => <TypographyPage />,
};

export const Display: Story = {
    render: () => (
        <div style={{ padding: 24 }}>
            <StyleSection title="Display" groups={displayStyles} />
        </div>
    ),
};

export const Header: Story = {
    render: () => (
        <div style={{ padding: 24 }}>
            <StyleSection title="Header" groups={headerStyles} />
        </div>
    ),
};

export const Body: Story = {
    render: () => (
        <div style={{ padding: 24 }}>
            <StyleSection title="Body" groups={bodyStyles} />
        </div>
    ),
};
