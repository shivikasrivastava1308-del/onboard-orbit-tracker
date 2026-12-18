import { describe, expect, it } from "vitest";
import {
  filterClients,
  getClientFlags,
  isBlockerOverdue,
  summarize,
  validateBlocker,
  validateClient,
  type Blocker,
  type Client,
} from "@/lib/onboarding";
import { buildSeedData } from "@/lib/seed";

const TODAY = "2027-03-10";

function client(over: Partial<Client> = {}): Client {
  return {
    id: "c1",
    name: "Northstar Demo Co",
    stage: "data_checked",
    completed: false,
    owner: "Riley Sample",
    targetDate: "2027-03-20",
    notes: "",
    updatedAt: "2027-03-01T10:00:00.000Z",
    ...over,
  };
}

function blocker(over: Partial<Blocker> = {}): Blocker {
  return {
    id: "b1",
    clientId: "c1",
    description: "Sample file missing",
    owner: "Sam Example",
    dueDate: "2027-03-15",
    priority: "medium",
    status: "open",
    createdAt: "2027-03-01T10:00:00.000Z",
    updatedAt: "2027-03-01T10:00:00.000Z",
    ...over,
  };
}

describe("client status", () => {
  it("is On track with no unresolved blockers and a future target date", () => {
    expect(getClientFlags(client(), [], TODAY).status).toBe("on_track");
  });

  it("is Blocked while any linked blocker is Open or In progress", () => {
    expect(getClientFlags(client(), [blocker()], TODAY).status).toBe("blocked");
    expect(getClientFlags(client(), [blocker({ status: "in_progress" })], TODAY).status).toBe(
      "blocked",
    );
  });

  it("stops being Blocked once its blockers are resolved or belong to another client", () => {
    const flags = getClientFlags(
      client(),
      [blocker({ status: "resolved" }), blocker({ id: "b2", clientId: "other" })],
      TODAY,
    );
    expect(flags.isBlocked).toBe(false);
    expect(flags.status).toBe("on_track");
  });

  it("is Overdue only when the target date is before today", () => {
    expect(getClientFlags(client({ targetDate: "2027-03-09" }), [], TODAY).status).toBe("overdue");
    expect(getClientFlags(client({ targetDate: TODAY }), [], TODAY).status).toBe("on_track");
  });

  it("shows Blocked first but keeps the overdue flag when both apply", () => {
    const flags = getClientFlags(client({ targetDate: "2027-03-01" }), [blocker()], TODAY);
    expect(flags.status).toBe("blocked");
    expect(flags.isOverdue).toBe(true);
  });

  it("is Complete and never overdue once marked complete", () => {
    const flags = getClientFlags(client({ completed: true, targetDate: "2027-01-01" }), [], TODAY);
    expect(flags).toMatchObject({ status: "complete", isOverdue: false, isBlocked: false });
  });
});

describe("blocker overdue", () => {
  it("is overdue when unresolved and due before today", () => {
    expect(isBlockerOverdue(blocker({ dueDate: "2027-03-09" }), TODAY)).toBe(true);
    expect(isBlockerOverdue(blocker({ dueDate: TODAY }), TODAY)).toBe(false);
    expect(isBlockerOverdue(blocker({ dueDate: "2027-03-01", status: "resolved" }), TODAY)).toBe(
      false,
    );
  });
});

