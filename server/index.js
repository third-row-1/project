const dns = require('node:dns');

dns.setServers(['8.8.8.8', '1.1.1.1']);

require('dotenv').config();
const connectDatabase = require('./config/database.js');
const express = require('express');
const apiRouter = require('./routes/api.routes.js');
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
  console.log('Connected to MongoDB');

  app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
  });
}

startServer().catch((error) => {
  console.error('Could not connect to MongoDB:', error.message);
  process.exitCode = 1;
});
