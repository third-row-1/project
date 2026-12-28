const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { once } = require('node:events');
const { after, before, beforeEach, it } = require('node:test');
const express = require('express');
const jwt = require('jsonwebtoken');

const Household = require('../models/household.model.js');
const Product = require('../models/product.model.js');
const ShoppingList = require('../models/shoppingList.model.js');
const User = require('../models/user.model.js');
const router = require('../routes/api.routes.js');
const errorHandler = require('../middleware/error.middleware.js');
const {
  connectTestDatabase,
  clearTestDatabase,
  closeTestDatabase,
} = require('./testSetup.js');

const smallSize = { name: '500 מ״ל', value: 500 };
const largeSize = { name: '1.5 ליטר', value: 1500 };
let server;
let token;
let household;
let list;

before(async () => {
  process.env.JWT_SECRET = randomUUID();
  await connectTestDatabase();

  const app = express();
  app.use(express.json());
  app.use('/api', router);
  app.use(errorHandler);
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
});

beforeEach(async () => {
  await clearTestDatabase();
  household = await Household.create({ name: 'Test household' });
  const user = await User.create({
    userName: 'Test shopper',
    email: 'shopper@example.test',
    passwordHash: 'unused',
    householdList: [{ householdId: String(household._id), role: 'admin' }],
  });
  household.users.push(user._id);
  await household.save();

  list = await ShoppingList.create({
    name: 'Test shopping list',
    type: 'current_week',
    householdId: household._id,
  });
  token = jwt.sign({ sub: String(user._id) }, process.env.JWT_SECRET, { expiresIn: '5m' });
});

after(async () => {
  if (server) await new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  });
  await closeTestDatabase();
});

function createProduct(packageSizes) {
  return Product.create({
    productName: 'מים',
    category: 'משקאות ויין',
    unit: [{ name: 'יחידה', value: 1 }],
    packageSizes,
  });
}

function request(path, method = 'GET', body) {
  return fetch(`http://127.0.0.1:${server.address().port}/api${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

const itemsPath = () => `/lists/${list._id}/items`;

function addItem(product, data) {
  return request(itemsPath(), 'POST', {
    productId: product._id,
    quantity: 1,
    unit: 'יחידה',
    ...data,
  });
}

async function readItems() {
  const response = await request(`/households/${household._id}/lists/by-type/current_week`);
  assert.equal(response.status, 200);
  const [shoppingList] = await response.json();
  return shoppingList.items;
}

it('returns the selected package size on creation and when reloading the list', async () => {
  const product = await createProduct([smallSize, largeSize]);
  const response = await addItem(product, {
    packageSize: { ...largeSize, name: ` ${largeSize.name} ` },
  });
  assert.equal(response.status, 201);
  const item = await response.json();
  assert.deepEqual(item.packageSize, largeSize);
  assert.deepEqual((await readItems())[0].packageSize, largeSize);

  const update = await request(`${itemsPath()}/${item._id}`, 'PATCH', { packageSize: smallSize });
  assert.equal(update.status, 200);
  assert.deepEqual((await update.json()).packageSize, smallSize);
  assert.deepEqual((await readItems())[0].packageSize, smallSize);
});

it('rejects a size whose value differs from the product catalog', async () => {
  const product = await createProduct([smallSize]);
  const response = await addItem(product, { packageSize: { ...smallSize, value: 1500 } });
  assert.equal(response.status, 400);
  assert.equal((await response.json()).error, 'INVALID_PACKAGE_SIZE');
  assert.deepEqual(await readItems(), []);
});

it('adds a product without a package size', async () => {
  const product = await createProduct([]);
  const response = await addItem(product);
  assert.equal(response.status, 201);
  assert.equal((await response.json()).packageSize, undefined);
  assert.equal((await readItems())[0].packageSize, undefined);
});
