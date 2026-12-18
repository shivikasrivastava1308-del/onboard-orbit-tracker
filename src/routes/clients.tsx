import { createFileRoute, Link } from "@tanstack/react-router";
import { Pencil, Plus, Search, X } from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import { EmptyState, LoadingPanel, PageHeading } from "@/components/app-shell";
import { ClientFormDialog } from "@/components/client-form-dialog";
import { FilterSelect } from "@/components/filter-select";
import { ClientStatusBadges, StageBadge } from "@/components/status-badges";
import { useTracker } from "@/components/tracker-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, formatUpdated, plural } from "@/lib/format";
import {
  CLIENT_STATUSES,
  STAGES,
  filterClients,
  getClientFlags,
  type Client,
} from "@/lib/onboarding";

const DESCRIPTION =
  "Every onboarding client with its stage, status, owner and target go-live date. Search, filter, add and edit.";

const STAGE_OPTIONS = [{ id: "all", label: "All stages" }, ...STAGES];
const STATUS_OPTIONS = [
  { id: "all", label: "All statuses" },
  { id: "in_progress", label: "In progress (not complete)" },
  ...CLIENT_STATUSES,
];

export const Route = createFileRoute("/clients")({
  validateSearch: z.object({
    q: z.string().optional(),
    stage: z.string().optional(),
    status: z.string().optional(),
  }),
  head: () => ({
    meta: [
      { title: "Clients · Client Onboarding Tracker" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Clients · Client Onboarding Tracker" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ClientsPage,
});

function known(options: ReadonlyArray<{ id: string }>, value: string | undefined): string {
  return value && options.some((o) => o.id === value) ? value : "all";
}

function ClientsPage() {
  const { ready, clients, blockers, today } = useTracker();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [query, setQuery] = useState(search.q ?? "");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Client | undefined>(undefined);

  const stage = known(STAGE_OPTIONS, search.stage);
  const status = known(STATUS_OPTIONS, search.status);
  const hasFilters = Boolean(search.q) || stage !== "all" || status !== "all";

  function setFilter(patch: { q?: string; stage?: string; status?: string }) {
    void navigate({
      to: ".",
      replace: true,
      search: (prev) => {
        const next = { ...prev, ...patch };
        return {
          q: next.q ? next.q : undefined,
          stage: next.stage && next.stage !== "all" ? next.stage : undefined,
          status: next.status && next.status !== "all" ? next.status : undefined,
        };
      },
    });
  }

  function clearFilters() {
    setQuery("");
    void navigate({ to: ".", replace: true, search: {} });
  }

  function openAdd() {
    setEditing(undefined);
    setDialogOpen(true);
  }
  function openEdit(client: Client) {
    setEditing(client);
    setDialogOpen(true);
  }

  if (!ready) return <LoadingPanel />;

  const visible = filterClients(clients, blockers, today, {
    q: search.q,
    stage,
    status,
  }).sort((a, b) => a.targetDate.localeCompare(b.targetDate));

  const addButton = (
    <Button onClick={openAdd}>
      <Plus aria-hidden="true" />
      Add client
    </Button>
  );

  return (
    <>
      <PageHeading
        title="Clients"
        description="Every client in the onboarding pipeline, soonest target date first."
        action={addButton}
      />

      <div className="mb-4 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto_auto]">
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            aria-label="Search clients by name or owner"
            placeholder="Search by client or owner"
            className="bg-card pl-9"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setFilter({ q: e.target.value });
            }}
          />
        </div>
        <FilterSelect
          label="Filter by stage"
          value={stage}
          onChange={(value) => setFilter({ stage: value })}
          options={STAGE_OPTIONS}
          className="bg-card sm:w-48"
        />
        <FilterSelect
          label="Filter by status"
          value={status}
          onChange={(value) => setFilter({ status: value })}
          options={STATUS_OPTIONS}
          className="bg-card sm:w-56"
        />
        <Button variant="ghost" onClick={clearFilters} disabled={!hasFilters}>
          <X aria-hidden="true" />
          Clear
        </Button>
      </div>

      <p
        className="mb-2 text-xs text-muted-foreground"
        aria-live="polite"
        data-testid="client-count"
      >
        Showing {visible.length} of {plural(clients.length, "client")}
      </p>

      <div className="rounded-xl border bg-card shadow-card">
        {visible.length === 0 ? (
          clients.length === 0 ? (
            <EmptyState
              title="No clients yet"
              description="Add your first fictional client to start tracking its onboarding."
              action={addButton}
            />
          ) : (
            <EmptyState
              title="No clients match these filters"
              description="Try a different search, stage or status."
              action={
                <Button variant="outline" onClick={clearFilters}>
                  Clear filters
                </Button>
              }
            />
          )
        ) : (
          <>
            {/* Desktop and tablet: table */}
            <div className="hidden md:block">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-5">Client</TableHead>
                    <TableHead>Stage</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Owner</TableHead>
                    <TableHead>Target go-live</TableHead>
                    <TableHead>Last updated</TableHead>
                    <TableHead className="pr-5 text-right">
                      <span className="sr-only">Actions</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visible.map((client) => {
                    const flags = getClientFlags(client, blockers, today);
                    return (
                      <TableRow key={client.id}>
                        <TableCell className="max-w-64 pl-5">
                          <p className="font-medium">{client.name}</p>
                          {client.notes ? (
                            <p className="truncate text-xs text-muted-foreground">{client.notes}</p>
                          ) : null}
                        </TableCell>
                        <TableCell>
                          <StageBadge stage={client.stage} />
                        </TableCell>
                        <TableCell>
                          <ClientStatusBadges flags={flags} />
                          {flags.unresolvedBlockers > 0 ? (
                            <Link
                              to="/blockers"
                              search={{ client: client.id }}
                              className="mt-1 block text-xs text-primary underline-offset-4 hover:underline"
                            >
                              {plural(flags.unresolvedBlockers, "unresolved blocker")}
                            </Link>
                          ) : null}
                        </TableCell>
                        <TableCell className="whitespace-nowrap">{client.owner}</TableCell>
                        <TableCell
                          className={
                            flags.isOverdue
                              ? "whitespace-nowrap font-medium text-destructive"
                              : "whitespace-nowrap"
                          }
                        >
                          {formatDate(client.targetDate)}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-muted-foreground">
                          {formatUpdated(client.updatedAt)}
                        </TableCell>
                        <TableCell className="pr-5 text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openEdit(client)}
                            aria-label={`Edit ${client.name}`}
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

            {/* Phones: stacked cards */}
            <ul className="divide-y md:hidden">
              {visible.map((client) => {
                const flags = getClientFlags(client, blockers, today);
                return (
                  <li key={client.id} className="p-4">
                    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                      <div className="min-w-0">
                        <p className="font-medium">{client.name}</p>
                        <div className="mt-1.5">
                          <ClientStatusBadges flags={flags} />
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openEdit(client)}
                        aria-label={`Edit ${client.name}`}
                      >
                        <Pencil aria-hidden="true" />
                        Edit
                      </Button>
                    </div>
                    <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                      <div className="col-span-2">
                        <dt className="text-xs text-muted-foreground">Stage</dt>
                        <dd>
                          <StageBadge stage={client.stage} />
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted-foreground">Owner</dt>
                        <dd>{client.owner}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted-foreground">Target go-live</dt>
                        <dd className={flags.isOverdue ? "font-medium text-destructive" : ""}>
                          {formatDate(client.targetDate)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted-foreground">Last updated</dt>
                        <dd>{formatUpdated(client.updatedAt)}</dd>
                      </div>
                      {flags.unresolvedBlockers > 0 ? (
                        <div>
                          <dt className="text-xs text-muted-foreground">Blockers</dt>
                          <dd>
                            <Link
                              to="/blockers"
                              search={{ client: client.id }}
                              className="text-primary underline-offset-4 hover:underline"
                            >
                              {plural(flags.unresolvedBlockers, "unresolved blocker")}
                            </Link>
                          </dd>
                        </div>
                      ) : null}
                    </dl>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>

      <ClientFormDialog open={dialogOpen} onOpenChange={setDialogOpen} client={editing} />
    </>
  );
}
