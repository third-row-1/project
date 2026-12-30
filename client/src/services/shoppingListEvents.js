import { openEventStream } from "./api";

const INITIAL_RETRY_MS = 1000;
const MAX_RETRY_MS = 15_000;
const STREAM_IDLE_TIMEOUT_MS = 45_000;

export function subscribeToShoppingListEvents({ listId, token, onChange, onAccessLost }) {
  let stopped = false;
  let connection;
  let retryDelay = INITIAL_RETRY_MS;
  let retryTimer;

  async function connect() {
    const attempt = new AbortController();
    connection = attempt;
    const { signal } = attempt;
    let idleTimer;

    function resetIdleTimer() {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => attempt.abort(), STREAM_IDLE_TIMEOUT_MS);
    }

    resetIdleTimer();
    try {
      const response = await openEventStream(`/lists/${listId}/events`, token, signal);
      if ([401, 403, 404].includes(response.status)) {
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
          resetIdleTimer();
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
    } finally {
      clearTimeout(idleTimer);
    }

    if (!stopped) {
      retryTimer = setTimeout(connect, retryDelay);
      retryDelay = Math.min(retryDelay * 2, MAX_RETRY_MS);
    }
  }

  void connect();
  return () => {
    stopped = true;
    connection.abort();
    clearTimeout(retryTimer);
  };
}
