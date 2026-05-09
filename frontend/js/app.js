// =============================================
// ShopFlow - Main Application
// =============================================

const API = '/api';

// =============================================
// STATE
// =============================================
const State = {
  cart: JSON.parse(localStorage.getItem('sf_cart') || '[]'),
  user: JSON.parse(localStorage.getItem('sf_user') || 'null'),
  token: localStorage.getItem('sf_token') || null,
  currentPage: 1,
  currentFilters: { category: '', sort: 'newest', search: '' },
  currentProduct: null,
};

// =============================================
// UTILITY
// =============================================
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

function toast(msg, type = 'default') {
  const container = $('#toast-container');
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => el.remove(), 4000);
}

function formatPrice(n) {
  return '$' + Number(n).toFixed(2);
}

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function stars(rating) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;
  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(empty);
}

function discountPercent(price, original) {
  if (!original || original <= price) return 0;
  return Math.round(((original - price) / original) * 100);
}

async function apiFetch(endpoint, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (State.token) headers['Authorization'] = `Bearer ${State.token}`;
  const res = await fetch(API + endpoint, { ...options, headers });
  const data = await res.json();
  if (!data.success) throw new Error(data.message || 'API Error');
  return data;
}

// =============================================
// CART
// =============================================
function saveCart() {
  localStorage.setItem('sf_cart', JSON.stringify(State.cart));
  updateCartUI();
}

function addToCart(product, qty = 1) {
  const existing = State.cart.find(i => i._id === product._id);
  if (existing) {
    existing.qty = Math.min(existing.qty + qty, product.stock);
  } else {
    State.cart.push({ ...product, qty });
  }
  saveCart();
  toast(`${product.name} added to cart`, 'success');
}

function updateCartQty(id, delta) {
  const item = State.cart.find(i => i._id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) State.cart = State.cart.filter(i => i._id !== id);
  saveCart();
}

function removeFromCart(id) {
  State.cart = State.cart.filter(i => i._id !== id);
  saveCart();
}

function getCartTotal() {
  const subtotal = State.cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const shipping = subtotal >= 100 ? 0 : 9.99;
  const tax = subtotal * 0.08;
  return { subtotal, shipping, tax, total: subtotal + shipping + tax };
}

function updateCartUI() {
  const count = State.cart.reduce((sum, i) => sum + i.qty, 0);
  $$('.cart-count').forEach(el => {
    el.textContent = count;
    el.style.display = count > 0 ? 'flex' : 'none';
  });
  renderCartItems();
}

function renderCartItems() {
  const container = $('#cart-items');
  if (!container) return;

  if (State.cart.length === 0) {
    container.innerHTML = `<div class="cart-empty"><div class="cart-empty-icon">🛒</div><p>Your cart is empty</p></div>`;
    $('#cart-footer').style.display = 'none';
    return;
  }

  $('#cart-footer').style.display = 'block';
  container.innerHTML = State.cart.map(item => `
    <div class="cart-item">
      <img class="cart-item-img" src="${item.images?.[0] || 'https://via.placeholder.com/72'}" alt="${item.name}" loading="lazy">
      <div>
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">${formatPrice(item.price)}</div>
        <div class="cart-item-qty">
          <button class="cart-qty-btn" onclick="updateCartQty('${item._id}', -1)">−</button>
          <span class="cart-qty-num">${item.qty}</span>
          <button class="cart-qty-btn" onclick="updateCartQty('${item._id}', 1)">+</button>
        </div>
      </div>
      <button class="cart-remove" onclick="removeFromCart('${item._id}')">✕</button>
    </div>
  `).join('');

  const { subtotal, shipping, tax, total } = getCartTotal();
  $('#cart-subtotal').textContent = formatPrice(subtotal);
  $('#cart-shipping').textContent = shipping === 0 ? 'FREE' : formatPrice(shipping);
  $('#cart-tax').textContent = formatPrice(tax);
  $('#cart-total').textContent = formatPrice(total);
}

