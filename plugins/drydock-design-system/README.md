# Drydock Design System Plugin

This plugin adds one agent skill: it teaches Claude Code to build UI with [Drydock](https://drydock.design), a multi-brand design system for React 19. With it, Claude reads the installed package's `drydock.json` index and each component's usage guide before it writes a screen, so it uses Drydock's real tokens, text styles, and components instead of guessing at them. It covers the web (React on Base UI and Tailwind v4) and DrydockKit for SwiftUI.

The skill is instructions only. It has no hooks, commands, servers, or scripts, and it sends nothing anywhere.

## Install

```
/plugin marketplace add wtejeda3329/Drydock
/plugin install drydock-design-system@drydock
```

The skill expects a project that uses Drydock (`npm install drydock-design-system`). The [README](https://github.com/wtejeda3329/Drydock#readme) covers installing the package, and [drydock.design/docs](https://drydock.design/docs) has every component's usage guide.

## License

MIT. See [LICENSE](LICENSE).
