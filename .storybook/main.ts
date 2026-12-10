import type {StorybookConfig} from '@storybook/react-vite';
import remarkGfm from 'remark-gfm';

const config: StorybookConfig = {
    "stories": [
        "../src/**/*.mdx",
        "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)",
        "../src/**/*.FoundationStories.@(js|jsx|mjs|ts|tsx)"
    ],
    "addons": [
        "@chromatic-com/storybook",
        "@storybook/addon-a11y",
        // GitHub-flavoured Markdown, so the usage guides' tables render as tables (without it MDX prints their
        // `| … |` rows as text; Tej, 2026-12-10: "Render the Tables").
        {
            name: "@storybook/addon-docs",
            options: {mdxPluginOptions: {mdxCompileOptions: {remarkPlugins: [remarkGfm]}}},
        },
        "@storybook/addon-onboarding"
    ],
    "framework": "@storybook/react-vite"
};
export default config;