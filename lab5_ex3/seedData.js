const mongoose = require('mongoose');
const Category = require('./models/Category');
const Product = require('./models/Product');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/lab5_ex3';

async function seedData() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    await Product.deleteMany({});
    await Category.deleteMany({});

    const categories = await Category.insertMany([
      { name: 'Beverage' },
      { name: 'Fruit' },
      { name: 'Food' }
    ]);

    const now = new Date();
    const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000);

    const products = [
      { name: 'Coffee', categoryId: categories[0]._id, price: 5, quantity: 230, status: 'active', updatedAt: now },
      { name: 'Cobrew', categoryId: categories[0]._id, price: 5, quantity: 230, status: 'active', updatedAt: now },
      { name: 'Tea', categoryId: categories[0]._id, price: 3, quantity: 0, status: 'active', updatedAt: twoHoursAgo },
      { name: 'Apple', categoryId: categories[1]._id, price: 2, quantity: 82, status: 'active', updatedAt: now },
      { name: 'Banana', categoryId: categories[1]._id, price: 1, quantity: 0, status: 'active', updatedAt: twoHoursAgo },
      { name: 'Pinenaple', categoryId: categories[1]._id, price: 4, quantity: 0, status: 'active', updatedAt: twoHoursAgo },
      { name: 'Bread', categoryId: categories[2]._id, price: 10, quantity: 25, status: 'active', updatedAt: now },
      { name: 'Rice', categoryId: categories[2]._id, price: 8, quantity: 0, status: 'active', updatedAt: twoHoursAgo }
    ];

    await Product.insertMany(products);

    console.log('Database seeded successfully!');
    console.log(`Created ${categories.length} categories and ${products.length} products`);

    await mongoose.connection.close();
  } catch (error) {
    console.error('Error seeding data:', error.message);
    process.exit(1);
  }
}

seedData();
