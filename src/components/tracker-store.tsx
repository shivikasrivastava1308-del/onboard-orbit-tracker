import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  toISODate,
  type Blocker,
  type BlockerInput,
  type Client,
  type ClientInput,
  type TrackerData,
} from "@/lib/onboarding";
import { buildSeedData } from "@/lib/seed";

export const STORAGE_KEY = "client-onboarding-tracker:v1";

interface TrackerStore extends TrackerData {
  /** False until the browser's saved data has been read. */
  ready: boolean;
  /** Today's local date, yyyy-mm-dd. */
  today: string;
  addClient: (input: ClientInput) => void;
  updateClient: (id: string, input: ClientInput) => void;
  addBlocker: (input: BlockerInput) => void;
  updateBlocker: (id: string, input: BlockerInput) => void;
  resetDemoData: () => void;
}

const TrackerContext = createContext<TrackerStore | null>(null);

function isTrackerData(value: unknown): value is TrackerData {
  if (!value || typeof value !== "object") return false;
  const candidate = value as { clients?: unknown; blockers?: unknown };
  return Array.isArray(candidate.clients) && Array.isArray(candidate.blockers);
}

function readSaved(): TrackerData | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isTrackerData(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function touchClient(clients: Client[], clientId: string, at: string): Client[] {
  return clients.map((c) => (c.id === clientId ? { ...c, updatedAt: at } : c));
}

export function TrackerProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<TrackerData>({ clients: [], blockers: [] });
  const [today, setToday] = useState("");
  const [ready, setReady] = useState(false);

  // Browser storage is only readable after the page has loaded in the browser.
  useEffect(() => {
    const now = new Date();
    setData(readSaved() ?? buildSeedData(now));
    setToday(toISODate(now));
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Storage can be full or switched off; the app still works for this visit.
    }
  }, [data, ready]);

  const addClient = useCallback((input: ClientInput) => {
    const client: Client = {
      ...input,
      id: crypto.randomUUID(),
      updatedAt: new Date().toISOString(),
    };
    setData((prev) => ({ ...prev, clients: [client, ...prev.clients] }));
  }, []);

  const updateClient = useCallback((id: string, input: ClientInput) => {
    const at = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      clients: prev.clients.map((c) => (c.id === id ? { ...c, ...input, updatedAt: at } : c)),
    }));
  }, []);

  const addBlocker = useCallback((input: BlockerInput) => {
    const at = new Date().toISOString();
    const blocker: Blocker = { ...input, id: crypto.randomUUID(), createdAt: at, updatedAt: at };
    setData((prev) => ({
      clients: touchClient(prev.clients, input.clientId, at),
      blockers: [blocker, ...prev.blockers],
    }));
  }, []);

  const updateBlocker = useCallback((id: string, input: BlockerInput) => {
    const at = new Date().toISOString();
    setData((prev) => ({
      clients: touchClient(prev.clients, input.clientId, at),
      blockers: prev.blockers.map((b) => (b.id === id ? { ...b, ...input, updatedAt: at } : b)),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    const now = new Date();
    setToday(toISODate(now));
    setData(buildSeedData(now));
  }, []);

  const value = useMemo<TrackerStore>(
    () => ({
      ...data,
      ready,
      today,
      addClient,
      updateClient,
      addBlocker,
      updateBlocker,
      resetDemoData,
    }),
    [data, ready, today, addClient, updateClient, addBlocker, updateBlocker, resetDemoData],
  );

  return <TrackerContext.Provider value={value}>{children}</TrackerContext.Provider>;
}

export function useTracker(): TrackerStore {
  const store = useContext(TrackerContext);
  if (!store) throw new Error("useTracker must be used inside TrackerProvider");
  return store;
}
