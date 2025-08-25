const dotenv = require('dotenv');
const { connectToDatabase } = require('../src/config/db');
const Book = require('../src/models/Book');

dotenv.config();

async function run() {
  try {
    await connectToDatabase(process.env.MONGODB_URI);
    const count = await Book.estimatedDocumentCount();
    if (count > 0) {
      console.log('Books collection already has documents, skipping seed.');
      process.exit(0);
    }
    const books = [
      { title: 'The Pragmatic Programmer', author: 'Andrew Hunt', isbn: '9780201616224' },
      { title: 'Clean Code', author: 'Robert C. Martin', isbn: '9780132350884' },
      { title: 'Design Patterns', author: 'Erich Gamma', isbn: '9780201633610' },
      { title: 'You Don’t Know JS Yet', author: 'Kyle Simpson', isbn: '9781098124045' }
    ];
    await Book.insertMany(books);
    console.log('Seed completed: inserted', books.length, 'books');
    process.exit(0);
  } catch (err) {
    console.error('Seed failed', err);
    process.exit(1);
  }
}

run();


