const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Initialize SQLite Database in memory for the POC
const db = new sqlite3.Database(':memory:');

db.serialize(() => {
    // Create Books Table
    db.run(`CREATE TABLE books (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT,
        author TEXT,
        price REAL,
        stock INTEGER
    )`);

    // Insert Dummy Book Data
    const stmt = db.prepare("INSERT INTO books (title, author, price, stock) VALUES (?, ?, ?, ?)");
    stmt.run("The Pragmatic Programmer", "Andy Hunt & Dave Thomas", 39.99, 10);
    stmt.run("Clean Code", "Robert C. Martin", 42.50, 5);
    stmt.run("You Don't Know JS", "Kyle Simpson", 25.00, 15);
    stmt.finalize();
});

// API Endpoints
// 1. Get all books
app.get('/api/books', (req, res) => {
    db.all("SELECT * FROM books", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// 2. Simple Checkout / Purchase Book
app.post('/api/checkout', (req, res) => {
    const { bookId } = req.body;
    db.get("SELECT stock FROM books WHERE id = ?", [bookId], (err, row) => {
        if (!row || row.stock <= 0) {
            return res.status(400).json({ success: false, message: "Book out of stock or not found!" });
        }
        
        db.run("UPDATE books SET stock = stock - 1 WHERE id = ?", [bookId], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true, message: "Purchase successful! Enjoy your reading." });
        });
    });
});

// Fallback to serve the UI HTML file
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Bookstore POC running on http://localhost:${PORT}`);
});
