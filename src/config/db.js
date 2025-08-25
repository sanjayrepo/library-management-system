const mongoose = require('mongoose');

let isConnected = false;

async function connectToDatabase(mongoUri) {
  if (isConnected) return mongoose.connection;
  if (!mongoUri) {
    throw new Error('MONGODB_URI is not defined');
  }
  mongoose.set('strictQuery', true);
  await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 10000,
    maxPoolSize: 10,
    minPoolSize: 1,
    retryWrites: true,
  });
  isConnected = true;
  return mongoose.connection;
}

module.exports = { connectToDatabase };


