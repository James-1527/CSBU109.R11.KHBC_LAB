require('dotenv').config();
const mongoose = require('mongoose');

// Mongoose creates the database and collections on first write
function connectDb() {
  return mongoose.connect(process.env.MONGO_URI);
}

module.exports = { connectDb };
