require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDatabase = require('./config/database.js');
const User = require('./models/user.model.js');

async function run() {
  await connectDatabase();

  const email = 'dana@test.com'; // חייב להיות באותיות קטנות
  const password = '12345678';

  const existing = await User.findOne({ email });
  if (existing) {
    console.log('User already exists, skipping:', existing.email);
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await User.create({
    userName: 'Dana',
    email,
    phone: '0501234567',
    passwordHash,
  });

  console.log('Inserted user:', user.toJSON());
}

run()
  .catch((err) => {
    console.error('Insert failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());