const mongoose = require('mongoose');
const toJSON = require('./toJSON');

const categorySchema = new mongoose.Schema({
  name: { type: String, required: [true, 'name is required.'], unique: true, trim: true },
}, { toJSON });

module.exports = mongoose.model('Category', categorySchema);
