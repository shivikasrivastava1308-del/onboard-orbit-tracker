import { createFileRoute } from "@tanstack/react-router";
import { Check, Pencil, Plus, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { EmptyState, LoadingPanel, PageHeading } from "@/components/app-shell";
import { BlockerFormDialog } from "@/components/blocker-form-dialog";
import { FilterSelect } from "@/components/filter-select";
import { BlockerStatusBadge, Pill, PriorityLabel } from "@/components/status-badges";
import { useTracker } from "@/components/tracker-store";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, plural } from "@/lib/format";
import {
  BLOCKER_STATUSES,
  isBlockerOverdue,
  isBlockerUnresolved,
  matchesBlockerFilter,
  type Blocker,
} from "@/lib/onboarding";
import { cn } from "@/lib/utils";

const DESCRIPTION =
  "The blocker log: what is stuck for each client, who owns the next action, when it is due and whether it is resolved.";

const STATUS_OPTIONS = [
  { id: "all", label: "All blockers" },
  { id: "unresolved", label: "Unresolved" },
  { id: "overdue", label: "Overdue" },
  ...BLOCKER_STATUSES,
];

export const Route = createFileRoute("/blockers")({
  validateSearch: z.object({
    status: z.string().optional(),
    client: z.string().optional(),
  }),
  head: () => ({
    meta: [
      { title: "Blockers · Client Onboarding Tracker" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Blockers · Client Onboarding Tracker" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: BlockersPage,
});

function BlockersPage() {
  const { ready, clients, blockers, today, updateBlocker } = useTracker();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Blocker | undefined>(undefined);

  const byId = new Map(clients.map((c) => [c.id, c]));
  const status =
    search.status && STATUS_OPTIONS.some((o) => o.id === search.status) ? search.status : "all";
  const clientFilter = search.client && byId.has(search.client) ? search.client : "all";
  const hasFilters = status !== "all" || clientFilter !== "all";

  const clientOptions = [
    { id: "all", label: "All clients" },
    ...[...clients]
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((c) => ({ id: c.id, label: c.name })),
  ];

  function setFilter(patch: { status?: string; client?: string }) {
    void navigate({
      to: ".",
      replace: true,
      search: (prev) => {
        const next = { ...prev, ...patch };
        return {
          status: next.status && next.status !== "all" ? next.status : undefined,
          client: next.client && next.client !== "all" ? next.client : undefined,
        };
      },
    });
  }
  function clearFilters() {
    void navigate({ to: ".", replace: true, search: {} });
  }
  function openAdd() {
    setEditing(undefined);
    setDialogOpen(true);
  }
  function openEdit(blocker: Blocker) {
    setEditing(blocker);
    setDialogOpen(true);
  }
  function resolve(blocker: Blocker) {
    const { id, createdAt: _c, updatedAt: _u, ...input } = blocker;
    updateBlocker(id, { ...input, status: "resolved" });
    toast.success("Blocker resolved", {
      description: byId.get(blocker.clientId)?.name ?? "",
      action: {
        label: "Undo",
        onClick: () => updateBlocker(id, input),
      },
    });
  }

  if (!ready) return <LoadingPanel />;

  const live = blockers.filter((b) => byId.has(b.clientId));
  const visible = live
    .filter((b) => clientFilter === "all" || b.clientId === clientFilter)
    .filter((b) => matchesBlockerFilter(b, status, today))
    .sort((a, b) => {
      const resolvedDiff = Number(!isBlockerUnresolved(a)) - Number(!isBlockerUnresolved(b));
      return resolvedDiff || a.dueDate.localeCompare(b.dueDate);
    });

  const addButton = (
    <Button onClick={openAdd} disabled={clients.length === 0}>
      <Plus aria-hidden="true" />
      Add blocker
    </Button>
  );

  return (
    <>
      <PageHeading
        title="Blockers"
        description="What is stuck, who owns the next action and when it is due. Unresolved first, soonest due date on top."
        action={addButton}
      />

      <div className="mb-4 grid gap-2 sm:grid-cols-[auto_auto_1fr]">
        <FilterSelect
          label="Filter by blocker status"
          value={status}
          onChange={(value) => setFilter({ status: value })}
          options={STATUS_OPTIONS}
          className="bg-card sm:w-48"
        />
        <FilterSelect
          label="Filter by client"
          value={clientFilter}
          onChange={(value) => setFilter({ client: value })}
          options={clientOptions}
          className="bg-card sm:w-64"
        />
        <div>
          <Button variant="ghost" onClick={clearFilters} disabled={!hasFilters}>
            <X aria-hidden="true" />
            Clear
          </Button>
        </div>
      </div>

      <p
        className="mb-2 text-xs text-muted-foreground"
        aria-live="polite"
        data-testid="blocker-count"
      >
        Showing {visible.length} of {plural(live.length, "blocker")}
      </p>

      <div className="rounded-xl border bg-card shadow-card">
        {visible.length === 0 ? (
          live.length === 0 ? (
            <EmptyState
              title="No blockers logged"
              description={
                clients.length === 0
                  ? "Add a client first, then log what is blocking it."
                  : "When something is holding a client up, log it here with an owner and a due date."
              }
              action={addButton}
            />
          ) : (
            <EmptyState
              title="No blockers match these filters"
              description="Try a different status or client."
              action={
                <Button variant="outline" onClick={clearFilters}>
                  Clear filters
                </Button>
              }
            />
          )
        ) : (
          <>
            <div className="hidden md:block">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-5">Blocker</TableHead>
                    <TableHead>Owner</TableHead>
                    <TableHead>Due date</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="pr-5 text-right">
                      <span className="sr-only">Actions</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visible.map((b) => {
                    const late = isBlockerOverdue(b, today);
                    return (
                      <TableRow
                        key={b.id}
                        className={cn(late && "bg-destructive-soft/60 hover:bg-destructive-soft")}
                      >
                        <TableCell
                          className={cn(
                            "max-w-80 border-l-2 border-transparent pl-5",
                            late && "border-destructive",
                          )}
                        >
                          <p
                            className={cn(
                              "font-medium",
                              b.status === "resolved" && "text-muted-foreground line-through",
                            )}
                          >
                            {b.description}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {byId.get(b.clientId)?.name}
                          </p>
                        </TableCell>
                        <TableCell className="whitespace-nowrap font-medium">{b.owner}</TableCell>
                        <TableCell className="whitespace-nowrap">
                          <span className={cn(late && "font-medium text-destructive")}>
                            {formatDate(b.dueDate)}
                          </span>
                          {late ? (
                            <Pill tone="danger" className="ml-2">
                              Overdue
                            </Pill>
                          ) : null}
                        </TableCell>
                        <TableCell>
                          <PriorityLabel priority={b.priority} />
                        </TableCell>
                        <TableCell>
                          <BlockerStatusBadge status={b.status} />
                        </TableCell>
                        <TableCell className="pr-5 text-right whitespace-nowrap">
                          {b.status !== "resolved" ? (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => resolve(b)}
                              aria-label={`Resolve: ${b.description}`}
                            >
                              <Check aria-hidden="true" />
                              Resolve
                            </Button>
                          ) : null}
                          <Button
                            variant="ghost"
                            size="sm"
                            className="ml-1"
                            onClick={() => openEdit(b)}
                            aria-label={`Edit: ${b.description}`}
                          >
                            <Pencil aria-hidden="true" />
                            Edit
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            <ul className="divide-y md:hidden">
              {visible.map((b) => {
                const late = isBlockerOverdue(b, today);
                return (
                  <li
                    key={b.id}
                    className={cn(
                      "border-l-2 border-transparent p-4",
                      late && "border-destructive bg-destructive-soft/60",
                    )}
                  >
                    <p
                      className={cn(
                        "font-medium",
                        b.status === "resolved" && "text-muted-foreground line-through",
                      )}
                    >
                      {b.description}
                    </p>
                    <p className="text-sm text-muted-foreground">{byId.get(b.clientId)?.name}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <BlockerStatusBadge status={b.status} />
                      {late ? <Pill tone="danger">Overdue</Pill> : null}
                      <PriorityLabel priority={b.priority} />
                    </div>
                    <dl className="mt-3 grid grid-cols-2 gap-x-4 text-sm">
                      <div>
                        <dt className="text-xs text-muted-foreground">Owner</dt>
                        <dd className="font-medium">{b.owner}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted-foreground">Due date</dt>
                        <dd className={cn(late && "font-medium text-destructive")}>
                          {formatDate(b.dueDate)}
                        </dd>
                      </div>
                    </dl>
                    <div className="mt-3 flex gap-2">
                      {b.status !== "resolved" ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => resolve(b)}
                          aria-label={`Resolve: ${b.description}`}
                        >
                          <Check aria-hidden="true" />
                          Resolve
                        </Button>
                      ) : null}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openEdit(b)}
                        aria-label={`Edit: ${b.description}`}
                      >
                        <Pencil aria-hidden="true" />
                        Edit
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>

      <BlockerFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        blocker={editing}
        defaultClientId={clientFilter === "all" ? undefined : clientFilter}
      />
    </>
  );
}
