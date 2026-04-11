// NordicMart B2B Portal — Frontend App
const API = '/api';
let currentUser = null;
let cart = [];
const CATEGORY_EMOJI = { Grains:'🌾', Dairy:'🧀', Sweeteners:'🍯', Preserves:'🍓', Vegetables:'🍄', Beverages:'🧃' };

// ---- Auth ----
async function login(email, password) {
  const res = await fetch(`${API}/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Login failed');
  localStorage.setItem('nm_token', data.token);
  localStorage.setItem('nm_user', JSON.stringify(data.retailer));
  currentUser = data.retailer;
  return data.retailer;
}

function logout() {
  localStorage.removeItem('nm_token'); localStorage.removeItem('nm_user');
  currentUser = null; cart = [];
  showPage('login');
}

function getToken() { return localStorage.getItem('nm_token'); }

async function authFetch(url, opts = {}) {
  return fetch(url, { ...opts, headers: { ...opts.headers, Authorization: `Bearer ${getToken()}` } });
}

// ---- Routing ----
function showPage(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));
  const pages = { login: 'login-page', catalog: 'catalog-page', orders: 'orders-page', 'cart-view': 'cart-page' };
  const el = document.getElementById(pages[name]);
  if (el) { el.classList.remove('hidden'); el.classList.add('active'); }
  if (name === 'catalog') loadCatalog();
  if (name === 'orders') loadOrders();
  if (name === 'cart-view') renderCart();
  updateUserDisplay();
  updateCartCounts();
}

function updateUserDisplay() {
  if (!currentUser) return;
  ['user-name','user-name-2','user-name-3'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = currentUser.store_name || currentUser.name;
  });
}

function updateCartCounts() {
  const count = cart.reduce((s, i) => s + i.quantity, 0);
  ['cart-count','cart-count-2','cart-count-3'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = count;
  });
}

// ---- Catalog ----
async function loadCatalog() {
  const grid = document.getElementById('product-grid');
  grid.innerHTML = '<div class="loading">Loading products…</div>';
  try {
    const [prodRes, catRes] = await Promise.all([
      authFetch(`${API}/products`),
      authFetch(`${API}/products/categories/list`)
    ]);
    const products = await prodRes.json();
    const categories = await catRes.json();
    populateCategoryFilter(categories);
    renderProducts(products);
  } catch (e) { grid.innerHTML = `<div class="error-msg">Failed to load: ${e.message}</div>`; }
}

function populateCategoryFilter(categories) {
  const sel = document.getElementById('category-filter');
  sel.innerHTML = '<option value="">All Categories</option>';
  categories.forEach(cat => {
    const opt = document.createElement('option'); opt.value = cat; opt.textContent = cat;
    sel.appendChild(opt);
  });
}

function renderProducts(products) {
  const grid = document.getElementById('product-grid');
  if (!products.length) { grid.innerHTML = '<div class="empty-state">No products found.</div>'; return; }
  grid.innerHTML = products.map(p => {
    const emoji = CATEGORY_EMOJI[p.category] || '📦';
    return `
    <div class="product-card">
      <div class="product-img">${emoji}</div>
      <div class="product-body">
        <div class="product-category">${p.category}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-desc">${p.description || ''}</div>
        <div class="product-meta">
          <div class="product-price">SEK ${Number(p.price_sek).toFixed(2)}</div>
          <div class="product-unit">per ${p.unit}</div>
        </div>
        <div class="qty-row">
          <input type="number" id="qty-${p.id}" value="${p.min_order_qty}" min="${p.min_order_qty}" max="9999" />
          <button class="btn btn-primary" onclick="addToCart(${p.id},'${p.name.replace(/'/g,"\\'")}',${p.price_sek},'${p.unit}')">
            Add to Cart
          </button>
        </div>
      </div>
    </div>`;
  }).join('');
}

async function filterProducts() {
  const search = document.getElementById('search-input').value;
  const category = document.getElementById('category-filter').value;
  const params = new URLSearchParams();
  if (search) params.append('search', search);
  if (category) params.append('category', category);
  const res = await authFetch(`${API}/products?${params}`);
  const products = await res.json();
  renderProducts(products);
}

// ---- Cart ----
function addToCart(productId, name, price, unit) {
  const qty = parseInt(document.getElementById(`qty-${productId}`).value) || 1;
  const existing = cart.find(i => i.product_id === productId);
  if (existing) { existing.quantity += qty; }
  else { cart.push({ product_id: productId, name, unit_price: parseFloat(price), quantity: qty, unit }); }
  updateCartCounts();
  const btn = document.querySelector(`button[onclick*="addToCart(${productId},"]`);
  if (btn) { btn.textContent = 'Added ✓'; setTimeout(() => btn.textContent = 'Add to Cart', 1500); }
}

function renderCart() {
  const container = document.getElementById('cart-items');
  const summary = document.getElementById('cart-summary');
  const empty = document.getElementById('cart-empty');
  const success = document.getElementById('order-success');
  success.classList.add('hidden');

  if (!cart.length) {
    container.innerHTML = ''; summary.classList.add('hidden'); empty.classList.remove('hidden'); return;
  }
  empty.classList.add('hidden'); summary.classList.remove('hidden');
  let total = 0;
  container.innerHTML = cart.map((item, i) => {
    const subtotal = item.unit_price * item.quantity;
    total += subtotal;
    return `
    <div class="cart-item">
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-qty">Qty: ${item.quantity} × SEK ${item.unit_price.toFixed(2)}</div>
      </div>
      <div class="cart-item-price">SEK ${subtotal.toFixed(2)}</div>
      <button class="btn btn-danger btn-sm" onclick="removeFromCart(${i})">Remove</button>
    </div>`;
  }).join('');
  document.getElementById('cart-total').textContent = `SEK ${total.toFixed(2)}`;
}

function removeFromCart(index) { cart.splice(index, 1); renderCart(); updateCartCounts(); }

async function placeOrder() {
  const notes = document.getElementById('order-notes').value;
  try {
    document.getElementById('place-order-btn').textContent = 'Placing…';
    const res = await authFetch(`${API}/orders`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        retailer_id: currentUser.id,
        retailer_name: currentUser.store_name || currentUser.name,
        items: cart, notes
      })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    cart = []; updateCartCounts();
    document.getElementById('cart-items').innerHTML = '';
    document.getElementById('cart-summary').classList.add('hidden');
    document.getElementById('order-success').classList.remove('hidden');
    document.getElementById('order-success-msg').textContent = `Order #${data.id} placed successfully!`;
  } catch (e) {
    alert(`Order failed: ${e.message}`);
    document.getElementById('place-order-btn').textContent = 'Place Order';
  }
}

