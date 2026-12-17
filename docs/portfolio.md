# Supervising an agent before it acts

An operations lead needs to see what a task has done, what remains pending and what will happen if they approve. AgentFlow explores that problem with a simulated campaign handoff.

## Interaction design

The Playground places a short task composer beside the event history. When the draft is ready, a review card exposes the exact recipient, subject and body. The same card appears in the approval queue. On a narrow screen the panels stack and navigation moves to a drawer.

The timeline describes observable work. Rejecting a draft closes the run immediately. Approving resumes execution and adds a delivery event. History preserves both outcomes, including links from a retry to the original failure.

## Implementation and outcome

The scheduler owns timers outside React. A versioned snapshot keeps pending decisions across reloads. Fake timers test late callbacks, duplicate decisions and interruption. Component tests follow keyboard navigation, agent editing and cross-route decisions.

![Campaign draft paused at the approval step](evidence/playground-1440.png)

The old dashboard included 42 example runs. That made the effect of a new task hard to see. Now [first launch](evidence/first-launch-390.png) explains how to start, and the activity chart appears when the operator runs a task. A migration removes the numbered examples while preserving operator records. The old dataset still tests the migration.

Research uses English keywords to choose a repeatable demonstration. For example, “Compare CRM pricing” produces a pricing comparison in both the tool events and result. The interface identifies mock figures as demo data. No vendor prices, customer measurements or live research are involved.

Reviewing the Chromium screenshots exposed a split timestamp and a History table that required horizontal scrolling. [Mobile History](evidence/history-390.png) now groups the five fields under each run. The test checks that every field fits, the chart actually renders and keyboard focus returns when a dialog closes. See the [audit log](../.orchestration/REVIEW_LOG.md).

Compare the [desktop dashboard](evidence/overview-1440.png), [tablet agent list](evidence/agents-768.png) and [mobile approval queue](evidence/approvals-390.png).

## 75-second walkthrough

Start in a fresh browser profile to preserve existing local work.

- **0–10 seconds** Show Demo mode, the three built-in agents and the empty activity panel.
- **10–25 seconds** Launch Marketing, choose the campaign suggestion, and start the task. Point out the composer and tool events.
- **25–45 seconds** Read the recipient and subject. Refresh, open Approvals, and approve. Explain that only a simulated delivery occurs.
- **45–60 seconds** Open History, inspect the decision before delivery, then show the first chart point on Overview.
- **60–75 seconds** Switch to Research, trigger the timeout and retry. Show both attempts and explain what the operator can recover.

Keep the Demo mode label visible throughout the recording.
