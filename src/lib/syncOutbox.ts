export type SyncEntityType = "attendance" | "notice" | "grade";

export interface SyncMutation {
  mutation_id: string;
  entity_type: SyncEntityType;
  payload: Record<string, unknown>;
  queued_at: string;
}

const OUTBOX_KEY = "orbitus_sync_outbox";

export function getOutbox(): SyncMutation[] {
  if (typeof window === "undefined") return [];
  try {
    const value = localStorage.getItem(OUTBOX_KEY);
    return value ? JSON.parse(value) : [];
  } catch {
    return [];
  }
}

export function queueMutation(entity_type: SyncEntityType, payload: Record<string, unknown>): SyncMutation {
  const mutation: SyncMutation = {
    mutation_id: crypto.randomUUID(),
    entity_type,
    payload,
    queued_at: new Date().toISOString(),
  };
  const next = [...getOutbox(), mutation];
  localStorage.setItem(OUTBOX_KEY, JSON.stringify(next));
  return mutation;
}

export function removeOutboxMutations(mutationIds: string[]) {
  const removed = new Set(mutationIds);
  const next = getOutbox().filter((mutation) => !removed.has(mutation.mutation_id));
  localStorage.setItem(OUTBOX_KEY, JSON.stringify(next));
}

export async function flushOutbox(): Promise<{ flushed: number; queued: number }> {
  const outbox = getOutbox();
  if (!navigator.onLine || outbox.length === 0) {
    return { flushed: 0, queued: outbox.length };
  }

  const response = await fetch("/api/sync/batch", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      mutations: outbox.map(({ mutation_id, entity_type, payload }) => ({
        mutation_id,
        entity_type,
        payload,
      })),
    }),
  });

  if (!response.ok) {
    throw new Error("Sync batch rejected");
  }

  const result = await response.json();
  removeOutboxMutations([...(result.processed || []), ...(result.skipped || [])]);
  const remaining = getOutbox();
  return { flushed: outbox.length - remaining.length, queued: remaining.length };
}
