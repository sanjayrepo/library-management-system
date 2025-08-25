const Book = require('../models/Book');

async function listAvailableBooks(page = 1, limit = 20) {
  const safePage = Math.max(parseInt(page, 10) || 1, 1);
  const rawLimit = parseInt(limit, 10) || 20;
  const safeLimit = Math.min(Math.max(rawLimit, 1), 100);
  const skip = (safePage - 1) * safeLimit;

  const [items, total] = await Promise.all([
    Book.find({ isAvailable: true })
      .select('-__v')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    Book.countDocuments({ isAvailable: true }),
  ]);
  return { items, page: safePage, limit: safeLimit, total };
}

async function checkoutBook(bookId, userId) {
  return Book.findOneAndUpdate(
    { _id: bookId, isAvailable: true },
    { $set: { isAvailable: false, checkedOutBy: userId, checkedOutAt: new Date() } },
    { new: true }
  ).select('-__v');
}

async function returnBook(bookId) {
  return Book.findOneAndUpdate(
    { _id: bookId, isAvailable: false },
    { $set: { isAvailable: true, checkedOutBy: null, checkedOutAt: null } },
    { new: true }
  ).select('-__v');
}

module.exports = { listAvailableBooks, checkoutBook, returnBook };


