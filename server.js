const express = require('express');
const mongoose = require('mongoose');
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

const app = express();

app.use(express.json());

const uri = "mongodb+srv://logyfawzi64_db_user:8baifeQvEsMRaHts@my-project.10cuaqg.mongodb.net/lab6?retryWrites=true&w=majority";

const bookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  author: { type: String, required: true },
  year: Number,
  available: { type: Boolean, default: true },
});

const Book = mongoose.model('Book', bookSchema);


const badId = (id, res) => {
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ error: 'Invalid book id' });
    return true;
  }
  return false;
};


app.get('/books', async (req, res) => {
  try {
    const books = await Book.find();
    res.json(books);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


app.get('/books/:id', async (req, res) => {
  if (badId(req.params.id, res)) return;
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ error: 'Book not found' });
    res.json(book);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


app.post('/books', async (req, res) => {
  const { title, author, year } = req.body || {};

  if (!title || !author) {
    return res.status(400).json({ error: 'title and author are required' });
  }

  try {
    const newBook = await Book.create({ title, author, year });
    res.status(201).json(newBook);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


app.put('/books/:id', async (req, res) => {
  if (badId(req.params.id, res)) return;

  const { title, author, year } = req.body || {};

  if (!title || !author) {
    return res.status(400).json({ error: 'title and author are required' });
  }

  try {
    const book = await Book.findByIdAndUpdate(
      req.params.id,
      { title, author, year },
      { new: true, runValidators: true }
    );
    if (!book) return res.status(404).json({ error: 'Book not found' });
    res.json(book);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


app.patch('/books/:id/borrow', async (req, res) => {
  if (badId(req.params.id, res)) return;
  try {
    const book = await Book.findByIdAndUpdate(
      req.params.id,
      { available: false },
      { new: true }
    );
    if (!book) return res.status(404).json({ error: 'Book not found' });
    res.json(book);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


app.patch('/books/:id/return', async (req, res) => {
  if (badId(req.params.id, res)) return;
  try {
    const book = await Book.findByIdAndUpdate(
      req.params.id,
      { available: true },
      { new: true }
    );
    if (!book) return res.status(404).json({ error: 'Book not found' });
    res.json(book);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/books/:id', async (req, res) => {
  if (badId(req.params.id, res)) return;
  try {
    const removed = await Book.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ error: 'Book not found' });
    res.json(removed);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


const start = async () => {
  try {
  await mongoose.connect(uri) ;
    console.log('Successful Connection to MongoDB');

      
    }
   catch (error) {
    console.log(error);
  }
}
start();