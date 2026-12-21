# Contributing to Drydock

Thanks for taking a look. Bug reports, usage guide fixes, and small fixes to components are the most useful things right now. For anything bigger, open an issue first so we can agree on the shape of it before you build it.

## Before You Start

- **Bugs:** open a [bug report](https://github.com/wtejeda3329/Drydock/issues/new?template=bug_report.yml) with the component, brand, theme, and a way to reproduce it.
- **A new component or a change to one:** open a [component request](https://github.com/wtejeda3329/Drydock/issues/new?template=component_request.yml) first. Every component starts in Figma, so the design comes before the code.
- **Tokens:** colors, sizes, spacing, type, and shadows are exported from Figma variables and never edited by hand. `tokens/` and `generated/` are rebuilt from `figma-export/`, so a pull request that edits them directly can't be merged. Open an issue describing the change instead.
- **Security issues:** don't open an issue. See [SECURITY.md](SECURITY.md).

## Setting Up

The [Working on Drydock](README.md#working-on-drydock) section of the README covers installing, the site, Storybook, and the checks. The commercial typefaces aren't in the repository, so a few brands fall back to an open face on your machine. That's expected.

## How Components Are Built

`CLAUDE.md` holds the full rules. The short version:

- Interactive parts are built on [Base UI](https://base-ui.com), never Radix and never hand-rolled.
- Tokens only: no raw colors, pixel values, or hand-composed text styles. The ESLint plugin (`npm run lint`) catches most of these.
- Every clickable thing has hover, pressed, focus-visible, and disabled states.
- Y padding and gaps use density tokens, X padding uses spacing tokens.
- Icons come from Phosphor.
- A component ships with its Storybook stories and its usage guide (the `.mdx` beside it).

## Before You Open a Pull Request

```sh
npm run lint
npx tsc -b
npm test        # the Storybook tests in Chromium
```

- Keep a pull request to one change, and say what it fixes and how you checked it.
- For anything visible, add before and after screenshots, and say which brands, themes, and screen sizes you looked at.
- Add a line under `## Unreleased` in `CHANGELOG.md`.
- Don't bump the version or publish: releases are done by the maintainer.

## License

Drydock is [MIT licensed](LICENSE). By contributing, you agree your contribution is licensed under the same terms.
