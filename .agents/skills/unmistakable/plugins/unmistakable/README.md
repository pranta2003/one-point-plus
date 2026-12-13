# Unmistakable

Anti-slop frontend design, one graphic language for icons and micrographics, living HTML design systems and 1-page A4 brand books, production hardening, and Technical SEO + AI GEO (Generative Engine Optimization) for Claude Code.

Works across React, Next.js, Vue, Nuxt, SvelteKit, Astro, Angular, Solid, Web Components, Tailwind CSS, and plain HTML/CSS.

## What this plugin provides

- **Anti-slop frontend engineering:** Enforces Visitor Modes (`Persuade`, `Operate`, `Read`, `Experience`), a flat and honest depth model (no decorative gradients, neon glows, glassmorphism, heavy shadows, stock purple defaults, eyebrow pills, `50/50` split heroes, or invented social proof), and 2-family / 3-size typographic discipline.
- **One graphic language:** Defines a named motif inventory in `DESIGN.md` with one icon family, one stroke weight per size, at most 3 icon sizes, `currentColor` inheritance, and zero emoji icons or stock illustration packs.
- **Living design systems and 1-page A4 brand books:** Extracts verified colors, fonts, logos, and tokens from a URL, screenshot, or codebase into `PRODUCT.md`, `DESIGN.md`, `design/tokens.css`, a self-contained `design/design-system.html` specimen, and a print-calibrated single-page `design/brand-book-a4.html`.
- **Production hardening and accessibility:** Applies WCAG 2.2 AA semantics, Core Web Vitals floors (`LCP < 2.5s`, `INP < 200ms`, `CLS < 0.1`), `min-width: 0` overflow guards, `16px` mobile inputs, RTL logical properties, Arabic script fidelity, and pointer-gesture cancellation.
- **Technical SEO and AI GEO:** Builds initial-HTML truth, semantic landmarks, validated Schema.org JSON-LD (`@context`, `@graph`), answer-first citable passages, AI crawler access rules, sitemaps, and `llms.txt`.
- **57 deterministic review rules and 18 ship-readiness gates:** Evaluates UI code against rules `UNM-01` through `UNM-57`, a 24-point Audit Health Score across 6 dimensions, the 60-second slop review, and 18 production readiness checks.

## Commands

Invoke the skill as `/unmistakable <command> [target]`:

| Group | Commands |
|---|---|
| **System & Setup** | `init`, `system [ref]`, `document`, `extract [target]` |
| **Build & Steer** | `shape [feature]`, `build [target]`, `deslop [target]`, `graphics [target]`, `typeset`, `layout`, `colorize`, `animate`, `bolder`, `quieter`, `distill` |
| **Evaluate** | `audit [target]`, `critique [target]` |
| **Harden & Ship** | `harden [target]`, `optimize [target]`, `seo [target]`, `foundations [id]`, `polish [target]` |

## Optional offline CLI, SARIF, and GitHub Action

This plugin packages the full skill and all 7 reference playbooks for Claude Code without bundled executables. If you also want the optional offline static analyzer (JSON and SARIF 2.1.0 output for GitHub Code Scanning), the 18-gate CLI checker, the headless A4 PDF print helper, HTML starter templates, or the reusable GitHub Action (`AntonioCardenas/unmistakable@v1`), see the project repository:

- Repository and documentation: [github.com/AntonioCardenas/unmistakable](https://github.com/AntonioCardenas/unmistakable)
- Spanish documentation: [README.es.md](https://github.com/AntonioCardenas/unmistakable/blob/main/README.es.md)

## Privacy and data handling

This plugin is instructions only: one skill and seven Markdown reference files. It ships no scripts, executables, hooks, or MCP servers, and it runs nothing on its own.

- **Personal data:** none collected or stored. No account, analytics, or telemetry.
- **What it reads:** the UI files, screenshots, and URLs you point Claude at.
- **What it writes:** only the files a command names, inside your project: `PRODUCT.md`, `DESIGN.md`, `design/tokens.css`, `design/design-system.html`, `design/brand-book-a4.html`, and the UI files you ask Claude to edit.
- **What it fetches:** nothing on its own. When you give `/unmistakable system` a URL, Claude reads that page with its own web tools, under the permissions you have granted it. Generated design-system pages may link your brand's typefaces from a font host such as Google Fonts; you can self-host them instead.
- **Where data goes:** nowhere. The plugin sends none of your data to any service.

## License

MIT License. See [LICENSE](LICENSE).
