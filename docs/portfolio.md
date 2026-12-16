# Supervising an agent before it acts

An operations lead needs to see what a task has done, what remains pending and what will happen if they approve. AgentFlow explores that problem with a simulated campaign handoff.

## Interaction design

The Playground places a short task composer beside the event history. When the draft is ready, a review card exposes the exact recipient, subject and body. The same card appears in the approval queue. On a narrow screen the panels stack and navigation moves to a drawer.

The timeline describes observable work. Rejecting a draft closes the run immediately. Approving resumes execution and adds a delivery event. History preserves both outcomes, including links from a retry to the original failure.

## Implementation and outcome

The scheduler owns timers outside React. A versioned snapshot keeps pending decisions across reloads. Fake timers test late callbacks, duplicate decisions and interruption. Component tests follow keyboard navigation, agent editing and cross-route decisions.

![Campaign draft paused at the approval step](evidence/playground-1440.png)

The first screenshot review caught an empty chart panel. The capture ran before the chart finished loading, so the browser test now waits for the plotted curve. It also checks horizontal overflow, dialog focus and selected axe rules. The final build passed 17 local tests and all 9 external Chromium tests. These results describe a simulated workflow. There are no measured customer outcomes.

Compare the [desktop dashboard](evidence/overview-1440.png), [tablet agent list](evidence/agents-768.png) and [mobile approval queue](evidence/approvals-390.png).

## 75-second walkthrough

- **0–10 seconds** Show Demo mode and the seven-day activity chart. Explain which runs count toward success.
- **10–25 seconds** Launch Marketing, choose the campaign suggestion, and start the task. Point out the composer and tool events.
- **25–45 seconds** Read the recipient and subject. Refresh, open Approvals, and approve. Explain that only a simulated delivery occurs.
- **45–60 seconds** Open History, inspect the new run and point out the decision before delivery.
- **60–75 seconds** Switch to Research, trigger the timeout and retry. Show both attempts and explain what the operator can recover.

Keep the Demo mode label visible throughout the recording.
