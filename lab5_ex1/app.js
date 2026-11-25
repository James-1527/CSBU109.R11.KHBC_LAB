const API_URL = 'http://localhost:5000/api/v1/products';

// Initialize Socket.IO connection (no auth token needed for demo)
const socket = io('http://localhost:5000', {
  auth: { token: 'demo-token' },
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
  reconnectionAttempts: 5
});

// Socket connection events
socket.on('connect', () => {
  console.log('Connected to server via Socket.IO');
  socket.emit('products:join'); // Join products room
});

socket.on('disconnect', () => {
  console.log('Disconnected from server');
});

socket.on('connect_error', (error) => {
  console.error('Socket connection error:', error);
});

function toast(message, type = 'info') {
  const div = document.createElement('div');
  div.textContent = message;
  div.style.cssText = `
    position: fixed; top: 20px; right: 20px; padding: 15px 20px;
    background: ${type === 'info' ? '#17a2b8' : '#dc3545'};
    color: white; border-radius: 4px; z-index: 9999; max-width: 400px;
  `;
  document.body.appendChild(div);
  setTimeout(() => div.remove(), 3000);
}

function applyProductUpdate(updatedProduct) {
  const row = document.getElementById(`row-${updatedProduct.id}`);
  if (!row) return;
  row.querySelector('.name-display').textContent = updatedProduct.name;
  row.querySelector('.price-display').textContent = new Intl.NumberFormat('en-US').format(updatedProduct.price) + ' VND';
  row.querySelector('.category-display').textContent = updatedProduct.category;
}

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

socket.on('productUpdated', ({ product, updatedBy }) => {
  applyProductUpdate(product);
  toast(`"${product.name}" was just updated!`, 'info');
});

fetchProducts();
