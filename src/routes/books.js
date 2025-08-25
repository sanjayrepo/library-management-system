const express = require('express');
const Book = require('../models/Book');

const router = express.Router();

// GET /api/books - list available books
router.get('/books', async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limitRaw = parseInt(req.query.limit, 10) || 20;
    const limit = Math.min(Math.max(limitRaw, 1), 100);
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      Book.find({ isAvailable: true })
        .select('-__v')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Book.countDocuments({ isAvailable: true }),
    ]);

    res.json({ items, page, limit, total });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch books' });
  }
});

// POST /api/checkout - checkout a book
router.post('/checkout', async (req, res) => {
  try {
    const { bookId, userId } = req.body || {};
    if (!bookId || !userId) {
      return res.status(400).json({ error: 'bookId and userId are required' });
    }

    const updated = await Book.findOneAndUpdate(
      { _id: bookId, isAvailable: true },
      { $set: { isAvailable: false, checkedOutBy: userId, checkedOutAt: new Date() } },
      { new: true }
    ).select('-__v');

    if (!updated) {
      return res.status(409).json({ error: 'Book not available for checkout' });
    }
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to checkout book' });
  }
});

// POST /api/return - return a book
router.post('/return', async (req, res) => {
  try {
    const { bookId } = req.body || {};
    if (!bookId) {
      return res.status(400).json({ error: 'bookId is required' });
    }

    const updated = await Book.findOneAndUpdate(
      { _id: bookId, isAvailable: false },
      { $set: { isAvailable: true, checkedOutBy: null, checkedOutAt: null } },
      { new: true }
    ).select('-__v');

    if (!updated) {
      return res.status(409).json({ error: 'Book is not checked out' });
    }
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to return book' });
  }
});

module.exports = router;


