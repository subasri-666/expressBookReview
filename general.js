const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();
const axios = require('axios'); // Required for Task 11 async/promise implementation


// Registration Route
public_users.post("/register", (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required" });
  }

  const userExists = users.some(user => user.username === username);
  if (userExists) {
    return res.status(409).json({ message: "Username already exists" });
  }

  users.push({ username, password });
  return res.status(201).json({ message: "Customer successfully registered. Now you can login" });
});


// Task 10: Get the book list available in the shop using Async/Await
public_users.get('/', async function (req, res) {
  try {
    // Simulating an asynchronous fetch of the local books data repository
    const getBooks = () => Promise.resolve(books);
    const bookList = await getBooks();
    return res.status(200).json(bookList);
  } catch (error) {
    return res.status(500).json({ message: "Error retrieving books", error: error.message });
  }
});


// Task 11: Get book details based on ISBN using Promises
public_users.get('/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  
  const findByIsbn = new Promise((resolve, reject) => {
    if (books[isbn]) {
      resolve(books[isbn]);
    } else {
      reject({ status: 404, message: "Book not found" });
    }
  });

  findByIsbn
    .then((book) => res.status(200).json(book))
    .catch((err) => res.status(err.status).json({ message: err.message }));
});


// Task 12: Get book details based on Author using Async/Await
public_users.get('/author/:author', async function (req, res) {
  try {
    const targetAuthor = req.params.author.toLowerCase();
    
    const findByAuthor = () => {
      return new Promise((resolve) => {
        const filteredBooks = [];
        Object.keys(books).forEach((isbn) => {
          if (books[isbn].author.toLowerCase() === targetAuthor) {
            filteredBooks.push({ isbn, ...books[isbn] });
          }
        });
        resolve(filteredBooks);
      });
    };

    const results = await findByAuthor();
    if (results.length > 0) {
      return res.status(200).json(results);
    } else {
      return res.status(404).json({ message: "No books found for this author" });
    }
  } catch (error) {
    return res.status(500).json({ message: "Error locating author records" });
  }
});


// Task 13: Get book details based on Title using Promises
public_users.get('/title/:title', function (req, res) {
  const targetTitle = req.params.title.toLowerCase();

  const findByTitle = new Promise((resolve, reject) => {
    const filteredBooks = [];
    Object.keys(books).forEach((isbn) => {
      if (books[isbn].title.toLowerCase() === targetTitle) {
        filteredBooks.push({ isbn, ...books[isbn] });
      }
    });

    if (filteredBooks.length > 0) {
      resolve(filteredBooks);
    } else {
      reject({ status: 404, message: "No books found with this title" });
    }
  });

  findByTitle
    .then((results) => res.status(200).json(results))
    .catch((err) => res.status(err.status).json({ message: err.message }));
});


// Get book reviews by ISBN
public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  if (books[isbn]) {
    return res.status(200).json(books[isbn].reviews);
  } else {
    return res.status(404).json({ message: "Book reviews not found" });
  }
});

module.exports = {
  general: public_users
};