describe("overview counts", () => {
  const clients = [
    client({ id: "a", name: "A", stage: "documents_received", targetDate: "2027-03-01" }),
    client({ id: "b", name: "B", stage: "data_checked" }),
    client({ id: "c", name: "C", stage: "go_live" }),
    client({ id: "d", name: "D", stage: "go_live", completed: true, targetDate: "2027-02-01" }),
  ];
  const blockers = [
    blocker({ id: "1", clientId: "a", dueDate: "2027-03-02" }),
    blocker({ id: "2", clientId: "b", status: "in_progress" }),
    blocker({ id: "3", clientId: "c", status: "resolved" }),
  ];

  it("counts clients by status and stage", () => {
    const s = summarize(clients, blockers, TODAY);
    expect(s).toMatchObject({ total: 4, inProgress: 3, blocked: 2, overdue: 1, complete: 1 });
    expect(s.stages.map((st) => st.total)).toEqual([1, 1, 2]);
    expect(s.unresolvedBlockers).toBe(2);
    expect(s.overdueBlockers).toBe(1);
  });

  it("matches the filtered client list for every count", () => {
    const s = summarize(clients, blockers, TODAY);
    const count = (status: string) => filterClients(clients, blockers, TODAY, { status }).length;
    expect(count("blocked")).toBe(s.blocked);
    expect(count("overdue")).toBe(s.overdue);
    expect(count("in_progress")).toBe(s.inProgress);
    expect(count("complete")).toBe(s.complete);
  });

  it("drops a client from Blocked when its blocker is resolved", () => {
    const resolved = blockers.map((b) =>
      b.id === "2" ? { ...b, status: "resolved" as const } : b,
    );
    expect(summarize(clients, resolved, TODAY).blocked).toBe(1);
  });
});

describe("search and filters", () => {
  const clients = [
    client({ id: "a", name: "Northstar Demo Co", stage: "data_checked" }),
    client({ id: "b", name: "Atlas Test Group", stage: "go_live", owner: "Casey Mock" }),
  ];
  it("searches name and owner without caring about case", () => {
    expect(filterClients(clients, [], TODAY, { q: "north" }).map((c) => c.id)).toEqual(["a"]);
    expect(filterClients(clients, [], TODAY, { q: "CASEY" }).map((c) => c.id)).toEqual(["b"]);
  });
  it("combines stage and status filters", () => {
    expect(
      filterClients(clients, [blocker({ clientId: "b" })], TODAY, {
        stage: "go_live",
        status: "blocked",
      }).map((c) => c.id),
    ).toEqual(["b"]);
    expect(filterClients(clients, [], TODAY, { stage: "go_live", status: "blocked" })).toEqual([]);
  });
});

describe("validation", () => {
  const data = { clients: [client()], blockers: [blocker()] };
  const input = {
    name: "Bluebird Sample Labs",
    stage: "go_live" as const,
    completed: false,
    owner: "Sam Example",
    targetDate: "2027-04-01",
    notes: "",
  };

  it("accepts a valid new client", () => {
    expect(validateClient(input, data)).toEqual({});
  });
  it("requires name, owner and target date", () => {
    const errors = validateClient({ ...input, name: " ", owner: "", targetDate: "" }, data);
    expect(Object.keys(errors).sort()).toEqual(["name", "owner", "targetDate"]);
  });
  it("rejects a duplicate client name but lets a client keep its own name", () => {
    expect(validateClient({ ...input, name: "northstar demo co" }, data).name).toBeDefined();
    expect(
      validateClient({ ...input, name: "Northstar Demo Co" }, data, "c1").name,
    ).toBeUndefined();
  });
  it("does not let a client with unresolved blockers be marked complete", () => {
    expect(validateClient({ ...input, completed: true }, data, "c1").progress).toBeDefined();
  });
  it("requires a client, description, owner and due date on a blocker", () => {
    const errors = validateBlocker(
      { clientId: "", description: "abc", owner: "", dueDate: "", priority: "low", status: "open" },
      data,
    );
    expect(Object.keys(errors).sort()).toEqual(["clientId", "description", "dueDate", "owner"]);
  });
});

describe("demo data", () => {
  it("contains blocked, overdue and complete clients on the day it is created", () => {
    const now = new Date(2027, 2, 10, 12);
    const { clients, blockers } = buildSeedData(now);
    const s = summarize(clients, blockers, TODAY);
    expect(s).toMatchObject({ total: 8, inProgress: 7, blocked: 3, overdue: 2, complete: 1 });
    expect(s.overdueBlockers).toBe(2);
  });
});
