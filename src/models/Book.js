const mongoose = require('mongoose');

const BookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, index: true },
    author: { type: String, required: true, index: true },
    isbn: { type: String, required: true, unique: true, index: true },
    isAvailable: { type: Boolean, default: true, index: true },
    checkedOutBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    checkedOutAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Book', BookSchema);


