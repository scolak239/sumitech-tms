# Design system

## Confirmed visual requirements

Use soft neutral backgrounds, muted professional accents, clear typography, consistent spacing, restrained borders and shadows, and compact, readable tables. Support light, dark, and system appearance preferences and comfortable and compact density. Use a consistent icon family, purposeful motion, and semantic colors with text or icon cues. Preserve an original SumiTech visual identity. [UX principles](UX_PRINCIPLES.md)

## Approved visual direction and candidate tokens

The approved M02.2 direction uses soft cool-neutral surfaces, muted blue primary accents, a system font stack, Lucide icons, and light, dark, and system themes. The candidate tokens below informed the rendered design the owner accepted. The implemented tokens are defined in `src/app/globals.css`. [Rendered review](#m022-rendered-review)

### Color

| Role | Light | Dark | Intended use |
| --- | --- | --- | --- |
| Canvas | `#F5F7FA` | `#111820` | Main workspace background |
| Surface | `#FFFFFF` | `#19232E` | Sidebar, tables, panels, and overlays |
| Primary text | `#182230` | `#EEF2F6` | Headings, data, and control labels |
| Secondary text | `#475467` | `#AEBAC8` | Supporting labels and metadata |
| Divider | `#D0D5DD` | `#384554` | Decorative separators |
| Control border | `#667085` | `#8695A8` | Boundaries needed to identify controls |
| Primary fill | `#245B78` | `#86BCD8` | Primary action |
| Primary hover | `#1C4A62` | `#A3CCE1` | Primary action hover |
| Primary pressed | `#163B50` | `#6BA6C3` | Primary action pressed |
| Primary label | `#FFFFFF` | `#13212B` | Text and icons on the primary fills |
| Hover surface | `#EEF2F6` | `#263545` | Row and neutral control hover |
| Selected surface | `#E5F0F6` | `#263E51` | Selected rows and current destinations |
| Selected text | `#16445C` | `#C9E6F5` | Label and icon on selected surface |
| Focus outline | `#006C91` | `#A9DBF5` | Keyboard focus indicator |
| Disabled surface | `#E9EDF2` | `#293544` | Disabled control background |
| Disabled label | `#596579` | `#A0ADBB` | Disabled control text and icons |

| Semantic role | Light text / surface | Dark text / surface | Example label |
| --- | --- | --- | --- |
| Neutral | `#475467` / `#EEF2F6` | `#C6D1DD` / `#293544` | Draft |
| Information | `#204D6D` / `#E8F2FA` | `#A8D4F0` / `#243D52` | In progress |
| Success | `#146044` / `#E5F4ED` | `#A7DEBF` / `#19382D` | Completed |
| Warning | `#704300` / `#FFF2D8` | `#F5D095` / `#463319` | Attention needed |
| Error | `#8D2F35` / `#FCEBED` | `#F4AEB4` / `#492A30` | Failed |

Treat status labels as visual examples. Business modules define their real states. Verify rendered combinations against WCAG 2.2 AA, including at least 4.5:1 for normal text and 3:1 for large text and required non-text component indicators, subject to the applicable criteria and exceptions. Use control-border and focus tokens for recognizable boundaries and focus indicators. [W3C WCAG 2.2 contrast criteria](https://www.w3.org/TR/WCAG22/#contrast-minimum) · [W3C non-text contrast](https://www.w3.org/TR/WCAG22/#non-text-contrast)

### Typography, spacing, and sizing

| Token area | Proposed values |
| --- | --- |
| Font family | `system-ui, "Segoe UI", sans-serif`. Evaluate readability, numeral distinction, and character coverage in rendered operational examples. |
| Type scale | Page title 24/32 px at 600 weight, section title 18/26 px at 600, body and table cells 14/21 px at 400, labels 14/20 px at 500, secondary metadata 13/20 px at 400. Use tabular numerals for comparable numeric columns. |
| Spacing | 4, 8, 12, 16, 24, 32, and 48 px. Use the smaller steps within controls and larger steps between distinct sections. |
| Corner radius | 4 px for status labels, 6 px for controls, 8 px for panels, and 12 px for overlays. |
| Shadows | Light surface `0 1px 3px rgba(24, 34, 48, 0.10)` and overlay `0 8px 24px rgba(24, 34, 48, 0.14)`. Dark surface `0 1px 3px rgba(0, 0, 0, 0.28)` and overlay `0 8px 24px rgba(0, 0, 0, 0.40)`. Use elevation for separation where needed. |
| Layout | Start with a 56 px header and an expanded/collapsed sidebar of 240/64 px. Adapt the shell to content width and provide a navigation drawer on narrow screens. |
| Icons | Use Lucide with consistent stroke proportions. Start with 16 px inline and 20 px in controls. Label icon-only controls and keep the hit area independent of the icon size. |
| Motion | Start with 120–180 ms for useful transitions. Reduce or remove movement when the user requests reduced motion. |

| Density | Table row minimum | Standard control minimum | Touch |
| --- | --- | --- | --- |
| Comfortable | 44 px | 40 px | Aim for 44 px effective targets for key controls. |
| Compact | 36 px | 32 px | Preserve touch target size when compact layout is selected. |

Start with comfortable density. System appearance is the candidate first-run theme for rendered review. In both densities, retain the text scale, allow rows to grow with content and zoom, and use spacing or layout changes to keep controls usable.

### Approved defaults and review viewports

Use the approved system font stack and comfortable default density. Start with minimum table rows of 44 px in comfortable and 36 px in compact layouts. Validate Lucide symbol clarity with the existing size and accessible-label guidelines. [Lucide](https://lucide.dev/guide/)

Design for desktop operations first and verify responsive tablet and mobile layouts. Evaluate examples at the candidate desktop viewports `1366x768`, `1920x1080`, and `2560x1440`. Prioritize representative Company Owner, Operations Manager, and Dispatcher tasks. Exercise different widget and navigation visibility states with synthetic data. [Approved UX direction](UX_PRINCIPLES.md#approved-m022-ux-direction)

### Interaction states

| State | Proposed treatment |
| --- | --- |
| Rest, hover, and pressed | Use a stable label and boundary at rest. Apply the hover and pressed fills without shifting layout. |
| Focus visible | Use a 2 px outline with 2 px of separation where practical. Keep it visible against adjacent surfaces and clear of sticky content. |
| Selected and current | Combine the selected palette with a programmatically exposed state and a visible cue such as an indicator or weight change. |
| Disabled | Use a disabled appearance and expose the condition programmatically. Explain the reason where it helps the user proceed. |
| Loading | Retain layout and meaningful labels. Indicate the wait and protect against duplicate submissions. |
| Empty and error | Explain the state in text and expose the next available action or recovery step. Use semantic color as a supporting cue. |
| Success | Confirm completed actions in text and announce meaningful updates to assistive technology where appropriate. |

## M02.2 rendered review

The owner reviewed desktop light and dark screenshots on December 8, 2026 and accepted the rendered direction as the design foundation. Preserve the existing palette, typography, table density, status indicators, button styles, and minimal appearance. Use the development Component Showcase at `/dev/components` to check contrast and focus in both themes, compare both densities, and inspect long labels, touch targets, and reduced motion.

## M02.2 implementation

- Centralized the light and dark palette, semantic colors, type scale, surface and overlay shadows, radii, and sizing in `src/app/globals.css`. Tailwind utilities reference these tokens. Added secondary and elevated surfaces and destructive action variants to cover the rendered examples.
- Used `next-themes` to apply the selected light, dark, or system appearance before paint. Preferences are stored in the browser. The root document applies the stored density before paint, with comfortable as the default. Comfortable and compact table rows target 44 px and 36 px on desktop, with density-aware controls and larger targets on coarse pointers. Global reduced-motion styles minimize transitions and animation.
- Added source-owned shadcn-style primitives in `src/components/ui/` using targeted Radix packages for overlays and tabs, Lucide icons, native form controls, and Sonner notifications. The operational table provides headers, numeric alignment, labelled horizontal overflow, and loading and empty states. [shadcn/ui manual installation](https://ui.shadcn.com/docs/installation/manual)
- The showcase uses synthetic records and interactive examples. Its server route serves a development preview and returns 404 in production. [Local development](../README.md#local-development)

## M02.4 command palette

The Command Center uses the shared Radix dialog, input, button variants, semantic tokens, and Lucide icons. The desktop palette sits near the upper center. On narrow screens the modal fits within the viewport and its result list scrolls internally. Result selection uses the existing selected and focus tokens plus an Enter glyph. The input and result rows target at least 44 px on narrow screens. Desktop rows adapt to presentation density. The manual screen-reader review remains scheduled for M02.8. [Keyboard and search behavior](NAVIGATION.md#m024-local-search)

## M02.5 operational presentation

Place four compact KPI cards in one row where space permits. Prioritize the Transport Orders table, with a labeled horizontal scroll region for constrained screens. Reuse shared density and semantic indicators. Expose lifecycle, ETA interpretation, and alerts as separate labeled values. Use text for missing assignments and inapplicable equipment. Give the activity bars a visible Pickup and Delivery legend, exact counts, and semantic headers. [Dashboard](DASHBOARD.md)

## M02.6 personalization controls

Use the existing star icon and pressed state for Favorites, Radix menus for the header and collapsed rail, and shared dialogs for widget and column choices. Provide labeled up/down buttons, an ordered preview, and explicit reset, cancel, and save controls. Keep the Dashboard's full-width KPI group and order table, and compact the remaining widget rows as items are hidden. [Personalization](PERSONALIZATION.md)

## M02.7 conversational controls

Use the shared icon button, semantic colors, a concise Preview disclosure, plain-text messages, and a labeled composer. Keep the desktop panel non-modal with expand and restore controls. The narrow-screen presentation contains focus in a full-screen modal, and closing restores the trigger. Keep the transcript independently scrollable and respect appearance, density, and reduced motion. [Assistant preview](AI_ASSISTANT.md#m027-preview)
