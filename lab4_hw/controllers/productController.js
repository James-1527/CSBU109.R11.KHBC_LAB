const Product = require('../models/Product');
const Category = require('../models/Category');
const HttpError = require('../utils/httpError');

// Pick known fields and make sure categoryId points to a real category
async function readProduct(body = {}) {
  const { name, categoryId, quantity, price } = body;
  if (!categoryId) throw new HttpError(400, 'categoryId is required.');
  if (!(await Category.exists({ _id: categoryId }))) {
    throw new HttpError(400, 'categoryId does not reference an existing category.');
  }
  return { name, categoryId, quantity, price };
}

// GET /api/v1/products?categoryId=
async function list(req, res) {
  const filter = req.query.categoryId ? { categoryId: req.query.categoryId } : {};
  res.json({ success: true, data: await Product.find(filter).sort({ _id: 1 }) });
}

// POST /api/v1/products
async function create(req, res) {
  const product = await Product.create(await readProduct(req.body));
  res.status(201).json({ success: true, data: product });
}

// PUT /api/v1/products/:id
async function update(req, res) {
  const product = await Product.findByIdAndUpdate(req.params.id, await readProduct(req.body), { returnDocument: 'after', runValidators: true });
  if (!product) throw new HttpError(404, 'Product not found.');
  res.json({ success: true, data: product });
}

// DELETE /api/v1/products/:id
async function remove(req, res) {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw new HttpError(404, 'Product not found.');
  res.json({ success: true, message: 'Product deleted.' });
}

module.exports = { list, create, update, remove };
