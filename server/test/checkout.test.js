const mongoose = require('mongoose');
const { MongoMemoryReplSet } = require('mongodb-memory-server');

let mongoServer;

async function connectTestDatabase() {
  mongoServer = await MongoMemoryReplSet.create({
    replSet: {
      count: 1,
      storageEngine: 'wiredTiger',
    },
  });

  const uri = mongoServer.getUri();

  await mongoose.connect(uri);
}

async function clearTestDatabase() {
  const collections = mongoose.connection.collections;

  for (const collectionName of Object.keys(collections)) {
    await collections[collectionName].deleteMany({});
  }
}

async function closeTestDatabase() {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();

  if (mongoServer) {
    await mongoServer.stop();
  }
}

module.exports = {
  connectTestDatabase,
  clearTestDatabase,
  closeTestDatabase,
};
