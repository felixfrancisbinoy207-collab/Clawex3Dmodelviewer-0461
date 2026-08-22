# Clawex 3D Viewer — Design Direction

## Concept
One purpose only: a full-bleed 3D stage for the Clawex robotic hand assembly (STL).
Zero chrome, zero marketing. The model is the interface. The logo is the only branding.

## Palette
Dark technical studio so the light-grey resin model and the green brand accent pop.

| Token | Value | Use |
|---|---|---|
| `--bg-deep` | `#0a0d0c` | page base |
| `--bg-glow` | `#16211c` | radial vignette center behind model |
| `--clawex-green` | `#3d8b2f` | accent: focus rings, loader, active control |
| `--clawex-green-soft` | `#6fbe4e` | hover/hint text accent |
| `--ink` | `#e8ece9` | primary text |
| `--ink-dim` | `rgba(232,236,233,0.45)` | hint text, labels |
| model | `#cfd6d2` metal, roughness 0.35, metalness 0.55 | mesh material |

## Typography
- Display/UI: **Poppins** (400/500/600), loaded from Google Fonts.
- Tracking: `+0.18em` uppercase for micro-labels and hints, small sizes (11–12px).
- No headings on screen — text exists only as quiet hints.

## Layout
- Viewer canvas is `100dvh`, absolutely full-bleed, no scroll.
- Logo: top-left, ~150px wide desktop / 110px mobile, transparent PNG, subtle drop shadow.
- Bottom-center: single-line interaction hint (drag / scroll / right-drag), fades out after first interaction.
- Bottom-right: tiny icon control cluster (reset view, auto-spin toggle, wireframe) — 36px ghost buttons, border `rgba(255,255,255,0.12)`, hover fills green at 12% opacity.

## Motion
- Page load: canvas fades in (600ms), logo and hint stagger in (+150ms, +300ms).
- Model: slow auto-rotate until the user grabs it, then hands over to the user permanently.
- Loader: thin green progress ring with percentage, centered.

## Lighting / Stage
- HDR-free: key directional light + fill + rim, plus soft environment preset ("city") for believable metal.
- Contact shadow disc under the model, low opacity, keeps it grounded without a visible floor.
- No grid, no axes, no gizmo clutter.

## Anti-patterns avoided
No cards, no navbar, no hero copy, no purple gradients, no Inter.