function openCart() {
  $('#cart-overlay').classList.add('open');
  $('#cart-panel').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  $('#cart-overlay').classList.remove('open');
  $('#cart-panel').classList.remove('open');
  document.body.style.overflow = '';
}

// =============================================
// PASSWORD VISIBILITY TOGGLE
// =============================================
function togglePassword(inputId, btn) {
  const input = $(`#${inputId}`);
  const isHidden = input.type === 'password';
  input.type = isHidden ? 'text' : 'password';
  btn.querySelector('.eye-closed').style.display = isHidden ? 'none'  : '';
  btn.querySelector('.eye-open').style.display  = isHidden ? ''     : 'none';
  input.focus();
}

// =============================================
// AUTH
// =============================================
function saveAuth(user, token) {
  State.user = user;
  State.token = token;
  localStorage.setItem('sf_user', JSON.stringify(user));
  localStorage.setItem('sf_token', token);
  updateAuthUI();
}

function logout() {
  State.user = null;
  State.token = null;
  localStorage.removeItem('sf_user');
  localStorage.removeItem('sf_token');
  updateAuthUI();
  toast('Logged out successfully');
  navigateTo('home');
}

function updateAuthUI() {
  const loggedIn = !!State.user;
  $$('.auth-logged-in').forEach(el => el.style.display = loggedIn ? '' : 'none');
  $$('.auth-logged-out').forEach(el => el.style.display = loggedIn ? 'none' : '');
  if (State.user) {
    $$('.user-name-display').forEach(el => el.textContent = State.user.name.split(' ')[0]);
  }
}

function openAuthModal(mode = 'login') {
  navigateTo(mode === 'register' ? 'signup' : mode);
}

function closeAuthModal() {
  // Go back to previous page or home
  navigateTo('home');
}

function setAuthMode(mode) {
  $('#auth-login-form').style.display = mode === 'login' ? 'block' : 'none';
  $('#auth-register-form').style.display = mode === 'register' ? 'block' : 'none';
  $('#auth-modal-title').textContent = mode === 'login' ? 'Welcome back' : 'Create account';
}

async function handleLogin(e) {
  e.preventDefault();
  const email = $('#login-email').value;
  const password = $('#login-password').value;
  const errEl = $('#login-error');
  errEl.style.display = 'none';
  try {
    const data = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    saveAuth(data.user, data.token);
    toast(`Welcome back, ${data.user.name.split(' ')[0]}!`, 'success');
    navigateTo('home');
  } catch (err) {
    errEl.textContent = err.message;
    errEl.style.display = 'block';
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const name = $('#reg-name').value;
  const email = $('#reg-email').value;
  const password = $('#reg-password').value;
  const errEl = $('#reg-error');
  errEl.style.display = 'none';
  try {
    const data = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password })
    });
    saveAuth(data.user, data.token);
    toast(`Welcome, ${data.user.name}!`, 'success');
    navigateTo('home');
  } catch (err) {
    errEl.textContent = err.message;
    errEl.style.display = 'block';
  }
}

// =============================================
// PRODUCTS
// =============================================
async function fetchProducts(page = 1) {
  const { category, sort, search } = State.currentFilters;
  let query = `?page=${page}&limit=12`;
  if (category) query += `&category=${encodeURIComponent(category)}`;
  if (sort) query += `&sort=${sort}`;
  if (search) query += `&search=${encodeURIComponent(search)}`;
  return apiFetch(`/products${query}`);
}

async function loadProducts(page = 1) {
  const grid = $('#products-grid');
  const pagination = $('#products-pagination');
  if (!grid) return;

  grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--text-muted)">Loading products...</div>';
  try {
    const data = await fetchProducts(page);
    State.currentPage = page;
    renderProductGrid(data.products, grid);
    renderPagination(data.pages, page, pagination);
    updateCategoryFilters(data.products);
  } catch (err) {
    grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--error)">Failed to load products.</div>';
    console.error(err);
  }
}

