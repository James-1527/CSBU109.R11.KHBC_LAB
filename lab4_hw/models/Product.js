const mongoose = require('mongoose');
const toJSON = require('./toJSON');

const productSchema = new mongoose.Schema({
  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: [true, 'categoryId is required.'] },
  name: { type: String, required: [true, 'name is required.'], trim: true },
  quantity: {
    type: Number,
    default: 0,
    min: [0, 'quantity must be a non-negative integer.'],
    validate: { validator: Number.isInteger, message: 'quantity must be a non-negative integer.' },
  },
  price: { type: Number, default: 0, min: [0, 'price must be a non-negative number.'] },
}, { toJSON });

module.exports = mongoose.model('Product', productSchema);
