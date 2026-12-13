require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDatabase = require('./config/database.js');
const apiRouter = require('./routes/api.routes.js');
const { errorHandler, notFound } = require('./middleware/errorHandler.js');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/api', apiRouter);

app.use(notFound); // אחרי כל הנתיבים
app.use(errorHandler); // תמיד אחרון

async function startServer() {
  const missing = ['MONGODB_URI', 'JWT_SECRET'].filter((k) => !process.env[k]);
  if (missing.length) {
    throw new Error(`Missing env variables: ${missing.join(', ')}`);
  }

  await connectDatabase();

  app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error.message);
  process.exitCode = 1;
});