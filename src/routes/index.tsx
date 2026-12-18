import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import type { ReactNode } from "react";
import { LoadingPanel, PageHeading } from "@/components/app-shell";
import { BlockerStatusBadge, Pill, PriorityLabel } from "@/components/status-badges";
import { useTracker } from "@/components/tracker-store";
import { formatDate, plural } from "@/lib/format";
import {
  daysBetween,
  getClientFlags,
  isBlockerOverdue,
  isBlockerUnresolved,
  summarize,
} from "@/lib/onboarding";
import { cn } from "@/lib/utils";

const DESCRIPTION =
  "Client counts by stage, blocked and overdue clients, and who owns each blocker, at a glance.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Overview · Client Onboarding Tracker" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Overview · Client Onboarding Tracker" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: OverviewPage,
});

const CARD = "rounded-xl border bg-card shadow-card";

function StatCard({
  label,
  value,
  hint,
  status,
  tone,
  testId,
}: {
  label: string;
  value: number;
  hint: string;
  status?: string;
  tone?: "warning" | "danger";
  testId: string;
}) {
  return (
    <Link
      to="/clients"
      search={status ? { status } : {}}
      data-testid={testId}
      className={cn(
        CARD,
        "group block p-4 transition-colors hover:border-primary/50 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring sm:p-5",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <ArrowRight
          aria-hidden="true"
          className="size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100"
        />
      </div>
      <p
        className={cn(
          "mt-2 text-3xl font-semibold tracking-tight tabular-nums",
          value > 0 && tone === "warning" && "text-warning",
          value > 0 && tone === "danger" && "text-destructive",
        )}
      >
        {value}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </Link>
  );
}

function Panel({
  title,
  description,
  count,
  children,
}: {
  title: string;
  description: string;
  count: number;
  children: ReactNode;
}) {
  return (
    <section className={CARD}>
      <div className="flex items-start justify-between gap-3 border-b px-4 py-3 sm:px-5">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold">{title}</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
        </div>
        <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs font-medium tabular-nums text-muted-foreground">
          {count}
        </span>
      </div>
      {children}
    </section>
  );
}

function AllClear({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-center gap-2 px-4 py-8 text-sm text-muted-foreground sm:px-5">
      <CheckCircle2 aria-hidden="true" className="size-4 text-success" />
      {children}
    </p>
  );
}

function OverviewPage() {
  const { ready, clients, blockers, today } = useTracker();
  if (!ready) return <LoadingPanel />;

  const summary = summarize(clients, blockers, today);
  const byId = new Map(clients.map((c) => [c.id, c]));

  const overdueClients = clients
    .filter((c) => getClientFlags(c, blockers, today).isOverdue)
    .sort((a, b) => a.targetDate.localeCompare(b.targetDate));
  const overdueBlockers = blockers
    .filter((b) => byId.has(b.clientId) && isBlockerOverdue(b, today))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const blockedClients = clients
    .filter((c) => getClientFlags(c, blockers, today).isBlocked)
    .map((c) => ({
      client: c,
      open: blockers
        .filter((b) => b.clientId === c.id && isBlockerUnresolved(b))
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    }))
    .sort((a, b) => (a.open[0]?.dueDate ?? "").localeCompare(b.open[0]?.dueDate ?? ""));

  return (
    <>
      <PageHeading
        title="Overview"
        description="Where clients are in the pipeline, who is stuck and what is overdue."
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          testId="stat-total"
          label="Total clients"
          value={summary.total}
          hint={`${plural(summary.complete, "client")} complete`}
        />
        <StatCard
          testId="stat-in-progress"
          label="In progress"
          value={summary.inProgress}
          hint="Not yet complete"
          status="in_progress"
        />
        <StatCard
          testId="stat-blocked"
          label="Blocked"
          value={summary.blocked}
          hint={`${plural(summary.unresolvedBlockers, "unresolved blocker")}`}
          status="blocked"
          tone="warning"
        />
        <StatCard
          testId="stat-overdue"
          label="Overdue"
          value={summary.overdue}
          hint="Past target go-live date"
          status="overdue"
          tone="danger"
        />
      </div>

      <section className={cn(CARD, "mt-6")}>
        <div className="border-b px-4 py-3 sm:px-5">
          <h3 className="text-sm font-semibold">Clients by stage</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Every client sits in exactly one stage. Select a stage to see its clients.
          </p>
        </div>
        <ol className="grid divide-y sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {summary.stages.map((stage, index) => (
            <li key={stage.id}>
              <Link
                to="/clients"
                search={{ stage: stage.id }}
                data-testid={`stage-${stage.id}`}
                className="block h-full px-4 py-4 transition-colors hover:bg-muted/50 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:px-5"
              >
                <p className="text-xs font-medium text-muted-foreground">Stage {index + 1}</p>
                <div className="mt-1 flex items-baseline justify-between gap-2">
                  <p className="text-sm font-medium">{stage.label}</p>
                  <p className="text-2xl font-semibold tabular-nums">{stage.total}</p>
                </div>
                <div
                  className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted"
                  aria-hidden="true"
                >
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{
                      width: `${summary.total ? (stage.total / summary.total) * 100 : 0}%`,
                    }}
                  />
                </div>
                <p className="mt-3 flex flex-wrap gap-1.5 text-xs text-muted-foreground">
                  {stage.blocked > 0 ? <Pill tone="warning">{stage.blocked} blocked</Pill> : null}
                  {stage.overdue > 0 ? <Pill tone="danger">{stage.overdue} overdue</Pill> : null}
                  {stage.blocked === 0 && stage.overdue === 0 ? (
                    <span>Nothing blocked or overdue</span>
                  ) : null}
                </p>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel
          title="Blocked clients and blocker owners"
          description="Each stuck client with the person who owns the next action."
          count={blockedClients.length}
        >
          {blockedClients.length === 0 ? (
            <AllClear>No clients are blocked right now.</AllClear>
          ) : (
            <ul className="divide-y" data-testid="blocked-list">
              {blockedClients.map(({ client, open }) => (
                <li key={client.id} className="px-4 py-3 sm:px-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link
                      to="/blockers"
                      search={{ client: client.id }}
                      className="text-sm font-semibold underline-offset-4 hover:underline"
                    >
                      {client.name}
                    </Link>
                    <span className="text-xs text-muted-foreground">
                      Client owner: {client.owner}
                    </span>
                  </div>
                  <ul className="mt-2 grid gap-2">
                    {open.map((b) => {
                      const late = isBlockerOverdue(b, today);
                      return (
                        <li
                          key={b.id}
                          className="rounded-lg border bg-background px-3 py-2 text-sm"
                        >
                          <p>{b.description}</p>
                          <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                            <span>
                              Owner: <span className="font-medium text-foreground">{b.owner}</span>
                            </span>
                            <span className={cn(late && "font-medium text-destructive")}>
                              Due {formatDate(b.dueDate)}
                              {late ? " · overdue" : ""}
                            </span>
                            <PriorityLabel priority={b.priority} />
                            <BlockerStatusBadge status={b.status} />
                          </p>
                        </li>
                      );
                    })}
                  </ul>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title="Overdue"
          description="Clients past their target go-live date and blockers past their due date."
          count={overdueClients.length + overdueBlockers.length}
        >
          {overdueClients.length + overdueBlockers.length === 0 ? (
            <AllClear>Nothing is overdue.</AllClear>
          ) : (
            <div data-testid="overdue-list">
              {overdueClients.length > 0 ? (
                <>
                  <h4 className="bg-muted/50 px-4 py-1.5 text-xs font-medium text-muted-foreground sm:px-5">
                    Clients ({overdueClients.length})
                  </h4>
                  <ul className="divide-y">
                    {overdueClients.map((c) => (
                      <li
                        key={c.id}
                        className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:px-5"
                      >
                        <div className="min-w-0">
                          <Link
                            to="/clients"
                            search={{ q: c.name }}
                            className="block truncate text-sm font-medium underline-offset-4 hover:underline"
                          >
                            {c.name}
                          </Link>
                          <p className="text-xs text-muted-foreground">
                            Owner: {c.owner} · target {formatDate(c.targetDate)}
                          </p>
                        </div>
                        <Pill tone="danger">
                          {plural(daysBetween(c.targetDate, today), "day")} late
                        </Pill>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
              {overdueBlockers.length > 0 ? (
                <>
                  <h4 className="border-t bg-muted/50 px-4 py-1.5 text-xs font-medium text-muted-foreground sm:px-5">
                    Blockers ({overdueBlockers.length})
                  </h4>
                  <ul className="divide-y">
                    {overdueBlockers.map((b) => (
                      <li
                        key={b.id}
                        className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:px-5"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium">{b.description}</p>
                          <p className="text-xs text-muted-foreground">
                            {byId.get(b.clientId)?.name} · owner: {b.owner} · due{" "}
                            {formatDate(b.dueDate)}
                          </p>
                        </div>
                        <Pill tone="danger">
                          {plural(daysBetween(b.dueDate, today), "day")} late
                        </Pill>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </div>
          )}
        </Panel>
      </div>
    </>
  );
}
