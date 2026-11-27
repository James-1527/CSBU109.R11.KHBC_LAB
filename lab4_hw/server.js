require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { connectDb } = require('./config/db');
const { UPLOAD_DIR } = require('./middlewares/upload');
const errorHandler = require('./middlewares/errorHandler');

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is missing in .env');
  process.exit(1);
}

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(UPLOAD_DIR));

app.use('/api/v1/auth', require('./routes/authRoutes'));
app.use('/api/v1/users', require('./routes/userRoutes'));
app.use('/api/v1/categories', require('./routes/categoryRoutes'));
app.use('/api/v1/products', require('./routes/productRoutes'));

// Serve the provided frontend - only these files, never .env or the backend code next to them
const FRONTEND_FILES = ['index.html', 'app.js', 'config.js', 'style.css'];
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('/:file', (req, res, next) =>
  FRONTEND_FILES.includes(req.params.file) ? res.sendFile(path.join(__dirname, req.params.file)) : next()
);

app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));
// Phải đặt sau tất cả route
app.use(errorHandler);

const PORT = process.env.PORT || 4000;
connectDb()
  .then(() => app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`)))
  .catch((err) => {
    console.error('Database init failed:', err.message);
    process.exit(1);
  });
