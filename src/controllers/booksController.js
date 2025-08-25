const booksService = require('../services/booksService');

async function getBooks(req, res) {
  try {
    const { page, limit } = req.query;
    const result = await booksService.listAvailableBooks(page, limit);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch books' });
  }
}

async function postCheckout(req, res) {
  try {
    const { bookId, userId } = req.body || {};
    if (!bookId || !userId) {
      return res.status(400).json({ error: 'bookId and userId are required' });
    }
    const updated = await booksService.checkoutBook(bookId, userId);
    if (!updated) {
      return res.status(409).json({ error: 'Book not available for checkout' });
    }
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to checkout book' });
  }
}

async function postReturn(req, res) {
  try {
    const { bookId } = req.body || {};
    if (!bookId) {
      return res.status(400).json({ error: 'bookId is required' });
    }
    const updated = await booksService.returnBook(bookId);
    if (!updated) {
      return res.status(409).json({ error: 'Book is not checked out' });
    }
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to return book' });
  }
}

module.exports = { getBooks, postCheckout, postReturn };


