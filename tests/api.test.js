const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const { connectToDatabase } = require('../src/config/db');
const { createApp } = require('../src/app');
const Book = require('../src/models/Book');
const User = require('../src/models/User');

let app;
let mongod;
let user;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  await connectToDatabase(uri);
  app = createApp();
});

afterAll(async () => {
  await mongoose.connection.close();
  if (mongod) await mongod.stop();
});

beforeEach(async () => {
  await Book.deleteMany({});
  await User.deleteMany({});
  user = await User.create({ name: 'Test User', email: 'u@example.com', memberId: 'member-1' });
  await Book.insertMany([
    { title: 'Book A', author: 'Author A', isbn: '111' },
    { title: 'Book B', author: 'Author B', isbn: '222' },
  ]);
});

test('GET /api/books returns available books with pagination', async () => {
  const res = await request(app).get('/api/books?page=1&limit=1');
  expect(res.status).toBe(200);
  expect(res.body.items).toHaveLength(1);
  expect(res.body.total).toBe(2);
});

test('POST /api/checkout checks out a book', async () => {
  const book = await Book.findOne({ isbn: '111' });
  const res = await request(app)
    .post('/api/checkout')
    .send({ bookId: book._id.toString(), userId: user._id.toString() });
  expect(res.status).toBe(200);
  expect(res.body.isAvailable).toBe(false);
  expect(res.body.checkedOutBy).toBe(user._id.toString());
});

test('POST /api/checkout fails if book already checked out', async () => {
  const book = await Book.findOne({ isbn: '111' });
  await Book.updateOne({ _id: book._id }, { $set: { isAvailable: false, checkedOutBy: user._id } });
  const res = await request(app)
    .post('/api/checkout')
    .send({ bookId: book._id.toString(), userId: user._id.toString() });
  expect(res.status).toBe(409);
});

test('POST /api/return returns a checked out book', async () => {
  const book = await Book.findOne({ isbn: '222' });
  await Book.updateOne({ _id: book._id }, { $set: { isAvailable: false, checkedOutBy: user._id } });
  const res = await request(app)
    .post('/api/return')
    .send({ bookId: book._id.toString() });
  expect(res.status).toBe(200);
  expect(res.body.isAvailable).toBe(true);
  expect(res.body.checkedOutBy).toBe(null);
});

test('POST /api/return fails if book is not checked out', async () => {
  const book = await Book.findOne({ isbn: '222' });
  const res = await request(app)
    .post('/api/return')
    .send({ bookId: book._id.toString() });
  expect(res.status).toBe(409);
});


