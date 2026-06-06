const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public'))); // Serves static files from public folder

// Mock Database (In-memory storage for POC)
let books = [
    { id: 1, title: "The Clean Coder", author: "Robert C. Martin", price: 35 },
    { id: 2, title: "Introduction to Algorithms", author: "Thomas H. Cormen", price: 45 },
    { id: 3, title: "Head First Design Patterns", author: "Eric Freeman", price: 50 }
];
let orders = [];

// API Route: Fetch all books
app.get('/api/books', (req, res) => {
    res.json(books);
});

// API Route: Place an order
app.post('/api/orders', (req, res) => {
    const { cart, totalAmount } = req.body;
    const newOrder = {
        orderId: `ORD-${Date.now()}`,
        cart,
        totalAmount,
        date: new Date().toISOString()
    };
    orders.push(newOrder);
    res.status(201).json({ message: "Order placed successfully!", order: newOrder });
});

// Catch-all Middleware to serve index.html for any remaining GET requests
app.use((req, res, next) => {
    if (req.method === 'GET') {
        res.sendFile(path.join(__dirname, 'public', 'index.html'));
    } else {
        next();
    }
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running live on port ${PORT}`);
});
