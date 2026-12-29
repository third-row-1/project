import { openEventStream } from "./api";

const INITIAL_RETRY_MS = 1000;
const MAX_RETRY_MS = 15_000;

export function subscribeToShoppingListEvents({ householdId, token, onChange, onAccessLost }) {
  const controller = new AbortController();
  const { signal } = controller;
  let retryDelay = INITIAL_RETRY_MS;
  let retryTimer;

  async function connect() {
    try {
      const response = await openEventStream(`/households/${householdId}/list-events`, token, signal);
      if (response.status === 401 || response.status === 403) {
        await response.body?.cancel();
        if (!signal.aborted) onAccessLost();
        return;
      }

      if (!response.ok || !response.body || !response.headers.get("content-type")?.startsWith("text/event-stream")) {
        await response.body?.cancel();
        throw new Error("Shopping list event stream unavailable");
      }

      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      try {
        let buffer = "";
        while (!signal.aborted) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += value;

          // This endpoint sends LF-delimited frames with a single JSON data line.
          let end;
          while ((end = buffer.indexOf("\n\n")) !== -1) {
            const frame = buffer.slice(0, end);
            buffer = buffer.slice(end + 2);
            if (!frame.startsWith("data: ")) continue;
            const { listId } = JSON.parse(frame.slice(6));
            retryDelay = INITIAL_RETRY_MS;
            if (!signal.aborted) onChange(listId);
          }
        }
      } finally {
        await reader.cancel().catch(() => {});
        reader.releaseLock();
      }
    } catch {
      // Reconnecting also refreshes any changes missed during the disconnect.
    }

    if (!signal.aborted) {
      retryTimer = setTimeout(connect, retryDelay);
      retryDelay = Math.min(retryDelay * 2, MAX_RETRY_MS);
    }
  }

  void connect();
  return () => {
    controller.abort();
    clearTimeout(retryTimer);
  };
}
