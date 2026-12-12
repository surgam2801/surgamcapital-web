# UI kit (`@/components/ui`)

Import everything from `@/components/ui` (it also loads `ui.css`). Styles use tokens from `src/styles/tokens.css` only; themes via `<html data-theme>`. All interactive pieces are keyboard accessible with a visible focus ring and >= 44px targets. Copy comes from i18n (`t()`), pass translated strings as props.

| Component | Props |
| --- | --- |
| `Button` | `variant` primary/filled/outlined/text/hero/heroOutline/heroAccentOutline/danger, `block`, `loading`, `icon` (lucide), `to` (renders a router link), native button props |
| `IconButton` | `icon`, `label` (required a11y name), `iconSize` |
| `Card`, `Panel` | `Card as?`; `Panel padding=20` |
| `PageHeader` | `eyebrow? title subtitle? trailing? as?` (h1 by default) |
| `SectionHeading` | `title subtitle? trailing? as? id?` |
| `PageColumn` | `max=1120` centred column |
| `ActionTile` | `title icon status? showArrow? compact? onClick? to?` (no action = disabled) |
| `LinkCard` | `icon title subtitle? onClick? to?` |
| `SpotlightPanel` | `eyebrow title description? icon trailing? compact?` |
| `StatusBadge` | `label icon? tone` success/warning/error/info/neutral; helpers `statusTone(status)`, `statusLabel(status)`; `SampleBadge` |
| `SummaryStrip` | `items: {label,value}[]` |
| `FactRow`, `RecordCard`, `RecordRow` | `RecordCard as="dl"` + `FactRow label value`; `RecordCard as="ul"` + `RecordRow title subtitle? amount? below? badge? onClick?`; `empty?` |
| `MetricTile` | `label value caption? icon? accent?` |
| `SourceNote` | `source caption tone=info/warning compact?` |
| `GainText` | `value digits=1` (signed, coloured %) |
| `ProgressBar` | `value (0-100) tone=blue/warning label` |
| `ProgressSteps` | `labels current reached? completed? onStepTap?` |
| `FundCardSummary` | `name planLabel optionLabel riskLabel cagr3y? cagr5y? expense? minSip? tag? trailing?` |
| `Field` | `label hint? error? children(a11yProps)` |
| `Input`, `Select` | native props + `label hint? error? fieldClassName?` |
| `Slider` | `label value min max step? onChange prefix? suffix? format?` |
| `Chip` | `label selected? onClick? onRemove? removeLabel?` |
| `PillTab` | `label selected? onClick? ariaLabel?` |
| `Tabs` | `tabs {id,label}[] value onChange ariaLabel` (arrow-key roving) |
| `Spinner`, `Skeleton`, `SkeletonText` | `Spinner size? label?`; `Skeleton width height radius`; `SkeletonText lines` |
| `EmptyState` | `title description? icon? action?` |
| `ErrorState` | `title? description? onRetry?` |
| `Disclaimer` | `children title?` (warning-tinted box) |
| `ToastProvider`, `useToast` | `useToast().show(msg, {tone?, durationMs?})`; provider is mounted by `AppShell` |
| `Modal`, `Sheet` | `open onClose title children footer?` (native `<dialog>`; Sheet is bottom sheet < 900px) |
| `Brand` | `compact? markOnly? to?` (white plate in Dark theme) |

Utilities: `@/lib/format` (`formatInr`, `formatInrShort`, `percent`, `formatNav`, `formatDate`, `formatDayMonth`, `ordinal`), `@/lib/cn`. Type classes: `.t-headline-l/m/s`, `.t-title-l/m/s`, `.t-body-l/m/s`, `.t-label-l/m/s`, `.t-eyebrow`, `.t-muted`, `.t-num`.

Shell (`@/components/shell`): `AppShell` (header, tab bar, footer, skip link, route focus/title), `InfoPage`, `Menu`, `nav.ts` (`navTabs(signedIn)`, `tabForPath`).
