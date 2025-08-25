const express = require('express');
const cors = require('cors');
const booksRouter = require('./routes/books');

function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());
  app.get('/health', (req, res) => res.json({ status: 'ok' }));
  app.use('/api', booksRouter);
  return app;
}

module.exports = { createApp };


