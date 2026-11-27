const express = require('express');
const mongoose = require('mongoose');
const Product = require('./models/Product');
const { startDailyInventoryReportJob } = require('./jobs/dailyInventoryReport');
const { startAutoArchiveJob } = require('./jobs/autoArchiveJob');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/lab5_ex3';

app.use(express.json());

async function connectDB() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');
  } catch (error) {
    console.error('Failed to connect to MongoDB:', error.message);
    process.exit(1);
  }
}

app.put('/api/v1/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity, price, name } = req.body;

    const updateData = {};
    if (quantity !== undefined) updateData.quantity = quantity;
    if (price !== undefined) updateData.price = price;
    if (name !== undefined) updateData.name = name;
    updateData.updatedAt = new Date(); // findByIdAndUpdate skips pre('save'), so set it here

    const product = await Product.findByIdAndUpdate(id, updateData, { new: true });

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json(product);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/v1/products', async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

async function startServer() {
  await connectDB();

  startDailyInventoryReportJob();
  startAutoArchiveJob();

  app.listen(PORT, () => {
    console.log(`API server running on http://localhost:${PORT}`);
    console.log('All cron jobs started. Press Ctrl+C to stop.');
  });
}

startServer().catch(error => {
  console.error('Failed to start server:', error.message);
  process.exit(1);
});

process.on('SIGINT', () => {
  console.log('\nShutting down...');
  mongoose.connection.close();
  process.exit(0);
});
