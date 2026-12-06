require('dotenv').config();
const connectDatabase = require('./config/database.js');

const express = require('express');
const apiRouter = require('./routes/api.routes.js');

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use('/api', apiRouter);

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