const HEARTBEAT_INTERVAL_MS = 20_000;
const householdStreams = new Map();

function streamShoppingListEvents(req, res) {
  if (res.destroyed) return;

  const { householdId } = req;
  const expiresAt = req.authTokenExpiresAt.getTime();
  const streams = householdStreams.get(householdId) ?? new Set();
  householdStreams.set(householdId, streams);

  const stream = {
    userId: String(req.user._id),
    token: req.authToken,
    send,
    close,
  };
  const heartbeat = setInterval(() => send(': keep-alive\n\n'), HEARTBEAT_INTERVAL_MS);

  function removeStream() {
    clearInterval(heartbeat);
    streams.delete(stream);
    if (streams.size === 0 && householdStreams.get(householdId) === streams) {
      householdStreams.delete(householdId);
    }
  }

  function close() {
    removeStream();
    res.end();
  }

  function send(message) {
    if (res.destroyed || res.writableEnded) {
      removeStream();
    } else if (res.writableNeedDrain) {
      removeStream();
      res.destroy();
    } else if (Date.now() >= expiresAt) {
      close();
    } else {
      res.write(message);
    }
  }

  res.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-store, no-transform',
    'X-Accel-Buffering': 'no',
  });
  res.once('close', removeStream);
  streams.add(stream);
  send('data: {"listId":null}\n\n');
}

function publishShoppingListChange(householdId, listId = null) {
  const streams = householdStreams.get(String(householdId));
  if (!streams?.size) return;

  const message = `data: ${JSON.stringify({ listId: listId === null ? null : String(listId) })}\n\n`;
  for (const stream of streams) stream.send(message);
}

function closeShoppingListStreams({ householdId, userId, token }) {
  const groups = householdId ? [householdStreams.get(String(householdId))] : householdStreams.values();
  for (const streams of groups) {
    for (const stream of streams ?? []) {
      if (userId && stream.userId !== String(userId)) continue;
      if (token && stream.token !== token) continue;
      stream.close();
    }
  }
}

module.exports = { streamShoppingListEvents, publishShoppingListChange, closeShoppingListStreams };
