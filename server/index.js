const dns = require('node:dns');
dns.setServers(['1.1.1.1', '8.8.8.8']);
require('dotenv').config();
const connectDatabase = require('./config/database.js');
const express = require('express');
const mongoose = require('mongoose');
const apiRouter = require('./routes/api.routes.js');
const { startShoppingListEvents } = require('./services/shoppingListEvents.service.js');
const cors = require('cors');
const notFound = require('./middleware/notFound.middleware.js');
const errorHandler = require('./middleware/error.middleware.js');

const port = process.env.PORT || 3000;
const app = express();

app.use(cors());
app.use(express.json());
app.use('/api', apiRouter);
app.use(notFound);
app.use(errorHandler);

async function startServer() {
  await connectDatabase();
  startShoppingListEvents(mongoose.connection.db);
  console.log('Connected to MongoDB');

  const server = app.listen(port, () => {
    console.log(`Server is running at http://localhost:${server.address().port}`);
  });
}

startServer().catch((error) => {
  console.error('Could not connect to MongoDB:', error.message);
  process.exitCode = 1;
});
