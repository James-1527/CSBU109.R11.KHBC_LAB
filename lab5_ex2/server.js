const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST', 'PUT', 'DELETE'] }
});

// 5001 is taken by a WSL/Docker service on this machine
const PORT = 5050;

// CORS: allow a Web UI on another origin to call this API
app.use(cors({
 origin: '*', // in production, list the exact origins, e.g. 'http://localhost:3000'
 methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
 allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.static(__dirname));
// Simulated in-memory database
let categories = [
 { id: 1, name: 'Electronics' },
 { id: 2, name: 'Accessories' }
];

let products = [
 { id: 1, name: 'Laptop Dell XPS 15', price: 35000000, categoryId: 1 },
 { id: 2, name: 'Logitech MX Master 3S Mouse', price: 2400000, categoryId: 2 }
];

let users = [
 { id: 1, email: 'admin@example.com', password: '123456', fullName: 'Admin', type: 'admin' },
 { id: 2, email: 'user@example.com', password: '123456', fullName: 'Normal User', type: 'normal' }
];

// AUTH ENDPOINTS
app.post('/api/v1/auth/register', (req, res) => {
  const { email, password, fullName, age, gender, type } = req.body;
  if (!email || !password || !fullName) {
    return res.status(400).json({ success: false, message: 'Email, password, and fullName are required' });
  }
  if (users.some(u => u.email === email)) {
    return res.status(409).json({ success: false, message: 'Email already exists' });
  }
  const newUser = {
    id: Date.now(),
    email,
    password,
    fullName,
    age: age || null,
    gender: gender || 'male',
    type: type || 'normal'
  };
  users.push(newUser);
  // Only sockets in the "admins" room get this; normal users never see it
  io.to('admins').emit('newUserRegistered', { id: newUser.id, fullName, email, type: newUser.type });
  const token = Buffer.from(JSON.stringify({ id: newUser.id, email: newUser.email, type: newUser.type })).toString('base64');
  res.status(201).json({ success: true, data: { token, user: { id: newUser.id, email, fullName, type: newUser.type } } });
});

app.post('/api/v1/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  }
  const user = users.find(u => u.email === email && u.password === password);
  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }
  const token = Buffer.from(JSON.stringify({ id: user.id, email: user.email, type: user.type })).toString('base64');
  res.json({ success: true, data: { token, user: { id: user.id, email: user.email, fullName: user.fullName, type: user.type } } });
});

app.get('/api/v1/auth/me', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ success: false, message: 'No token provided' });
  }
  try {
    const decoded = JSON.parse(Buffer.from(token, 'base64').toString());
    const user = users.find(u => u.id === decoded.id);
    if (!user) return res.status(401).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: { id: user.id, email: user.email, fullName: user.fullName, type: user.type } });
  } catch {
    res.status(401).json({ success: false, message: 'Invalid token' });
  }
});

// CATEGORY ENDPOINTS
app.get('/api/v1/categories', (req, res) => {
  res.json({ success: true, data: categories });
});

app.post('/api/v1/categories', (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ success: false, message: 'Category name is required' });
  const newCategory = { id: Date.now(), name };
  categories.push(newCategory);
  res.status(201).json({ success: true, data: newCategory });
});

app.put('/api/v1/categories/:id', (req, res) => {
  const id = Number(req.params.id);
  const { name } = req.body;
  if (!name) return res.status(400).json({ success: false, message: 'Category name is required' });
  const cat = categories.find(c => c.id === id);
  if (!cat) return res.status(404).json({ success: false, message: 'Category not found' });
  cat.name = name;
  res.json({ success: true, data: cat });
});

app.delete('/api/v1/categories/:id', (req, res) => {
  const id = Number(req.params.id);
  categories = categories.filter(c => c.id !== id);
  products = products.filter(p => p.categoryId !== id);
  res.json({ success: true, message: 'Category deleted' });
});

// PRODUCT ENDPOINTS
// GET - list all products (with optional category filter)
app.get('/api/v1/products', (req, res) => {
 const { categoryId } = req.query;
 const filtered = categoryId ? products.filter(p => p.categoryId == categoryId) : products;
 res.json({ success: true, count: filtered.length, data: filtered });
});
// POST - create a product
app.post('/api/v1/products', (req, res) => {
 const { name, price, categoryId } = req.body;
 if (!name || !price) {
 return res.status(400).json({ success: false, message: 'Product name and price are required!'
});
 }
 const newProduct = { id: Date.now(), name, price: Number(price), categoryId: Number(categoryId) || 1
};
 products.push(newProduct);
 res.status(201).json({ success: true, message: 'Product added successfully', data: newProduct
});
});
// PUT - update a product by id
app.put('/api/v1/products/:id', (req, res) => {
 const productId = Number(req.params.id);
 const { name, price, categoryId } = req.body;
 if (!name || !price) {
 return res.status(400).json({ success: false, message: 'Product name and price are required!' });
 }
 const product = products.find(p => p.id === productId);
 if (!product) {
 return res.status(404).json({ success: false, message: `Product ID ${productId} not found` });
 }
 product.name = name;
 product.price = Number(price);
 product.categoryId = Number(categoryId) || product.categoryId;

 // Broadcast product update to all connected clients
 io.to('products').emit('productUpdated', { product, updatedBy: 'admin' });

 res.json({ success: true, message: 'Product updated successfully', data: product });
});

// DELETE - remove a product by id
app.delete('/api/v1/products/:id', (req, res) => {
 const productId = Number(req.params.id);
 const exists = products.some(p => p.id === productId);
 if (!exists) {
 return res.status(404).json({ success: false, message: `Product ID ${productId} not found` });
 }
 products = products.filter(p => p.id !== productId);
 res.json({ success: true, message: `Deleted product ID ${productId}` });
});

app.get('/health', (req, res) => {
  res.status(200).json({ success: true, pid: process.pid, uptime: process.uptime() });
});

app.get('/crash', (req, res) => {
  setTimeout(() => { throw new Error('boom'); }, 0);
});

// The client sends its token in the handshake: io(origin, { auth: { token } })
io.on('connection', (socket) => {
  try {
    const user = JSON.parse(Buffer.from(socket.handshake.auth?.token || '', 'base64').toString());
    if (user.type === 'admin') socket.join('admins');
  } catch {
    // missing or invalid token: stay connected for public events, but not in the admins room
  }
  // Rooms are per-connection, so the client re-sends products:join after every reconnect
  socket.on('products:join', () => socket.join('products'));
  socket.on('products:leave', () => socket.leave('products'));
});

server.listen(PORT, () => {
 console.log(`Backend API with Socket.IO running at: http://localhost:${PORT}`);
});