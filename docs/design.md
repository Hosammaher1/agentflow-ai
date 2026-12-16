# AgentFlow AI interface design

## Purpose and flow
An operator can choose Marketing Agent, run a suggested campaign task, inspect observable tool events, approve a simulated email action, and find the completed run in history in under two minutes. The interface always labels the environment **Demo mode** and calls generated content a fixture.

## Visual system
- Dark neutral canvas `#09090B`, panels `#18181B`, raised panels `#27272A`, border `#3F3F46`.
- Primary text `#F4F4F5`, secondary text `#A1A1AA`; violet action `#8B5CF6` with white text, pale violet `#C4B5FD` for small labels and links.
- Success `#22C55E`, warning `#F59E0B`, danger `#EF4444`; every colored state also has text and an icon.
- System/Inter sans with tabular numerals for metrics. Type scale: 12 meta, 14 body, 18 section, 30 page title, 36 KPI.
- Spacing uses 4 and 8px increments. Panels have 10px radius, dialogs 12px, controls 8px. Borders carry structure; shadows are reserved for overlays.
- Focus outline is a 2px light violet ring with offset. Reduced motion removes transitions and chart animation.

## Route wireframes
Each desktop view has a 240px left sidebar, top header with route title and Demo mode badge, and a content area capped at 1440px. At 768px the sidebar becomes a menu drawer. At 390px the content uses 16px gutters, stacked columns, and contained horizontal table scrolling.

### Overview (`/`)
Desktop: page introduction and primary “Run an agent” link; four KPI cells; 7-day activity chart beside a compact pending approval panel; recent runs table below. Mobile: metric cells in two columns, chart and approvals stacked, recent runs as a scrollable table. Empty activity presents a clear route to Agents.

### Agents (`/agents`)
Desktop: heading and create button, search/status toolbar, three agent cards in a responsive grid. Each card shows description, status, run count, edit, enable/disable, and Launch playground. Create/edit opens a labeled dialog. Mobile: toolbar and cards stack; actions remain visible. Disabling an agent with an active run gives an explicit inline explanation.

### Playground (`/playground/:agentId`)
Desktop: agent context and task composer on the left, active run and timeline on the right. Suggested tasks sit under the composer; a pending approval card interrupts the timeline with recipient, subject, body, and Approve/Reject actions. Result or error appears at the timeline end, with retry for failures and cancel for active runs. Mobile: composer above run, approval action buttons full width, timeline uses a vertical rule and readable timestamps. Blank task and duplicate-run errors are visible beside the composer.

### Approvals (`/approvals`)
Desktop: pending section first, resolved section below. Each approval exposes agent, simulated action, recipient and subject; expanding details reveals fixture body. Decision actions stay next to the payload. Mobile: cards stack with full-width decisions. Empty state links to Playground. Resolved decisions are read-only and labelled.

### History (`/history`)
Desktop: search, status, agent filters above a table; selecting a row opens a right-side detail dialog with the same event timeline shown in Playground. Mobile: filters stack, table scrolls within its own region, detail dialog occupies available width. An empty filter result offers a Clear filters action.

### Unknown route
A centered 404 message names the missing page and links to Overview, with keyboard-visible focus.

## Interaction states
Loading uses a short, labeled transition while a deterministic timer runs. Empty lists show a relevant next action. Success, failure, rejection and cancellation each include text and event history. Approval remains pending across reload; active queued/running jobs become interrupted failures with a retry action. Dialogs support Escape, focus return, and semantic form labels. Sidebar drawer closes after navigation or Escape.
