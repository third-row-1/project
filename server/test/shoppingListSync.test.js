const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { randomUUID } = require('node:crypto');
const { once } = require('node:events');
const path = require('node:path');
const { test } = require('node:test');
const { setTimeout: delay } = require('node:timers/promises');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { MongoMemoryReplSet } = require('mongodb-memory-server');
const Household = require('../models/household.model.js');
const Product = require('../models/product.model.js');
const ShoppingList = require('../models/shoppingList.model.js');
const User = require('../models/user.model.js');

async function startServer(t, uri, secret) {
  const child = spawn(process.execPath, ['index.js'], {
    cwd: path.join(__dirname, '..'),
    env: { ...process.env, PORT: '0', MONGODB_URI: uri, JWT_SECRET: secret },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const exited = once(child, 'exit');
  t.after(async () => {
    child.kill();
    await exited;
  });

  let output = '';
  return new Promise((resolve, reject) => {
    child.stderr.on('data', (chunk) => { output += chunk; });
    child.stdout.on('data', (chunk) => {
      output += chunk;
      const match = output.match(/Server is running at http:\/\/localhost:(\d+)/);
      if (match) resolve(`http://127.0.0.1:${match[1]}/api`);
    });
    exited.then(([code]) => reject(new Error(`Server exited with code ${code}: ${output}`)), reject);
  });
}

async function request(server, token, endpoint, { method = 'GET', body, signal } = {}) {
  return fetch(server + endpoint, {
    method,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: signal ?? AbortSignal.timeout(5000),
  });
}

async function openEvents(t, server, token, listId) {
  const abort = new AbortController();
  t.after(() => abort.abort());
  const signal = AbortSignal.any([abort.signal, AbortSignal.timeout(12_000)]);
  const endpoint = `/lists/${listId}/events`;
  let response;
  for (let attempt = 0; attempt < 20; attempt++) {
    response = await request(server, token, endpoint, { signal });
    if (response.status !== 503) break;
    await response.body.cancel();
    await delay(150);
  }
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /^text\/event-stream/);
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = '';

  async function nextEvent() {
    while (true) {
      const end = buffer.indexOf('\n\n');
      if (end !== -1) {
        const frame = buffer.slice(0, end);
        buffer = buffer.slice(end + 2);
        if (frame.startsWith('data: ')) return JSON.parse(frame.slice(6));
        continue;
      }
      const { value, done } = await reader.read();
      if (done) return null;
      buffer += value;
    }
  }

  assert.deepEqual(await nextEvent(), { listId: null });
  return nextEvent;
}

test('shopping list events cross server processes and reach only authorized list members', { timeout: 20_000 }, async (t) => {
  const secret = randomUUID();
  const mongo = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  t.after(async () => {
    await mongoose.disconnect();
    await mongo.stop();
  });
  await mongoose.connect(mongo.getUri(), { dbName: 'smart_shopping' });

  async function createUser(household, role, name) {
    const user = await User.create({
      userName: name,
      email: `${name}@example.test`,
      passwordHash: 'fixture',
      householdList: [{ householdId: String(household._id), role }],
    });
    await Household.updateOne({ _id: household._id }, { $addToSet: { users: user._id } });
    return jwt.sign({ sub: String(user._id) }, secret, { expiresIn: '5m' });
  }

  const [household, otherHousehold] = await Household.create([{ name: 'Shared' }, { name: 'Separate' }]);
  const [admin, member, outsider] = await Promise.all([
    createUser(household, 'admin', 'admin'),
    createUser(household, 'member', 'member'),
    createUser(otherHousehold, 'admin', 'outsider'),
  ]);
  const [list, otherList] = await ShoppingList.create([
    { name: 'Weekly list', type: 'current_week', householdId: household._id },
    { name: 'Other list', type: 'current_week', householdId: otherHousehold._id },
  ]);
  const product = await Product.create({
    productName: 'Water', category: 'משקאות ויין', unit: [{ name: 'יחידה', value: 1 }],
  });

  const [firstServer, secondServer] = await Promise.all([
    startServer(t, mongo.getUri(), secret),
    startServer(t, mongo.getUri(), secret),
  ]);
  const listId = String(list._id);
  const itemsPath = `/lists/${listId}/items`;
  assert.equal((await request(firstServer, outsider, `/lists/${listId}/events`)).status, 403);
  const [adminEvent, memberEvent, outsiderEvent] = await Promise.all([
    openEvents(t, firstServer, admin, listId),
    openEvents(t, secondServer, member, listId),
    openEvents(t, secondServer, outsider, otherList._id),
  ]);

  const add = { method: 'POST', body: { productId: product._id, quantity: 1, unit: 'יחידה' } };
  const suggestion = await request(secondServer, member, itemsPath, add);
  assert.equal(suggestion.status, 201);
  const item = await suggestion.json();
  assert.deepEqual(item.statuses, ['user_suggested']);
  assert.deepEqual(await adminEvent(), { listId });
  assert.deepEqual(await memberEvent(), { listId });

  const itemPath = `${itemsPath}/${item._id}`;
  const approval = await request(firstServer, admin, itemPath, {
    method: 'PATCH', body: { statuses: ['user_suggested', 'approved'] },
  });
  assert.equal(approval.status, 200);
  assert.deepEqual(await memberEvent(), { listId });
  const saved = await request(secondServer, member, `/lists/${listId}`);
  assert.equal((await saved.json()).items[0].statuses.at(-1), 'approved');

  assert.equal((await request(firstServer, admin, itemPath, { method: 'DELETE' })).status, 204);
  assert.deepEqual(await memberEvent(), { listId });

  assert.equal((await request(firstServer, outsider, `/lists/${otherList._id}/items`, add)).status, 201);
  assert.deepEqual(await outsiderEvent(), { listId: String(otherList._id) });

  assert.equal((await request(firstServer, member, '/auth/logout', { method: 'POST' })).status, 204);
  assert.equal(await memberEvent(), null);
  assert.equal((await request(secondServer, member, `/lists/${listId}/events`)).status, 401);
});