async function loadCategories() {
  try {
    const data = await apiFetch('/products/categories');
    const bar = $('#category-filter-bar');
    if (!bar) return;
    const chips = data.categories.map(cat => `
      <button class="filter-chip ${State.currentFilters.category === cat ? 'active' : ''}" 
        onclick="filterByCategory('${cat}')">${cat}</button>
    `).join('');
    bar.innerHTML = `<button class="filter-chip ${!State.currentFilters.category ? 'active' : ''}" onclick="filterByCategory('')">All</button>` + chips;
  } catch (err) {}
}

function updateCategoryFilters(products) {}

function renderProductGrid(products, container) {
  if (!products.length) {
    container.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:60px;color:var(--text-muted)">
      <div style="font-size:40px;margin-bottom:12px">🔍</div>
      <p>No products found. Try different filters.</p>
    </div>`;
    return;
  }
  container.innerHTML = products.map(p => {
    const disc = discountPercent(p.price, p.originalPrice);
    return `
    <article class="product-card" onclick="viewProduct('${p._id}')">
      <div class="product-img-wrap">
        <img class="product-img" src="${p.images?.[0] || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400'}" alt="${p.name}" loading="lazy">
        ${disc > 0 ? `<div class="product-discount">−${disc}%</div>` : ''}
        <div class="product-actions">
          <button class="product-action-btn" onclick="event.stopPropagation(); addToCartById('${p._id}')" title="Add to cart">🛒</button>
        </div>
      </div>
      <div class="product-info">
        <div class="product-category">${p.category}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-rating">
          <span class="stars">${stars(p.rating)}</span>
          <span class="review-count">(${p.reviewCount})</span>
        </div>
        <div class="product-pricing">
          <span class="product-price">${formatPrice(p.price)}</span>
          ${disc > 0 ? `<span class="product-original-price">${formatPrice(p.originalPrice)}</span>` : ''}
        </div>
        <button class="add-to-cart-btn" onclick="event.stopPropagation(); addToCartById('${p._id}', this)">Add to Cart</button>
      </div>
    </article>
    `;
  }).join('');
}

function renderPagination(pages, current, container) {
  if (!container || pages <= 1) { if(container) container.innerHTML = ''; return; }
  let html = '';
  for (let i = 1; i <= pages; i++) {
    html += `<button class="page-btn ${i === current ? 'active' : ''}" onclick="loadProducts(${i})">${i}</button>`;
  }
  container.innerHTML = html;
}

let _productCache = {};
async function viewProduct(id) {
  navigateTo('product-detail');
  const container = $('#product-detail-container');
  container.innerHTML = `<div style="text-align:center;padding:80px;color:var(--text-muted)">Loading...</div>`;
  try {
    const data = _productCache[id] ? { success: true, product: _productCache[id] } : await apiFetch(`/products/${id}`);
    _productCache[id] = data.product;
    State.currentProduct = data.product;
    renderProductDetail(data.product, container);
  } catch (err) {
    container.innerHTML = `<div style="text-align:center;padding:80px;color:var(--error)">Product not found.</div>`;
  }
}

function renderProductDetail(p, container) {
  const disc = discountPercent(p.price, p.originalPrice);
  const stockStatus = p.stock > 10 ? `<span class="stock-ok">✓ In stock (${p.stock} available)</span>`
    : p.stock > 0 ? `<span class="stock-low">⚠ Only ${p.stock} left</span>`
    : `<span class="stock-none">✕ Out of stock</span>`;

  container.innerHTML = `
    <div style="margin-bottom:20px">
      <button class="btn btn-ghost" onclick="navigateTo('shop')">← Back to Shop</button>
    </div>
    <div class="product-detail-grid">
      <div>
        <img class="detail-img-main" src="${p.images?.[0] || 'https://via.placeholder.com/600'}" alt="${p.name}">
      </div>
      <div>
        <div class="detail-category">${p.category}</div>
        <h1 class="detail-name">${p.name}</h1>
        <div class="detail-rating">
          <span class="detail-stars">${stars(p.rating)}</span>
          <span style="color:var(--text-dim);font-size:14px">${p.rating.toFixed(1)} · ${p.reviewCount} reviews</span>
        </div>
        <p class="detail-description">${p.description}</p>
        <div class="detail-price-row">
          <span class="detail-price">${formatPrice(p.price)}</span>
          ${disc > 0 ? `<span class="detail-original-price">${formatPrice(p.originalPrice)}</span>` : ''}
          ${disc > 0 ? `<span class="detail-badge">−${disc}%</span>` : ''}
        </div>
        <div class="detail-stock">${stockStatus}</div>
        ${p.stock > 0 ? `
        <div class="qty-row">
          <div class="qty-control">
            <button class="qty-btn" onclick="changeDetailQty(-1)">−</button>
            <input class="qty-num" id="detail-qty" type="number" value="1" min="1" max="${p.stock}">
            <button class="qty-btn" onclick="changeDetailQty(1)">+</button>
          </div>
          <span style="color:var(--text-muted);font-size:13px">Max ${p.stock}</span>
        </div>
        <div class="detail-btn-row">
          <button class="detail-add-cart" onclick="addDetailToCart()">Add to Cart</button>
        </div>
        ` : ''}
        <div style="margin-top:24px;display:flex;gap:8px;flex-wrap:wrap">
          ${(p.tags || []).map(t => `<span class="tag">${t}</span>`).join('')}
        </div>
      </div>
    </div>
    <div class="reviews-section">
      <div class="section-header">
        <h2 class="section-title">Reviews <span>(${p.reviewCount})</span></h2>
      </div>
      <div id="reviews-list">
        ${p.reviews && p.reviews.length ? p.reviews.map(r => `
          <div class="review-card">
            <div class="review-header">
              <span class="reviewer-name">${r.name}</span>
              <span class="review-date">${formatDate(r.createdAt)}</span>
            </div>
            <div style="color:var(--accent);font-size:13px;margin-bottom:8px">${stars(r.rating)}</div>
            <p style="font-size:14px;color:var(--text-dim)">${r.comment}</p>
          </div>
        `).join('') : '<p style="color:var(--text-muted)">No reviews yet. Be the first!</p>'}
      </div>
    </div>
  `;
}

function changeDetailQty(delta) {
  const input = $('#detail-qty');
  if (!input) return;
  const max = parseInt(input.max);
  input.value = Math.max(1, Math.min(max, parseInt(input.value) + delta));
}

function addDetailToCart() {
  if (!State.currentProduct) return;
  const qty = parseInt($('#detail-qty')?.value || 1);
  addToCart(State.currentProduct, qty);
}

async function addToCartById(id, btn) {
  try {
    let product = _productCache[id];
    if (!product) {
      const data = await apiFetch(`/products/${id}`);
      _productCache[id] = data.product;
      product = data.product;
    }
    addToCart(product);
  } catch (err) {
    toast('Failed to add to cart', 'error');
  }
}

function filterByCategory(cat) {
  State.currentFilters.category = cat;
  loadProducts(1);
  $$('.filter-chip').forEach(el => el.classList.remove('active'));
  // Re-render handled by loadCategories
  loadCategories();
}

// =============================================
// CHECKOUT
// =============================================
function openCheckout() {
  if (State.cart.length === 0) { toast('Your cart is empty', 'error'); return; }
  if (!State.user) { closeCart(); openAuthModal('login'); toast('Please log in to checkout'); return; }
  closeCart();
  populateCheckoutSummary();
  $('#checkout-modal').classList.add('open');
}

function populateCheckoutSummary() {
  const { subtotal, shipping, tax, total } = getCartTotal();
  const el = $('#checkout-order-summary');
  if (!el) return;
  el.innerHTML = `
    ${State.cart.map(i => `
      <div class="cart-summary-row">
        <span>${i.name} × ${i.qty}</span>
        <span>${formatPrice(i.price * i.qty)}</span>
      </div>
    `).join('')}
    <hr class="form-divider">
    <div class="cart-summary-row"><span>Subtotal</span><span>${formatPrice(subtotal)}</span></div>
    <div class="cart-summary-row"><span>Shipping</span><span>${shipping === 0 ? 'FREE' : formatPrice(shipping)}</span></div>
    <div class="cart-summary-row"><span>Tax (8%)</span><span>${formatPrice(tax)}</span></div>
    <div class="cart-total-row"><span>Total</span><span>${formatPrice(total)}</span></div>
  `;
}

async function handleCheckout(e) {
  e.preventDefault();
  const errEl = $('#checkout-error');
  errEl.style.display = 'none';

  const shippingAddress = {
    fullName: $('#co-name').value,
    street: $('#co-street').value,
    city: $('#co-city').value,
    state: $('#co-state').value,
    zipCode: $('#co-zip').value,
    country: $('#co-country').value || 'US'
  };
  const paymentMethod = $('input[name="payment"]:checked')?.value || 'card';
  const items = State.cart.map(i => ({ productId: i._id, quantity: i.qty }));

  try {
    const data = await apiFetch('/orders', {
      method: 'POST',
      body: JSON.stringify({ items, shippingAddress, paymentMethod })
    });
    State.cart = [];
    saveCart();
    $('#checkout-modal').classList.remove('open');
    toast(`Order ${data.order.orderNumber} placed successfully!`, 'success');
    navigateTo('orders');
  } catch (err) {
    errEl.textContent = err.message;
    errEl.style.display = 'block';
  }
}

// =============================================
// ORDERS
// =============================================
async function loadOrders() {
  const container = $('#orders-list');
  if (!container) return;
  if (!State.user) { container.innerHTML = '<p style="color:var(--text-muted)">Please log in to view orders.</p>'; return; }

  container.innerHTML = '<p style="color:var(--text-muted)">Loading orders...</p>';
  try {
    const data = await apiFetch('/orders/my');
    if (!data.orders.length) {
      container.innerHTML = `
        <div style="text-align:center;padding:60px;color:var(--text-muted)">
          <div style="font-size:40px;margin-bottom:12px">📦</div>
          <p>No orders yet. Start shopping!</p>
          <button class="btn btn-primary" style="margin-top:16px" onclick="navigateTo('shop')">Browse Products</button>
        </div>`;
      return;
    }
    container.innerHTML = data.orders.map(order => `
      <div class="order-card">
        <div class="order-card-header">
          <div>
            <div class="order-num">${order.orderNumber}</div>
            <div style="font-size:13px;color:var(--text-muted);margin-top:2px">${formatDate(order.createdAt)}</div>
          </div>
          <div style="display:flex;align-items:center;gap:12px">
            <span class="order-status status-${order.orderStatus}">${order.orderStatus.charAt(0).toUpperCase() + order.orderStatus.slice(1)}</span>
            <span style="font-size:16px;font-weight:700">${formatPrice(order.totalAmount)}</span>
          </div>
        </div>
        <div class="order-items-list">
          ${order.items.map(i => `
            <div class="order-item-row">
              <img class="order-item-img" src="${i.image || 'https://via.placeholder.com/48'}" alt="${i.name}">
              <span class="order-item-name">${i.name}</span>
              <span class="order-item-qty">× ${i.quantity}</span>
              <span class="order-item-price">${formatPrice(i.price * i.quantity)}</span>
            </div>
          `).join('')}
        </div>
        <div class="order-card-footer">
          <span style="font-size:13px;color:var(--text-muted)">
            Shipped to: ${order.shippingAddress.city}, ${order.shippingAddress.state}
          </span>
          <span style="font-size:13px;color:var(--text-dim)">
            Payment: <strong style="color:var(--text)">${order.paymentStatus}</strong>
          </span>
        </div>
      </div>
    `).join('');
  } catch (err) {
    container.innerHTML = '<p style="color:var(--error)">Failed to load orders.</p>';
  }
}

// =============================================
// FEATURED PRODUCTS (Home)
// =============================================
async function loadFeaturedProducts() {
  try {
    const data = await apiFetch('/products?featured=true&limit=4');
    const grid = $('#featured-products-grid');
    if (!grid) return;
    renderProductGrid(data.products, grid);
  } catch (err) {}
}

// =============================================
// NAVIGATION (SPA — History API / pushState)
// =============================================

const ROUTES = {
  '/':        'home',
  '/home':    'home',
  '/shop':    'shop',
  '/orders':  'orders',
  '/login':   'login',
  '/signup':  'signup',
};

function navigateTo(view, addToHistory = true) {
  // Normalise aliases
  if (view === 'register') view = 'signup';

  const path = (view === 'home') ? '/' : `/${view}`;
  if (addToHistory && window.location.pathname !== path) {
    window.history.pushState({ view }, '', path);
  }
  _activateView(view);
}

function _activateView(view) {
  $$('.view').forEach(v => v.classList.remove('active'));
  const target = $(`#view-${view}`);
  if (target) {
    target.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (view === 'home')   loadFeaturedProducts();
  if (view === 'shop')   { loadProducts(1); loadCategories(); }
  if (view === 'orders') loadOrders();

  $$('.nav-link').forEach(el => {
    el.classList.toggle('active', el.dataset.view === view);
  });
}

function handleRoute() {
  const path = window.location.pathname.toLowerCase().replace(/\/$/, '') || '/';
  const view = ROUTES[path] || 'home';
  _activateView(view);
}

// =============================================
// HERO PRODUCT SHOWCASE
// =============================================
async function loadHeroProduct() {
  try {
    const data = await apiFetch('/products?featured=true&limit=1');
    const p = data.products[0];
    if (!p) return;
    const imgEl = $('#hero-product-img');
    const nameEl = $('#hero-product-name');
    const priceEl = $('#hero-product-price');
    if (imgEl) imgEl.src = p.images?.[0] || '';
    if (nameEl) nameEl.textContent = p.name;
    if (priceEl) priceEl.textContent = formatPrice(p.price);
  } catch (err) {}
}

// =============================================
// SEARCH
// =============================================
let searchDebounce;
function handleSearch(val) {
  clearTimeout(searchDebounce);
  searchDebounce = setTimeout(() => {
    State.currentFilters.search = val;
    if (val) navigateTo('shop');
    loadProducts(1);
  }, 400);
}

// =============================================
// INIT
// =============================================
document.addEventListener('DOMContentLoaded', () => {
  // Hide loader
  setTimeout(() => {
    const loader = $('#page-loader');
    if (loader) { loader.style.opacity = '0'; setTimeout(() => loader.remove(), 400); }
  }, 600);

  updateAuthUI();
  updateCartUI();
  loadHeroProduct();

  // History API routing
  window.addEventListener('popstate', handleRoute);
  handleRoute(); // handle initial URL on page load

  // Search
  const searchInput = $('#nav-search-input');
  if (searchInput) searchInput.addEventListener('input', e => handleSearch(e.target.value));

  // Sort
  const sortSelect = $('#sort-select');
  if (sortSelect) sortSelect.addEventListener('change', e => {
    State.currentFilters.sort = e.target.value;
    loadProducts(1);
  });

  // Close modals on overlay click
  $$('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', e => { if (e.target === overlay) overlay.classList.remove('open'); });
  });
  $('#cart-overlay')?.addEventListener('click', closeCart);

  // Auth forms
  $('#login-form')?.addEventListener('submit', handleLogin);
  $('#register-form')?.addEventListener('submit', handleRegister);

  // Checkout form
  $('#checkout-form')?.addEventListener('submit', handleCheckout);

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeCart();
      $$('.modal-overlay.open').forEach(m => m.classList.remove('open'));
      const path = window.location.pathname;
      if (path === '/login' || path === '/signup') navigateTo('home');
    }
  });
});