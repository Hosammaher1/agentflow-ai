# AgentFlow AI interface design

## Purpose and flow
An operator can choose Marketing Agent, run a suggested campaign task, inspect observable tool events, approve a simulated email action, and find the completed run in history in under two minutes. The interface always labels the environment **Demo mode** and calls generated content a fixture.

## Visual system
- Dark neutral canvas `#09090B`, panels `#161619`, review surfaces `#202024` and borders `#303034`.
- Primary text `#F4F4F5`, secondary text `#B1B1BB`, violet actions `#7C3AED` with white text and pale violet links `#C4B5FD`.
- Success `#86EFAC`, pending `#FCD34D` and error `#FDA4AF` accompany explicit status labels.
- System sans with 14px body text, 28px page headings and 32px metrics.
- Panels have a 10px radius, dialogs 12px and controls 8px. Borders separate groups.
- Keyboard focus uses a 2px violet outline with offset. Reduced motion suppresses transitions and animations.

## Route wireframes
Desktop uses a 240px sidebar, a route header with a Demo mode badge and a content area capped at 1440px. At 900px the sidebar becomes a drawer. At 390px the layout uses 16px gutters and stacked sections.

### Overview (`/`)
The primary action opens an enabled agent or directs the operator to enable one. Four metrics lead to related views. A seven-day chart appears after the first run and sits beside agent activity on desktop. Narrow screens stack the sections below two columns of metrics. Recent runs link to their details.

### Agents (`/agents`)
Search and filter the cards, then edit, enable, disable or launch an agent. A dialog handles creation and editing. The toolbar and cards stack on small screens. An explanation appears when an active run prevents disabling an agent.

### Playground (`/playground/:agentId`)
The composer and timeline sit side by side on desktop and stack on mobile. A pending draft includes the recipient, subject, message and decision controls. Active tasks lock the composer and offer cancellation. Failed tasks offer a retry.

### Approvals (`/approvals`)
Pending requests appear above previous decisions. The complete simulated message is visible before approval. On mobile, decision buttons span the card. When the queue is empty, the link opens an enabled marketing agent or leads to agent management.

### History (`/history`)
Search, status and agent filters sit above the run table. On narrow screens each row groups five labeled fields vertically. Selecting the task opens a detail dialog with the Playground timeline. An empty search offers Clear filters. An empty workspace links to Agents.

### Unknown route
A 404 message links back to Overview.

## Interaction states
The chart has a loading message. Each run outcome includes a text status and events. Pending decisions survive reloads. Interrupted tasks offer a retry. Dialogs support Escape and focus return. Navigation closes the drawer.
