const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer;

// התחברות למסד נתונים זמני לפני הבדיקות
async function connectTestDatabase() {
    mongoServer = await MongoMemoryServer.create();

    const uri = mongoServer.getUri();

    await mongoose.connect(uri);
}

// ניקוי הנתונים בין הבדיקות
async function clearTestDatabase() {
    const collections = mongoose.connection.collections;

    for (const key in collections) {
        await collections[key].deleteMany({});
    }
}

// סגירת החיבור בסיום הבדיקות
async function closeTestDatabase() {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
    await mongoServer.stop();
}

module.exports = {
    connectTestDatabase,
    clearTestDatabase,
    closeTestDatabase
};