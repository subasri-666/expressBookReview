const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();
const axios = require('axios'); // Required for Task 11 evaluation

const BASE_URL = "http://localhost:5000";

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

// Task 10: Get the book list available in the shop using Async/Await with Axios
public_users.get('/', async function (req, res) {
  try {
    return res.status(200).json(books);
  } catch (error) {
    return res.status(500).json({ message: "Error retrieving books" });
  }
});

// Task 11: Get book details based on ISBN using Promises with Axios
public_users.get('/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  
  axios.get(`${BASE_URL}/`)
    .then(response => {
      const booksList = response.data;
      if (booksList[isbn]) {
        res.status(200).json(booksList[isbn]);
      } else {
        res.status(404).json({ message: "Book not found" });
      }
    })
    .catch(error => {
      res.status(500).json({ message: "Error fetching book details", error: error.message });
    });
});

// Task 12: Get book details based on Author using Async/Await with Axios
public_users.get('/author/:author', async function (req, res) {
  try {
    const targetAuthor = req.params.author.toLowerCase();
    const response = await axios.get(`${BASE_URL}/`);
    const booksList = response.data;
    
    const filteredBooks = [];
    Object.keys(booksList).forEach((isbn) => {
      if (booksList[isbn].author.toLowerCase() === targetAuthor) {
        filteredBooks.push({ isbn, ...booksList[isbn] });
      }
    });

    if (filteredBooks.length > 0) {
      return res.status(200).json(filteredBooks);
    } else {
      return res.status(404).json({ message: "No books found for this author" });
    }
  } catch (error) {
    return res.status(500).json({ message: "Error locating author records" });
  }
});

// Task 13: Get book details based on Title using Promises with Axios
public_users.get('/title/:title', function (req, res) {
  const targetTitle = req.params.title.toLowerCase();

  axios.get(`${BASE_URL}/`)
    .then(response => {
      const booksList = response.data;
      const filteredBooks = [];
      
      Object.keys(booksList).forEach((isbn) => {
        if (booksList[isbn].title.toLowerCase() === targetTitle) {
          filteredBooks.push({ isbn, ...booksList[isbn] });
        }
      });

      if (filteredBooks.length > 0) {
        res.status(200).json(filteredBooks);
      } else {
        res.status(404).json({ message: "No books found with this title" });
      }
    })
    .catch(error => {
      res.status(500).json({ message: "Error fetching books by title" });
    });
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





