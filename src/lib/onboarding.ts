// Domain rules for the onboarding tracker. Every screen derives statuses and counts from here
// so the numbers on Overview, Clients and Blockers always agree.

export const STAGES = [
  { id: "documents_received", label: "Documents received" },
  { id: "data_checked", label: "Data checked" },
  { id: "go_live", label: "Go-live" },
] as const;
export type StageId = (typeof STAGES)[number]["id"];

export const CLIENT_STATUSES = [
  { id: "on_track", label: "On track" },
  { id: "blocked", label: "Blocked" },
  { id: "overdue", label: "Overdue" },
  { id: "complete", label: "Complete" },
] as const;
export type ClientStatus = (typeof CLIENT_STATUSES)[number]["id"];

export const BLOCKER_STATUSES = [
  { id: "open", label: "Open" },
  { id: "in_progress", label: "In progress" },
  { id: "resolved", label: "Resolved" },
] as const;
export type BlockerStatus = (typeof BLOCKER_STATUSES)[number]["id"];

export const PRIORITIES = [
  { id: "high", label: "High" },
  { id: "medium", label: "Medium" },
  { id: "low", label: "Low" },
] as const;
export type Priority = (typeof PRIORITIES)[number]["id"];

export interface Client {
  id: string;
  name: string;
  stage: StageId;
  /** Set by the team. Blocked and Overdue are never stored; they are derived. */
  completed: boolean;
  owner: string;
  /** yyyy-mm-dd */
  targetDate: string;
  notes: string;
  /** ISO timestamp */
  updatedAt: string;
}
export type ClientInput = Omit<Client, "id" | "updatedAt">;

export interface Blocker {
  id: string;
  clientId: string;
  description: string;
  owner: string;
  /** yyyy-mm-dd */
  dueDate: string;
  priority: Priority;
  status: BlockerStatus;
  createdAt: string;
  updatedAt: string;
}
export type BlockerInput = Omit<Blocker, "id" | "createdAt" | "updatedAt">;

export interface TrackerData {
  clients: Client[];
  blockers: Blocker[];
}

export function labelOf<T extends string>(
  list: ReadonlyArray<{ id: T; label: string }>,
  id: string,
): string {
  return list.find((item) => item.id === id)?.label ?? id;
}

