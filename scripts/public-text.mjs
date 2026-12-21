/**
 * Text the public reads (drydock.design's llms files and guide pages, GitHub Releases) without the maintainer's working
 * notes. Moved out of scripts/prerender-site.mjs (2026-12-19) so scripts/github-release.mjs strips the same notes.
 */
// The working notes in the sources (who ruled and when: "(Tej, 2026-11-03)", "Tej picked …") are for the repo, not for a
// model reading the docs: a note that only names and dates goes, one that says more keeps what it says, and the name
// left in a sentence becomes "the maintainer".
const DATES = String.raw`\d{4}-\d{2}-\d{2}(?:\s+and\s+\d{4}-\d{2}-\d{2})?`
export const public_ = (md) => md
    .replace(new RegExp(String.raw` ?\(Tej,?\s+${DATES}(?:,\s+"[^"]*")?\)`, 'g'), '')
    .replace(new RegExp(String.raw`\(Tej,?\s+${DATES}(?:[;,:]|\s—)\s+`, 'g'), '(')
    .replace(new RegExp(String.raw`;\s+Tej,?\s+${DATES}\)`, 'g'), ')')
    .replace(new RegExp(String.raw` ?Flagged to Tej\s+${DATES}\.`, 'g'), '')
    .replace(/(^|[.!?:]\**\s+|\n\s*(?:[-*]\s+)?|\*\*)Tej('s)?\b/g, (_, before, s) => `${before}The maintainer${s ?? ''}`)
    .replace(/\bTej('s)?\b/g, (_, s) => `the maintainer${s ?? ''}`)
