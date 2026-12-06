
const mongoose = require('mongoose');

function connectDatabase() {
  return mongoose.connect(process.env.MONGODB_URI, {
    dbName: 'nerd_cart',
  });
}

module.exports = connectDatabase;  