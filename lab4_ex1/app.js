const API_URL = 'http://localhost:5001/api/v1/products';

function showError(message) {
 const errorDiv = document.getElementById('errorMessage');
 errorDiv.textContent = message;
 errorDiv.style.display = 'block';
}

function hideError() {
 document.getElementById('errorMessage').style.display = 'none';
}

async function updateCategoryFilter() {
 try {
 const response = await fetch(API_URL);
 const result = await response.json();
 const categories = [...new Set(result.data.map(p => p.category))];
 const select = document.getElementById('categoryFilter');
 const currentValue = select.value;

 select.innerHTML = '<option value="">All Categories</option>';
 categories.forEach(cat => {
 const option = document.createElement('option');
 option.value = cat;
 option.textContent = cat;
 select.appendChild(option);
 });
 select.value = currentValue;
 } catch (error) {
 console.error('Error updating category filter:', error);
 }
}

async function fetchProducts() {
 try {
 hideError();
 const category = document.getElementById('categoryFilter').value;
 const url = category ? `${API_URL}?category=${category}` : API_URL;
 const response = await fetch(url);
 const result = await response.json();

 const tbody = document.querySelector('#productTable tbody');
 tbody.innerHTML = '';

 result.data.forEach(p => {
 const tr = document.createElement('tr');
 tr.id = `row-${p.id}`;
 tr.innerHTML = `
 <td>${p.id}</td>
 <td><span class="name-display">${p.name}</span><input type="text" class="name-input" style="display:none" value="${p.name}"></td>
 <td><span class="price-display">${new Intl.NumberFormat('en-US').format(p.price)} VND</span><input type="number" class="price-input" style="display:none" value="${p.price}"></td>
 <td><span class="category-display">${p.category}</span><input type="text" class="category-input" style="display:none" value="${p.category}"></td>
 <td>
 <button class="btn-edit" onclick="editProduct(${p.id})">Edit</button>
 <button class="btn-delete" onclick="deleteProduct(${p.id})">Delete</button>
 <button class="btn-save" style="display:none" onclick="saveProduct(${p.id})">Save</button>
 <button class="btn-cancel" style="display:none" onclick="cancelEdit(${p.id})">Cancel</button>
 </td>
 `;
 tbody.appendChild(tr);
 });
 updateCategoryFilter();
 } catch (error) {
 console.error('Error fetching products:', error);
 showError('Error fetching products: Failed to fetch');
 }
}

document.getElementById('productForm').addEventListener('submit', async (e) => {
 e.preventDefault();
 const productData = {
 name: document.getElementById('name').value,
 price: document.getElementById('price').value,
 category: document.getElementById('category').value
 };

 try {
 const response = await fetch(API_URL, {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify(productData)
 });

 if (response.ok) {
 document.getElementById('productForm').reset();
 fetchProducts();
 } else {
 const result = await response.json();
 showError('Error: ' + result.message);
 }
 } catch (error) {
 console.error('Error adding product:', error);
 showError('Error adding product: Failed to fetch');
 }
});

function editProduct(id) {
 const row = document.getElementById(`row-${id}`);
 row.querySelector('.name-display').style.display = 'none';
 row.querySelector('.name-input').style.display = 'inline';
 row.querySelector('.price-display').style.display = 'none';
 row.querySelector('.price-input').style.display = 'inline';
 row.querySelector('.category-display').style.display = 'none';
 row.querySelector('.category-input').style.display = 'inline';
 row.querySelector('.btn-edit').style.display = 'none';
 row.querySelector('.btn-delete').style.display = 'none';
 row.querySelector('.btn-save').style.display = 'inline';
 row.querySelector('.btn-cancel').style.display = 'inline';
}

async function saveProduct(id) {
 const row = document.getElementById(`row-${id}`);
 const name = row.querySelector('.name-input').value;
 const price = row.querySelector('.price-input').value;
 const category = row.querySelector('.category-input').value;

 try {
 const response = await fetch(`${API_URL}/${id}`, {
 method: 'PUT',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({ name, price, category })
 });

 if (response.ok) {
 fetchProducts();
 } else if (response.status === 404) {
 showError('Error: Product not found');
 } else {
 showError('Error: Invalid data');
 }
 } catch (error) {
 console.error('Error updating product:', error);
 showError('Error updating product: Failed to fetch');
 }
}

function cancelEdit(id) {
 fetchProducts();
}

async function deleteProduct(id) {
 if (!confirm('Are you sure you want to delete this?')) return;
 try {
 const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
 if (response.ok) {
 fetchProducts();
 } else {
 showError('Error deleting product');
 }
 } catch (error) {
 console.error('Error deleting product:', error);
 showError('Error deleting product: Failed to fetch');
 }
}

document.getElementById('categoryFilter').addEventListener('change', () => {
 fetchProducts();
});

fetchProducts();
