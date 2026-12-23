# Design

The site shows Jaden's products by letting people use them. The page itself stays quiet so the products carry the color.

## Idea

The three Mac apps live in the menu bar, so the site has one. It is the navigation, it stays at the top, and its icons open working copies of the apps. The hero is the desktop behind it. Below that, every project is a demo first and a caption second.

## Type

Geist Sans for the page and Geist Mono for code. The Mac apps use the system font, as they do on a Mac.

| Token | Size | Used for |
|-------|------|----------|
| `--text-hero` | 34 to 60px | The headline |
| `--text-title` | 22 to 26px | Intro and project names |
| `--text-body` | 17px | Everything else |
| `--text-small` | 14px | Menu bar and window bars |

Running text is weight 500. Letter spacing stays at its default and nothing is set in capitals.

## Color

Tokens are in `src/app/globals.css`, and `.dark` on `<html>` remaps them. `--sky` is the only color the site owns: pale blue with birds by day, navy with stars at night. Any other color comes from a product.

## Layout

- Up to 1360px wide. Projects take a full row (websites) or half a row (everything else).
- Below 1024px everything stacks, and the hero's app list becomes a row of tabs above the panel.
- Demos sit in a rounded stage, and websites in a plain window with their address on it. Captions have no box.

## Demos

- Sizes, colors, wording and behavior come from the product's source.
- Nothing moves until it is touched, apart from readings that change in the real app.
- Pressing a website swaps its capture for the real site, at the same size, so nothing shifts.
- Panels hang from their own icon. Escape or a click elsewhere closes one opened from the menu bar.

## Blog

`.prose` styles posts: 720px wide, underlined links, code in `github-dark`. The menu bar links to the blog once a post exists.

## Accessibility

- Every control has a visible focus ring and works from the keyboard. Dials, faders and the cup are sliders that follow the arrow keys.
- Status is always written out, never shown by color alone.
- `prefers-reduced-motion` stops the animation.
