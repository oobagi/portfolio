# Design System

> Clean minimalism with Geist Sans. Achromatic palette + blue accent. Narrow column, generous whitespace. The site reads like well-typeset prose.

## Font

**Geist Sans** is the only font. Loaded via `geist/font/sans` as `--font-geist-sans`, mapped to `--font-sans` in the theme.

## Typography

The intro and bio share one size, from 20px on phones to 24px on desktop. Section labels use `--fg-muted`. The default body size is 18px.

Icons scale with the adjacent text. Navigation and inline project marks use 1.1em. Stars and external arrows use 0.85em.

## Colors

Fully achromatic with one accent color for links.

### Light

| Token | Value | Usage |
|-------|-------|-------|
| `--bg` | `#ffffff` | Page background |
| `--bg-secondary` | `#fafafa` | Code blocks, secondary surfaces |
| `--fg` | `#0a0a0a` | Primary text |
| `--fg-muted` | `#737373` | Secondary text, labels, meta |
| `--border` | `#e5e5e5` | Separators, borders |
| `--accent` | `#2563eb` | Links, focus rings |
| `--mark-bg` | `#f5f5f5` | Inline code background |

### Dark

| Token | Value | Usage |
|-------|-------|-------|
| `--bg` | `#0a0a0a` | Page background |
| `--bg-secondary` | `#141414` | Code blocks, secondary surfaces |
| `--fg` | `#fafafa` | Primary text |
| `--fg-muted` | `#a3a3a3` | Secondary text, labels, meta |
| `--border` | `#262626` | Separators, borders |
| `--accent` | `#3b82f6` | Links, focus rings |
| `--mark-bg` | `#1a1a1a` | Inline code background |

## Layout

| Property | Value |
|----------|-------|
| Reading column | Up to 912px |
| Site padding | 26–48px top and bottom, 20–52px sides |
| Section gap | 40–64px |

## Components

### Tagline Nav
Flowing prose paragraph: avatar + name link + description + icon/link pairs for projects, thoughts, resume. Icons and labels are wrapped in `nowrap` spans to prevent splitting across lines.

### Footer
Centered: theme toggle, GitHub + Email links, last commit hash link.

### Home Page
Short paragraphs use the tagline style. Project links include icons and show screenshots on hover or keyboard focus.

### Projects Page
Eight tiles of one size sit in a two-column grid inside the reading column. Websites and Mac apps alternate. Every tile holds a working copy of the product that can be used with mouse, touch or keyboard. Each copy keeps its product's own colors and type. The two ask boxes send their placeholder when they're empty, so nobody has to think of something to type. The name sits on the left under each tile and the description on the right. Side projects and contributions use the same pattern as full-width rows with a thin line between them. On phones the tiles stack and descriptions sit under the names. Only positive GitHub star counts appear. Cursor previews stay off this page.

### Blog
Post list with empty state text. Post page: title, date + reading time, `.prose` wrapper for MDX content.

### 404
The 404 and empty blog share a centered message with a few birds in light mode and ASCII stars in dark mode. The sky scrolls at 8% of the page speed. The pointer only changes brightness. Reduced motion keeps the sky still.

## Prose/Blog Styles

- Links: underlined with `--accent` color, 2px thickness
- Bold: font-weight 600
- Code blocks: `--bg-secondary` background, 12px border-radius, 1px border
- Inline code: `--mark-bg` background, 4px border-radius
- Blockquotes: 3px left border, `--fg-muted` color, 20px padding-left
- Tables: full width, `--border` bottom on cells, 2px border on thead
- Horizontal rules: 1px `--border`, 48px margin
- Headings (h2): border-bottom separator

## Underlines

All underlines sitewide are 2px thick, including hover states, tagline links, and prose links.

## Dark Mode

`.dark` class on `<html>` + localStorage. Blocking `<script>` in `<head>` prevents FOUC. Semantic CSS variables remap under `.dark`.

## Accessibility

- All text meets WCAG AA contrast ratios
- `focus-visible` ring on all interactive elements (2px solid, accent color)
- Semantic HTML throughout (nav, article, header, footer)
