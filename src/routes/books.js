const express = require('express');
const { getBooks, postCheckout, postReturn } = require('../controllers/booksController');

const router = express.Router();

// GET /api/books - list available books
router.get('/books', getBooks);

// POST /api/checkout - checkout a book
router.post('/checkout', postCheckout);

// POST /api/return - return a book
router.post('/return', postReturn);

module.exports = router;


