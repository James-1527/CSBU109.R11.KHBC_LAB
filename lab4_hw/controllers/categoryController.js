const Category = require('../models/Category');
const Product = require('../models/Product');
const HttpError = require('../utils/httpError');

// GET /api/v1/categories
async function list(req, res) {
  res.json({ success: true, data: await Category.find().sort({ name: 1 }) });
}

// POST /api/v1/categories - a duplicate name is rejected by the unique index (409 in errorHandler)
async function create(req, res) {
  const category = await Category.create({ name: req.body?.name });
  res.status(201).json({ success: true, data: category });
}

// PUT /api/v1/categories/:id
async function update(req, res) {
  const category = await Category.findByIdAndUpdate(req.params.id, { name: req.body?.name }, { returnDocument: 'after', runValidators: true });
  if (!category) throw new HttpError(404, 'Category not found.');
  res.json({ success: true, data: category });
}

// DELETE /api/v1/categories/:id - refused while products still use it
async function remove(req, res) {
  if (await Product.exists({ categoryId: req.params.id })) {
    throw new HttpError(409, 'Cannot delete: this category still has products.');
  }
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) throw new HttpError(404, 'Category not found.');
  res.json({ success: true, message: 'Category deleted.' });
}

module.exports = { list, create, update, remove };
