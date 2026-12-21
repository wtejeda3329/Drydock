/** Each component page's usage guides, made from GUIDE_HUB and the guides' headings by vite.config.ts (usageGuides). */
declare module 'virtual:usage-guides' {
    export type UsageGuide = {slug: string; title: string}
    const guides: Record<string, UsageGuide[]>
    export default guides
}
