const { AppError } = require('../middleware/error.middleware.js');
const ShoppingList = require('../models/shoppingList.model.js');
const User = require('../models/user.model.js');
const RevokedToken = require('../models/revokedToken.model.js');
const { hashToken } = require('./tokenRevocation.service.js');

const HEARTBEAT_INTERVAL_MS = 20_000;
const WATCH_RETRY_MS = 2_000;
const listStreams = new Map();
let watcherStarted = false;
let watcherReady = false;

function streamShoppingListEvents(req, res) {
  if (!watcherReady) {
    throw new AppError('Live shopping list updates are temporarily unavailable.', 503, 'LIST_EVENTS_UNAVAILABLE');
  }
  if (res.destroyed) return;

  const listId = req.params.listId.toLowerCase();
  const expiresAt = req.authTokenExpiresAt.getTime();
  const streams = listStreams.get(listId) ?? new Set();
  listStreams.set(listId, streams);

  const stream = {
    householdId: req.householdId,
    userId: String(req.user._id),
    tokenHash: hashToken(req.authToken),
    send,
    close,
  };
  const heartbeat = setInterval(() => send(': keep-alive\n\n'), HEARTBEAT_INTERVAL_MS);

  function removeStream() {
    clearInterval(heartbeat);
    streams.delete(stream);
    if (streams.size === 0 && listStreams.get(listId) === streams) {
      listStreams.delete(listId);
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

function closeShoppingListStreams({ householdId, userId, token, tokenHash = token && hashToken(token) } = {}) {
  for (const streams of listStreams.values()) {
    for (const stream of streams) {
      if (householdId && stream.householdId !== String(householdId)) continue;
      if (userId && stream.userId !== String(userId)) continue;
      if (tokenHash && stream.tokenHash !== tokenHash) continue;
      stream.close();
    }
  }
}

function handleDatabaseChange(change) {
  const collection = change.ns.coll;
  if (collection === ShoppingList.collection.name) {
    const listId = String(change.documentKey._id);
    const streams = listStreams.get(listId);
    if (!streams) return;

    const message = `data: ${JSON.stringify({ listId })}\n\n`;
    for (const stream of streams) stream.send(message);
  } else if (collection === User.collection.name) {
    closeShoppingListStreams({ userId: change.documentKey._id });
  } else if (change.fullDocument?.tokenHash) {
    closeShoppingListStreams({ tokenHash: change.fullDocument.tokenHash });
  }
}

function startShoppingListEvents(db) {
  if (watcherStarted) return;
  watcherStarted = true;

  const pipeline = [
    { $match: { $or: [
      { 'ns.coll': ShoppingList.collection.name, operationType: { $in: ['insert', 'update', 'replace', 'delete'] } },
      { 'ns.coll': User.collection.name, operationType: { $in: ['update', 'replace', 'delete'] } },
      { 'ns.coll': RevokedToken.collection.name, operationType: 'insert' },
    ] } },
    { $project: { 'ns.coll': 1, documentKey: 1, 'fullDocument.tokenHash': 1 } },
  ];

  async function watch() {
    let cursor;
    try {
      cursor = db.watch(pipeline);
      // Open the cursor before accepting subscribers so the first snapshot covers earlier changes.
      const firstChange = await cursor.tryNext();
      watcherReady = true;
      if (firstChange) handleDatabaseChange(firstChange);
      for await (const change of cursor) handleDatabaseChange(change);
    } catch (error) {
      console.error('Shopping list change stream disconnected:', error.message);
    } finally {
      watcherReady = false;
      // Reconnecting clients fetch their current list after a watcher interruption.
      closeShoppingListStreams();
      await cursor?.close().catch(() => {});
      setTimeout(watch, WATCH_RETRY_MS).unref();
    }
  }

  void watch();
}

module.exports = { startShoppingListEvents, streamShoppingListEvents, closeShoppingListStreams };
