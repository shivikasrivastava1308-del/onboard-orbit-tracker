import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, CircleDashed } from "lucide-react";
import type { ReactNode } from "react";
import { PageHeading } from "@/components/app-shell";
import { Pill } from "@/components/status-badges";

const DESCRIPTION =
  "The one-page plan for the Client Onboarding Tracker: who it is for, the problem, three core features, the success measure and the delivery checklist.";

export const Route = createFileRoute("/plan")({
  head: () => ({
    meta: [
      { title: "Project plan · Client Onboarding Tracker" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Project plan · Client Onboarding Tracker" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PlanPage,
});

const FEATURES = [
  {
    title: "Client pipeline",
    body: "Every client with its stage (Documents received, Data checked, Go-live) and status.",
  },
  {
    title: "Blocker log",
    body: "Each blocker with a description, an owner, a due date and whether it is resolved.",
  },
  {
    title: "Overview",
    body: "Client counts by stage, plus overdue clients and overdue blockers.",
  },
];

// Keep this honest: an item is "done" only when it has actually happened.
const CHECKLIST: Array<{ task: string; done: boolean; note: string }> = [
  {
    task: "Build the core app",
    done: true,
    note: "Client pipeline with add, edit, search and filters.",
  },
  {
    task: "Add blockers",
    done: true,
    note: "Blocker log linked to clients, with owners and due dates.",
  },
  { task: "Add summary", done: true, note: "Overview with counts by stage and overdue lists." },
  {
    task: "Connect and save to GitHub",
    done: true,
    note: "Connected to the public repository: github.com/shivikasrivastava1308-del/onboard-orbit-tracker.",
  },
  {
    task: "Test with 3–5 people and record feedback",
    done: false,
    note: "Not done yet. No one has tested the app. The README has the protocol and an empty feedback log.",
  },
  {
    task: "Fix at least two issues from testing",
    done: false,
    note: "Not done yet. Depends on the testing above.",
  },
  {
    task: "Publish",
    done: true,
    note: "Published publicly at https://onboard-orbit-tracker.lovable.app.",
  },
  { task: "Capture screenshots", done: false, note: "Not done yet." },
  { task: "Record a 2-minute demo", done: false, note: "Not done yet." },
  {
    task: "Write README",
    done: true,
    note: "README updated with the live app and public GitHub repository links; user testing, screenshots and demo remain pending.",
  },
];

function PlanBlock({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 px-4 py-4 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6 sm:px-6">
      <h3 className="text-sm font-semibold text-muted-foreground">{label}</h3>
      <div className="text-sm leading-relaxed">{children}</div>
    </div>
  );
}

function PlanPage() {
  const doneCount = CHECKLIST.filter((item) => item.done).length;
  return (
    <>
      <PageHeading
        title="Project plan"
        description="The one-page plan this tracker was built from, and where delivery stands."
      />

      <section
        aria-label="One-page plan"
        className="divide-y rounded-xl border bg-card shadow-card"
      >
        <PlanBlock label="Who uses it">
          A small client operations and onboarding team, and their team leads.
        </PlanBlock>
        <PlanBlock label="Problem">
          Client onboarding progress is scattered across conversations and spreadsheets. That makes
          it hard to see who is stuck, what is blocking them and who owns the next action.
        </PlanBlock>
        <PlanBlock label="Three core features">
          <ol className="grid gap-3">
            {FEATURES.map((feature, index) => (
              <li key={feature.title} className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-2">
                <span className="flex size-6 items-center justify-center rounded-full bg-primary-soft text-xs font-semibold text-primary">
                  {index + 1}
                </span>
                <span>
                  <span className="font-medium">{feature.title}.</span> {feature.body}
                </span>
              </li>
            ))}
          </ol>
        </PlanBlock>
        <PlanBlock label="Success measure">
          <p className="rounded-lg bg-primary-soft px-3 py-2 font-medium text-accent-foreground">
            A team member can identify all stuck clients and their blocker owners in under 30
            seconds.
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Not yet measured. This will be timed during testing with 3–5 people.
          </p>
        </PlanBlock>
      </section>

      <section
        aria-labelledby="checklist-heading"
        className="mt-6 rounded-xl border bg-card shadow-card"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3 sm:px-6">
          <div>
            <h3 id="checklist-heading" className="text-sm font-semibold">
              Delivery checklist
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              A task is marked done only once it has actually happened.
            </p>
          </div>
          <span className="text-xs font-medium tabular-nums text-muted-foreground">
            {doneCount} of {CHECKLIST.length} done
          </span>
        </div>
        <ul className="divide-y">
          {CHECKLIST.map((item) => (
            <li
              key={item.task}
              className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3 px-4 py-3 sm:px-6"
            >
              {item.done ? (
                <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 text-success" />
              ) : (
                <CircleDashed aria-hidden="true" className="mt-0.5 size-4 text-muted-foreground" />
              )}
              <div className="min-w-0">
                <p className="text-sm font-medium">{item.task}</p>
                <p className="text-xs text-muted-foreground">{item.note}</p>
              </div>
              <Pill tone={item.done ? "success" : "neutral"}>{item.done ? "Done" : "Pending"}</Pill>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