/** Local calendar date as yyyy-mm-dd. */
export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function isValidISODate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00`);
  return !Number.isNaN(parsed.getTime()) && toISODate(parsed) === value;
}

/** Whole days from `from` to `to` (both yyyy-mm-dd). Positive when `to` is later. */
export function daysBetween(from: string, to: string): number {
  const a = new Date(`${from}T00:00:00`).getTime();
  const b = new Date(`${to}T00:00:00`).getTime();
  return Math.round((b - a) / 86_400_000);
}

export function isBlockerUnresolved(blocker: Blocker): boolean {
  return blocker.status !== "resolved";
}

/** A blocker is overdue when it is unresolved and its due date is before today. */
export function isBlockerOverdue(blocker: Blocker, today: string): boolean {
  return isBlockerUnresolved(blocker) && blocker.dueDate < today;
}

export interface ClientFlags {
  isComplete: boolean;
  /** Not complete and has at least one unresolved blocker. */
  isBlocked: boolean;
  /** Not complete and the target go-live date is before today. */
  isOverdue: boolean;
  /** The single status shown first: Complete, then Blocked, then Overdue, else On track. */
  status: ClientStatus;
  unresolvedBlockers: number;
}

export function getClientFlags(client: Client, blockers: Blocker[], today: string): ClientFlags {
  const unresolvedBlockers = blockers.filter(
    (b) => b.clientId === client.id && isBlockerUnresolved(b),
  ).length;
  const isComplete = client.completed;
  const isBlocked = !isComplete && unresolvedBlockers > 0;
  const isOverdue = !isComplete && client.targetDate < today;
  const status: ClientStatus = isComplete
    ? "complete"
    : isBlocked
      ? "blocked"
      : isOverdue
        ? "overdue"
        : "on_track";
  return { isComplete, isBlocked, isOverdue, status, unresolvedBlockers };
}

/**
 * Status filter. "blocked" and "overdue" match every client with that flag, so a client that is
 * both blocked and overdue appears under both, exactly as the Overview counts it.
 */
export function matchesStatusFilter(flags: ClientFlags, filter: string): boolean {
  switch (filter) {
    case "on_track":
      return flags.status === "on_track";
    case "blocked":
      return flags.isBlocked;
    case "overdue":
      return flags.isOverdue;
    case "complete":
      return flags.isComplete;
    case "in_progress":
      return !flags.isComplete;
    default:
      return true;
  }
}

export interface ClientFilter {
  q?: string | undefined;
  stage?: string | undefined;
  status?: string | undefined;
}

export function filterClients(
  clients: Client[],
  blockers: Blocker[],
  today: string,
  filter: ClientFilter,
): Client[] {
  const q = (filter.q ?? "").trim().toLowerCase();
  const stage = filter.stage ?? "all";
  const status = filter.status ?? "all";
  return clients.filter((client) => {
    if (q && !`${client.name} ${client.owner}`.toLowerCase().includes(q)) return false;
    if (stage !== "all" && client.stage !== stage) return false;
    return matchesStatusFilter(getClientFlags(client, blockers, today), status);
  });
}

export function matchesBlockerFilter(blocker: Blocker, filter: string, today: string): boolean {
  switch (filter) {
    case "open":
    case "in_progress":
    case "resolved":
      return blocker.status === filter;
    case "unresolved":
      return isBlockerUnresolved(blocker);
    case "overdue":
      return isBlockerOverdue(blocker, today);
    default:
      return true;
  }
}

export interface StageSummary {
  id: StageId;
  label: string;
  total: number;
  blocked: number;
  overdue: number;
}

export interface Summary {
  total: number;
  inProgress: number;
  blocked: number;
  overdue: number;
  complete: number;
  stages: StageSummary[];
  unresolvedBlockers: number;
  overdueBlockers: number;
}

export function summarize(clients: Client[], blockers: Blocker[], today: string): Summary {
  const flagged = clients.map((client) => ({
    client,
    flags: getClientFlags(client, blockers, today),
  }));
  // Blockers whose client no longer exists are ignored everywhere.
  const known = new Set(clients.map((c) => c.id));
  const live = blockers.filter((b) => known.has(b.clientId));
  return {
    total: clients.length,
    inProgress: flagged.filter((f) => !f.flags.isComplete).length,
    blocked: flagged.filter((f) => f.flags.isBlocked).length,
    overdue: flagged.filter((f) => f.flags.isOverdue).length,
    complete: flagged.filter((f) => f.flags.isComplete).length,
    stages: STAGES.map((stage) => {
      const inStage = flagged.filter((f) => f.client.stage === stage.id);
      return {
        id: stage.id,
        label: stage.label,
        total: inStage.length,
        blocked: inStage.filter((f) => f.flags.isBlocked).length,
        overdue: inStage.filter((f) => f.flags.isOverdue).length,
      };
    }),
    unresolvedBlockers: live.filter(isBlockerUnresolved).length,
    overdueBlockers: live.filter((b) => isBlockerOverdue(b, today)).length,
  };
}

export type FieldErrors<K extends string> = Partial<Record<K, string>>;
export type ClientField = "name" | "stage" | "progress" | "owner" | "targetDate" | "notes";
export type BlockerField = "clientId" | "description" | "owner" | "dueDate" | "status";

export const LIMITS = { name: 80, owner: 60, notes: 500, description: 300 } as const;

export function validateClient(
  input: ClientInput,
  data: TrackerData,
  editingId?: string,
): FieldErrors<ClientField> {
  const errors: FieldErrors<ClientField> = {};
  const name = input.name.trim();
  if (name.length < 2) errors.name = "Enter a client name of at least 2 characters.";
  else if (name.length > LIMITS.name)
    errors.name = `Keep the name to ${LIMITS.name} characters or fewer.`;
  else if (
    data.clients.some(
      (c) => c.id !== editingId && c.name.trim().toLowerCase() === name.toLowerCase(),
    )
  )
    errors.name = "A client with this name already exists.";

  const owner = input.owner.trim();
  if (!owner) errors.owner = "Enter who owns this onboarding.";
  else if (owner.length > LIMITS.owner)
    errors.owner = `Keep the owner to ${LIMITS.owner} characters or fewer.`;

  if (!input.targetDate) errors.targetDate = "Choose a target go-live date.";
  else if (!isValidISODate(input.targetDate)) errors.targetDate = "Enter a valid date.";

  if (input.notes.length > LIMITS.notes)
    errors.notes = `Keep notes to ${LIMITS.notes} characters or fewer.`;

  if (input.completed && editingId) {
    const unresolved = data.blockers.filter(
      (b) => b.clientId === editingId && isBlockerUnresolved(b),
    ).length;
    if (unresolved > 0)
      errors.progress = `Resolve ${unresolved} unresolved blocker${unresolved === 1 ? "" : "s"} before marking this client complete.`;
  }
  return errors;
}

export function validateBlocker(input: BlockerInput, data: TrackerData): FieldErrors<BlockerField> {
  const errors: FieldErrors<BlockerField> = {};
  const client = data.clients.find((c) => c.id === input.clientId);
  if (!client) errors.clientId = "Choose the client this blocker belongs to.";
  else if (client.completed && input.status !== "resolved")
    errors.clientId = `${client.name} is marked complete. Set it back to in progress before adding an unresolved blocker.`;

  const description = input.description.trim();
  if (description.length < 5) errors.description = "Describe the blocker in at least 5 characters.";
  else if (description.length > LIMITS.description)
    errors.description = `Keep the description to ${LIMITS.description} characters or fewer.`;

  const owner = input.owner.trim();
  if (!owner) errors.owner = "Enter who owns the next action.";
  else if (owner.length > LIMITS.owner)
    errors.owner = `Keep the owner to ${LIMITS.owner} characters or fewer.`;

  if (!input.dueDate) errors.dueDate = "Choose a due date.";
  else if (!isValidISODate(input.dueDate)) errors.dueDate = "Enter a valid date.";
  return errors;
}