// ---- Orders ----
async function loadOrders() {
  const list = document.getElementById('orders-list');
  list.innerHTML = '<div class="loading">Loading orders…</div>';
  try {
    const res = await authFetch(`${API}/orders?retailer_id=${currentUser.id}`);
    const orders = await res.json();
    if (!orders.length) { list.innerHTML = '<div class="empty-state">No orders yet.</div>'; return; }
    list.innerHTML = orders.map(o => `
      <div class="order-card">
        <div class="order-header">
          <div>
            <strong>Order #${o.id}</strong>
            <div class="order-id">${o.retailer_name}</div>
          </div>
          <div style="text-align:right">
            <span class="status-badge status-${o.status}">${o.status}</span>
            <div class="order-date">${new Date(o.created_at).toLocaleDateString()}</div>
          </div>
        </div>
        <ul class="order-items-list">
          ${(o.items || []).filter(i=>i&&i.product_name).map(i =>
            `<li>${i.product_name} × ${i.quantity}</li>`).join('')}
        </ul>
        <div class="order-total">Total: SEK ${Number(o.total_amount).toFixed(2)}</div>
      </div>`).join('');
  } catch (e) { list.innerHTML = `<div class="error-msg">Failed: ${e.message}</div>`; }
}

// ---- Init ----
document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const errEl = document.getElementById('login-error');
  errEl.classList.add('hidden');
  try {
    const user = await login(
      document.getElementById('email').value,
      document.getElementById('password').value
    );
    currentUser = user;
    showPage('catalog');
  } catch (err) {
    errEl.textContent = err.message; errEl.classList.remove('hidden');
  }
});

document.querySelectorAll('[data-page]').forEach(el => {
  el.addEventListener('click', () => showPage(el.dataset.page));
});

['logout-btn','logout-btn-2','logout-btn-3'].forEach(id => {
  const btn = document.getElementById(id);
  if (btn) btn.addEventListener('click', logout);
});

document.getElementById('place-order-btn').addEventListener('click', placeOrder);
document.getElementById('search-input').addEventListener('input', filterProducts);
document.getElementById('category-filter').addEventListener('change', filterProducts);

// Check existing session
const savedUser = localStorage.getItem('nm_user');
if (savedUser && getToken()) {
  currentUser = JSON.parse(savedUser);
  showPage('catalog');
} else {
  showPage('login');
}
