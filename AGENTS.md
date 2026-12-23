# Portfolio

Personal portfolio website and blog built with Next.js 15 (App Router), native CSS, TypeScript, and MDX. Deployed on Vercel at jadenwatson.me.

## Stack

- **Framework:** Next.js 15 with App Router
- **Styling:** Native CSS with custom properties (no Tailwind)
- **Language:** TypeScript 5
- **Blog:** MDX via `next-mdx-remote/rsc` (server components) + `gray-matter` for frontmatter + `remark-gfm` for tables
- **Syntax highlighting:** `rehype-pretty-code` + `shiki` (theme: `github-dark`)
- **Font:** Geist Sans via `geist/font/sans`
- **RSS:** `rss` package, generated at build time via `scripts/generate-rss.mjs`
- **Deploy:** Vercel

## Commands

```bash
npm run dev      # Start dev server with Turbopack
npm run build    # Production build + RSS feed + sitemap
npx next start   # Serve the production build locally (`npm run start` expects an out/ folder that no longer exists)
npm run lint     # ESLint (next lint)
```

The `build` script chains three steps: `next build && node scripts/generate-rss.mjs && node scripts/generate-sitemap.mjs`. RSS and sitemap are written to `public/`.

## Structure

```
src/
  app/
    layout.tsx              # Root layout: fonts, metadata, menu bar, footer
    page.tsx                # Home, which is also the projects page (/projects redirects to /#work)
    not-found.tsx           # 404 with stars or birds
    globals.css             # Tokens, page layout, blog prose
    blog/                   # Blog list and posts. Linked in the menu bar once a post exists
  components/
    menu-bar.tsx            # Site navigation, drawn as a Mac menu bar with the three apps' icons in it
    hero.tsx                # The site's own "desktop", with one of the apps open
    mac/                    # Web ports of Mixy, Headroom and Cappuccino
      apps.tsx              # The list of apps, and which one is open
      mixy.tsx  headroom.tsx  headroom-data.ts  cappuccino.tsx  icons.tsx  mac.css
    demos/                  # The other projects' working demos, each with its own CSS
      yap.tsx               # Hold the key to talk
      notebook.tsx          # Theme picker, using the CLI's 16 real themes (notebook-themes.ts)
      app-icon.tsx          # App icon switcher, for a made-up app
      live-site.tsx         # A capture of a website that becomes the real one when pressed
    project-caption.tsx     # Name, description, link and stars under a demo
    star-count.tsx          # GitHub stars, hidden at zero
    starfield-message.tsx   # Shared by the 404 and an empty blog
    last-updated.tsx        # Commit hash link in the footer
    theme-provider.tsx      # Blocking <script> that sets the theme before first paint
    theme-toggle.tsx        # Dark/light toggle, saved in localStorage
    blog/                   # Post renderer and list
    ui/list-item.tsx        # Generic list item
  lib/
    projects.ts             # Every project's copy, link and icon
    contributions.ts        # Open source contributions
    github.ts               # Star counts from the GitHub API
    store.ts                # Small shared state, for apps shown in two places
    treemap.ts              # Headroom's treemap layout
    blog.ts                 # Reads content/blog/, parses frontmatter and reading time
    git.ts                  # Commit hash for the footer
scripts/                    # Write feed.xml and sitemap.xml after a build
content/blog/               # MDX posts
public/projects/            # Project icons and website captures
DESIGN.md                   # How the site looks and why
```

## Conventions

### Styling

- Native CSS only. All design tokens live in `src/app/globals.css` as CSS custom properties (`:root` and `.dark`).
- No Tailwind, no CSS-in-JS. Page layout lives in globals.css. Each demo has a stylesheet beside it.
- Semantic CSS custom properties (`--bg`, `--fg`, `--fg-muted`, `--border`, `--accent`, `--sky`) remap under the `.dark` class on `<html>`.

### Components

- All components use **named exports** (no default exports).
- File naming: **kebab-case** for files, **PascalCase** for component names.
- UI primitives live in `src/components/ui/`. Page-level sections live in `src/components/`.

### Dark Mode

- Theme is stored in `localStorage` under the key `"theme"` (`"dark"` or `"light"`).
- A blocking inline script in `<head>` (`ThemeScript`) reads the stored preference (falling back to `prefers-color-scheme`) and sets the `.dark` class before first paint to prevent FOUC.
- The `ThemeToggle` component toggles the class and persists the choice.

### Blog Post Workflow

1. Create a new `.mdx` file in `content/blog/` (filename becomes the URL slug).
2. Add required frontmatter: `title`, `date` (YYYY-MM-DD), `description`. Optional: `tags`.
3. Write content using standard MDX. Code blocks get syntax highlighting automatically via `rehype-pretty-code`. Tables work via `remark-gfm`.
4. All blog styling is handled by `.prose` in globals.css. The `mdx-components.tsx` file is empty.
5. Run `npm run build` to generate the site, RSS feed, and sitemap. The blog post appears at `/blog/<slug>`.

### Projects and demos

- Add a project's copy to `src/lib/projects.ts`, then place it in `src/app/page.tsx`.
- Show the product itself, working, not a screenshot of it. Match its real sizes, colors and behavior by reading its source.
- Use made-up sample data only: no real app lists, client names or customer data.
- Demos must work with mouse, touch and keyboard, and hold still for `prefers-reduced-motion`.
- Websites load only after someone presses "Use the live site". Refresh the captures in `public/projects/` when a site changes (2560x1600 desktop, 780x1280 phone).
- Give a Mac app a `url` in `mac/apps.tsx` only once its repository is public.

### SEO

- Root layout defines `metadataBase` (jadenwatson.me), OpenGraph tags, Twitter card, and robots directives.
- Each blog post generates its own OG metadata via `generateMetadata`.
- `robots.txt`, `sitemap.xml`, and `feed.xml` are served from the public directory.
- RSS feed is linked via `alternates.types` in the root layout metadata.
