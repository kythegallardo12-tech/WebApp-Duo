# StockFlow design system: Shelf Tag

Calm, exact, printed: a well-run stockroom. Started from the UI UX Pro Max recommendation for
"Inventory & Stock Management" (flat style, no gradients or decorative shadows, 150–200 ms motion,
density 7, motion 2). Its slate-and-green palette was replaced by navy blue at the owner's request,
and its typography match (a Victorian serif) was rejected as off-topic.

| Where | What |
| --- | --- |
| `src/styles/tokens.css` | Every token, both themes, and the Tailwind theme built from them |
| `src/styles/base.css` | Element defaults, focus, reduced motion |
| `src/styles/components.css` | Component classes |
| `src/styles/shell.css` | Page, top bar, bottom bar, landing sections |
| `src/ui/` | React primitives |
| `client-tests/contrast.test.js` | Fails when a colour pair drops below WCAG AA in either theme |

## References

1. **Shelf labels:** a big condensed number, a small code, hard edges (`ShelfTag`, `.figure`).
2. **Stock ledger cards:** a heavy rule, then ruled rows with a running balance (`.ledger`, `.table-wrap`, `.figures`).
3. **Packing slips:** clear sections and one obvious next step (`OrderDetails`, `PageHead` actions).

## Colour

Use tokens, never hex values, in components. Tailwind's own palette is cleared, so `bg-blue-500` does not exist.

| Token | Use | Light | Dark |
| --- | --- | --- | --- |
| `--bg` | Page | `#f3f5f9` | `#0a0e1a` |
| `--surface` | Sheets, panels, shelf tags | `#fcfdff` | `#111827` |
| `--raised` | Inputs, menus, toasts | `#ffffff` | `#1a2236` |
| `--sunken` | Photo wells, disabled fields | `#e4e9f1` | `#070a13` |
| `--text` / `--muted` | Text / secondary text | `#0f172a` / `#506079` | `#f1f5f9` / `#9dabc1` |
| `--border` / `--border-strong` | Rules / edges | `#d3dae6` / `#aab6c9` | `#253049` / `#3c4a68` |
| `--control` | Input and button borders (3:1) | `#74839b` | `#72819c` |
| `--accent` / `--on-accent` | Primary action | `#1e4fb8` / `#ffffff` | `#6ea8fe` / `#07122b` |
| `--masthead` | Top bar, landing hero, sign-in panel | `#10204a` | `#0d1733` |
| `--success`, `--warning`, `--error`, `--info` | Meaning, each with a `-soft` ground | | |

- Healthy stock stays neutral. Amber and red appear only where something needs attention.
- Status never depends on colour: order status fills steps, stock bars carry a minimum tick, tags carry words.
- Dark is designed, not inverted: deep navy, lighter layers instead of shadows, a lighter accent with dark text on it.

## Type

| Role | Face | Notes |
| --- | --- | --- |
| Display: `h1`–`h3`, `.figure` | Archivo, 78% width, 700 | Condensed, so numbers fit where a label would |
| Body | IBM Plex Sans | 16px, 1.55 |
| Codes: SKUs, order numbers, counts | IBM Plex Mono | |

Scale (rem): `xs` .75, `sm` .875, `base` 1, `lg` 1.1875, `xl` 1.4375, `2xl` 1.75, `3xl` 2.375, `4xl` 3.25, `5xl` 4.75.
Fonts are self-hosted (the server's security policy allows only our own origin).

## Space, shape, depth, motion

- **Space:** Tailwind's 4px scale. 16px inside a group, 24–32px between groups, 48–56px between sections.
- **Layout:** `max-w-page` (88rem), 12 columns, uneven splits (7/5, 4/8). Below 64rem the bottom bar replaces the top navigation.
- **Radius:** 2px tags and photos, 4px controls and panels, 8px things that float.
- **Depth:** one shadow (`--shadow`), only on floating layers. Rules, not boxes, separate content.
- **Motion:** 120ms colour, 200ms enter, 320ms sheets and photos; one easing. `prefers-reduced-motion` removes it.

## Theme

`public/theme.js` runs in `<head>` before anything paints. The choice (`light`, `dark`, `system`) is kept in
`localStorage` under `stockflow-theme`; `useTheme()` reads and sets it.

## Components

| Need | Use |
| --- | --- |
| Button | `.btn` + `btn-primary`, `btn-secondary`, `btn-quiet`, `btn-danger`; on navy `btn-invert`, `btn-outline-invert`; `btn-sm`, `btn-lg`; `aria-busy` while saving |
| Icon button | `.icon-btn` (always with `aria-label`), `icon-btn-danger` |
| Field, select, textarea | `<Field>` with `.input`; errors sit under their own field |
| Choice | `<RadioSegments>` (native radios), `.segmented` for toggle buttons |
| Filter | `<FilterTabs>` with counts |
| List, table | `.ledger`, `.table-wrap > .table` |
| Key figures | `<Figures>`, `<Figure>`, `<Growth>` |
| Product | `<ShelfTag>`, `<ProductThumb>`, `<ProductPhoto>` |
| Modal, sheet | `<Dialog variant="modal" | "sheet">` |
| Message | `<Notice tone>`, toasts through `addToast` |
| Loading, error | `<Loading loader skeleton>` |
| Empty | `<EmptyState>` |
| Page top | `<PageHead title actions>` |

Touch targets are at least 44×44px on touch screens.
