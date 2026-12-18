# Client Onboarding Tracker

A small internal dashboard that shows where every onboarding client is, what is blocking them and who owns the next action.

> **Demo data only — do not enter real client information.**
> Every company and person in this app is fictional (Northstar Demo Co, Cedar & Finch (Demo), Bluebird Sample Labs, Atlas Test Group and so on). There is no sign-in and no server-side storage, so nothing here is suitable for real or sensitive data.

## Status of this exercise

| Task | Status |
| --- | --- |
| Build the core app (client pipeline) | Done |
| Add blockers | Done |
| Add summary (overview) | Done |
| Write README | Done |
| Connect and save to a public GitHub repository | **Done — [public repository](https://github.com/shivikasrivastava1308-del/onboard-orbit-tracker)** |
| Test with 3–5 people and record feedback | **Pending — no testing has taken place** |
| Fix at least two issues found in testing | **Pending — depends on testing** |
| Publish the app | **Done — [production app](https://onboard-orbit-tracker.lovable.app)** |
| Capture screenshots | **Pending** |
| Record a 2-minute demo | **Pending** |

Update this table, and the checklist in `src/routes/plan.tsx`, only when a task has actually happened.

## One-page plan

- **Who uses it:** a small client operations/onboarding team and team leads.
- **Problem:** client onboarding progress is scattered across conversations and spreadsheets, making it hard to see who is stuck, what is blocking them, and who owns the next action.
- **Three core features:**
  1. Client pipeline with the stages Documents received, Data checked and Go-live, plus a status.
  2. Blocker log with description, owner, due date and resolution state.
  3. Overview showing client counts by stage and overdue clients/blockers.
- **Success measure:** a team member can identify all stuck clients and their blocker owners in under 30 seconds. _Not yet measured._

The same plan is shown inside the app on the **Project plan** page.

## Features

- **Overview** — cards for Total clients, In progress, Blocked and Overdue; clients by stage; a list of blocked clients with each blocker's owner; a list of overdue clients and overdue blockers. Cards and stages link to the matching filtered client list.
- **Clients** — name, stage, status, owner, target go-live date and last updated. Search by client or owner, filter by stage and status, add a client, edit stage, status, owner, target date and notes.
- **Blockers** — client, description, owner, due date, priority and status (Open / In progress / Resolved). Add, edit and resolve (with undo). Overdue blockers are highlighted.
- **Project plan** — the plan above and the delivery checklist.
- **Reset demo data** — restores the original fictional sample, after a confirmation.

### How statuses are worked out

| Status | Rule |
| --- | --- |
| Complete | Set by the team. Not allowed while the client has an unresolved blocker. |
| Blocked | The client is not complete and has at least one Open or In progress blocker. |
| Overdue | The client is not complete and its target go-live date is before today. |
| On track | None of the above. |

A client can be Blocked and Overdue at once. It is then shown as Blocked with an extra Overdue label, and it is counted in both the Blocked and the Overdue totals and filters. A blocker is overdue when it is unresolved and its due date is before today. These rules live in `src/lib/onboarding.ts` and are covered by `src/test/onboarding.test.ts`.

## Run locally

Requires Node.js 20+ and either [Bun](https://bun.sh) or npm.

```sh
git clone https://github.com/shivikasrivastava1308-del/onboard-orbit-tracker.git
cd onboard-orbit-tracker
bun install                     # or: npm install
bun run dev                     # or: npm run dev
```

Open the address printed in the terminal.

```sh
bun run test                    # rule tests (vitest)
bun run build                   # production build
```

## Persistence and its limits

Data is saved in the browser's local storage under the key `client-onboarding-tracker:v1`.

- It stays after a reload, but only in **this browser on this device**. Teammates do not see each other's changes.
- Clearing site data, private/incognito windows and some browser privacy settings erase it.
- There is no sign-in, no audit trail, no backup and no conflict handling.
- Demo dates are set relative to the day the sample is created, so the sample always contains on-track, blocked, overdue and complete clients. Use **Reset demo data** to refresh them.

A real team version would need a shared database and sign-in before any real client data is used.

### Backing up or moving demo data

1. Open the browser's developer tools → Application/Storage → Local Storage.
2. Copy the value of `client-onboarding-tracker:v1` into a text file.
3. To restore, paste it back under the same key and reload.

## Deployment

The app is published and publicly available at [https://onboard-orbit-tracker.lovable.app](https://onboard-orbit-tracker.lovable.app).

The source code is maintained in the [public GitHub repository](https://github.com/shivikasrivastava1308-del/onboard-orbit-tracker).

- Published app: **Done**
- GitHub connection and public repository: **Done**
- Screenshots: **Pending**
- 2-minute demo recording: **Pending**

## Testing with 3–5 people (pending)

**No user testing has been carried out yet.** The protocol and log below are templates to fill in.

### Protocol

1. Recruit 3–5 people, ideally from an operations or onboarding background. Tell them the data is fictional and ask them not to type anything real.
2. Start each person on the Overview page with fresh demo data (**Reset demo data**).
3. Give the tasks one at a time. Do not help unless they are stuck for more than a minute. Ask them to think aloud.
   1. _Timed:_ "Tell me every client that is stuck right now and who owns each blocker." Start the timer when they see the page; stop when they have named them all. Target: under 30 seconds.
   2. "Which clients have passed their target go-live date?"
   3. "Add a new client called Lantern Sample Works, owned by you, going live next month."
   4. "That client is waiting on a signed form. Log it as a blocker for someone else, due Friday."
   5. "The form has arrived. Mark the blocker as resolved and check the client's status."
   6. "Move Bluebird Sample Labs to complete."
   7. "Reload the page. Is your work still there?"
4. Afterwards ask: What was confusing? What did you expect that was missing? Would you trust the counts?
5. Record every issue in the log, choose at least two to fix, fix them, and re-check.

### Feedback log (empty template)

| # | Date | Tester (role only, no names) | Task | Time for task 1 (s) | What happened / quote | Severity (low/med/high) | Fix made | Re-checked |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 |  |  |  |  |  |  |  |  |
| 2 |  |  |  |  |  |  |  |  |
| 3 |  |  |  |  |  |  |  |  |
| 4 |  |  |  |  |  |  |  |  |
| 5 |  |  |  |  |  |  |  |  |

### Issues fixed after testing

_None yet — testing is pending._

| # | Issue | Fix | Verified with |
| --- | --- | --- | --- |
| 1 |  |  |  |
| 2 |  |  |  |

## Built with

TanStack Start (React 19, TypeScript), Tailwind CSS v4, shadcn/ui components, date-fns, vitest.
Built with [Lovable](https://lovable.dev).
