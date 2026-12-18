import { toISODate, type Blocker, type Client, type TrackerData } from "./onboarding";

// Fictional demo data only. Every company and person below is made up.
// Dates are set relative to the day the demo data is created so the sample always
// contains on-track, blocked, overdue and complete clients.

function dayOffset(now: Date, days: number): string {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days);
  return toISODate(d);
}

function stamp(now: Date, daysAgo: number, hour: number): string {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo, hour, 15);
  // Never later than "now", so "last updated" never reads as in the future.
  return (d.getTime() > now.getTime() ? now : d).toISOString();
}

export function buildSeedData(now: Date): TrackerData {
  const clients: Client[] = [
    {
      id: "demo-northstar",
      name: "Northstar Demo Co",
      stage: "data_checked",
      completed: false,
      owner: "Riley Sample",
      targetDate: dayOffset(now, 18),
      notes: "Sample import reviewed once. Waiting on a corrected file.",
      updatedAt: stamp(now, 1, 10),
    },
    {
      id: "demo-cedar-finch",
      name: "Cedar & Finch (Demo)",
      stage: "documents_received",
      completed: false,
      owner: "Jordan Demo",
      targetDate: dayOffset(now, -4),
      notes: "Target date has passed. Agreement paperwork is still outstanding.",
      updatedAt: stamp(now, 2, 15),
    },
    {
      id: "demo-bluebird",
      name: "Bluebird Sample Labs",
      stage: "go_live",
      completed: false,
      owner: "Sam Example",
      targetDate: dayOffset(now, 6),
      notes: "Final walkthrough booked. No open issues.",
      updatedAt: stamp(now, 0, 9),
    },
    {
      id: "demo-atlas",
      name: "Atlas Test Group",
      stage: "go_live",
      completed: true,
      owner: "Casey Mock",
      targetDate: dayOffset(now, -10),
      notes: "Went live on schedule. Handed over to the support team.",
      updatedAt: stamp(now, 9, 14),
    },
    {
      id: "demo-harbor-lane",
      name: "Harbor Lane Mock Ltd",
      stage: "documents_received",
      completed: false,
      owner: "Riley Sample",
      targetDate: dayOffset(now, 30),
      notes: "Kick-off done. Intake documents arrived this week.",
      updatedAt: stamp(now, 3, 11),
    },
    {
      id: "demo-quillfeather",
      name: "Quillfeather Placeholder Inc",
      stage: "data_checked",
      completed: false,
      owner: "Sam Example",
      targetDate: dayOffset(now, -2),
      notes: "Slipped past target after a data clean-up. Needs a new go-live date.",
      updatedAt: stamp(now, 4, 16),
    },
    {
      id: "demo-maple-circuit",
      name: "Maple Circuit (Sample)",
      stage: "data_checked",
      completed: false,
      owner: "Jordan Demo",
      targetDate: dayOffset(now, 12),
      notes: "Data looks good. Access request is holding up the final check.",
      updatedAt: stamp(now, 1, 13),
    },
    {
      id: "demo-pebble-pine",
      name: "Pebble & Pine Demo Studio",
      stage: "go_live",
      completed: false,
      owner: "Casey Mock",
      targetDate: dayOffset(now, 3),
      notes: "Ready for go-live sign-off.",
      updatedAt: stamp(now, 0, 8),
    },
  ];

  const blockers: Blocker[] = [
    {
      id: "demo-blocker-1",
      clientId: "demo-cedar-finch",
      description: "Signed sample services agreement has not been returned",
      owner: "Jordan Demo",
      dueDate: dayOffset(now, -3),
      priority: "high",
      status: "open",
      createdAt: stamp(now, 8, 10),
      updatedAt: stamp(now, 2, 15),
    },
    {
      id: "demo-blocker-2",
      clientId: "demo-cedar-finch",
      description: "Billing contact left blank on the intake form",
      owner: "Sam Example",
      dueDate: dayOffset(now, 2),
      priority: "medium",
      status: "in_progress",
      createdAt: stamp(now, 5, 12),
      updatedAt: stamp(now, 2, 12),
    },
    {
      id: "demo-blocker-3",
      clientId: "demo-northstar",
      description: "Sample import file has mismatched column headers",
      owner: "Riley Sample",
      dueDate: dayOffset(now, 4),
      priority: "high",
      status: "open",
      createdAt: stamp(now, 3, 9),
      updatedAt: stamp(now, 1, 10),
    },
    {
      id: "demo-blocker-4",
      clientId: "demo-maple-circuit",
      description: "Waiting on test-environment access request",
      owner: "Casey Mock",
      dueDate: dayOffset(now, -1),
      priority: "medium",
      status: "in_progress",
      createdAt: stamp(now, 6, 14),
      updatedAt: stamp(now, 1, 13),
    },
    {
      id: "demo-blocker-5",
      clientId: "demo-quillfeather",
      description: "Duplicate records found in the sample data set",
      owner: "Sam Example",
      dueDate: dayOffset(now, -6),
      priority: "low",
      status: "resolved",
      createdAt: stamp(now, 12, 10),
      updatedAt: stamp(now, 4, 16),
    },
    {
      id: "demo-blocker-6",
      clientId: "demo-atlas",
      description: "Go-live checklist sign-off was missing one approver",
      owner: "Casey Mock",
      dueDate: dayOffset(now, -12),
      priority: "medium",
      status: "resolved",
      createdAt: stamp(now, 16, 10),
      updatedAt: stamp(now, 11, 11),
    },
  ];

  return { clients, blockers };
}
