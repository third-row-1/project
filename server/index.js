require('dotenv').config();
const connectDatabase = require('./config/database.js');

const express = require('express');
const apiRouter = require('./routes/api.routes.js');
const authRouter = require('./routes/auth.routes.js');
const userRouter = require('./routes/users.routes.js');
const { errorHandler } = require('./middleware/errorHandler.js');

const app = express();
const cors = require('cors');
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/routes/auth.routes.js', authRouter);
app.use('/routes/users.routes.js', userRouter);
app.use('/api.routes.js', apiRouter);

app.use(errorHandler); // תמיד אחרי כל הנתיבים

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
