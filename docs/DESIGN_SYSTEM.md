# Design system

## Confirmed visual requirements

Use soft neutral backgrounds, muted professional accents, clear typography, consistent spacing, restrained borders and shadows, and compact, readable tables. Support light, dark, and system appearance preferences and comfortable and compact density. Use a consistent icon family, purposeful motion, and semantic colors with text or icon cues. Preserve an original SumiTech visual identity. [UX principles](UX_PRINCIPLES.md)

## Approved visual direction and candidate tokens

The approved M02.2 starting direction uses soft cool-neutral surfaces, muted blue primary accents, a system font stack, Lucide icons, and light, dark, and system themes. Exact color values, typography scale, and other visual refinements are candidates for owner review in rendered components.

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

Once implementation is authorized, review exact colors, type scale, spacing, control sizing, and other visual refinements with the owner in rendered tables, forms, and overlay examples. Check contrast and focus states in both themes and verify that long labels, compact spacing, touch targets, and reduced motion remain usable.
