const products = [
  { id: 1, name: 'Sunday Ceramic Mug', category: 'Home', price: 28, art: '☕', color: '#e8d9c7', description: 'A handmade favorite for slow mornings.', badge: 'Bestseller' },
  { id: 2, name: 'Solstice Table Lamp', category: 'Home', price: 86, art: '◉', color: '#e9d4bd', description: 'A warm little glow for your favorite corner.', badge: 'New' },
  { id: 3, name: 'Everywhere Tote', category: 'Accessories', price: 34, art: '▱', color: '#d7dfcd', description: 'Room for the essentials and then some.' },
  { id: 4, name: 'Soft Hours Throw', category: 'Home', price: 72, art: '▤', color: '#e8cfc4', description: 'Cloud-soft cotton for a cozy afternoon.' },
  { id: 5, name: 'Wildflower Candle', category: 'Wellness', price: 24, art: '♨', color: '#e8e4c9', description: 'A gentle, garden-inspired scent.' },
  { id: 6, name: 'Pebble Stoneware Vase', category: 'Home', price: 42, art: '♧', color: '#d6dce0', description: 'A sculptural home for your favorite stems.' },
  { id: 7, name: 'Little Rituals Journal', category: 'Wellness', price: 19, art: '▧', color: '#ded7e5', description: 'Make a little room for your thoughts.', badge: 'Popular' },
  { id: 8, name: 'Daylight Sunglasses', category: 'Accessories', price: 48, art: '⌕', color: '#e6d6bc', description: 'Easygoing frames for brighter days.' }
];

const money = value => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
const productGrid = document.getElementById('productGrid');
const cartDrawer = document.getElementById('cartDrawer');
const overlay = document.getElementById('overlay');
const authModal = document.getElementById('authModal');
const checkoutModal = document.getElementById('checkoutModal');
let cart = readCart();
let userEmail = sessionStorage.getItem('northstar-demo-email') || '';
let authMode = 'signin';
let pendingCheckout = false;
let toastTimer;

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem('northstar-cart') || '[]');
    return Array.isArray(saved) ? saved.filter(item => products.some(product => product.id === item.id) && Number.isInteger(item.qty) && item.qty > 0) : [];
  } catch {
    return [];
  }
}

function saveCart() {
  localStorage.setItem('northstar-cart', JSON.stringify(cart));
}

function renderProducts() {
  const query = document.getElementById('searchInput').value.trim().toLowerCase();
  const category = document.getElementById('categoryFilter').value;
  const sort = document.getElementById('sortSelect').value;
  let visible = products.filter(product => {
    const matchesQuery = `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(query);
    return matchesQuery && (category === 'all' || product.category === category);
  });
  if (sort === 'low') visible.sort((a, b) => a.price - b.price);
  if (sort === 'high') visible.sort((a, b) => b.price - a.price);
  if (sort === 'name') visible.sort((a, b) => a.name.localeCompare(b.name));

  document.getElementById('resultCount').textContent = `${visible.length} ${visible.length === 1 ? 'thoughtful find' : 'thoughtful finds'}`;
  productGrid.innerHTML = visible.length ? visible.map(product => `
    <article class="product-card">
      <div class="product-image" style="--product-bg:${product.color}">
        ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ''}
        <span class="product-art" aria-hidden="true">${product.art}</span>
        <button class="quick-add" type="button" data-add="${product.id}" aria-label="Add ${product.name} to bag">+</button>
      </div>
      <div class="product-details"><p class="product-category">${product.category}</p><div class="product-line"><h3>${product.name}</h3><span class="product-price">${money(product.price)}</span></div><p class="product-description">${product.description}</p></div>
    </article>`).join('') : '<div class="no-results"><h3>No finds this time.</h3><p>Try another search or browse all categories.</p></div>';
}

function renderCart() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const total = cart.reduce((sum, item) => sum + products.find(product => product.id === item.id).price * item.qty, 0);
  document.getElementById('cartCount').textContent = count;
  document.getElementById('drawerCount').textContent = count ? `(${count})` : '';
  document.getElementById('subtotal').textContent = money(total);
  document.getElementById('cartItems').innerHTML = cart.map(item => {
    const product = products.find(entry => entry.id === item.id);
    return `<article class="cart-row"><div class="cart-thumb" style="--product-bg:${product.color}" aria-hidden="true">${product.art}</div><div><h3>${product.name}</h3><span class="cart-price">${money(product.price)}</span><div class="quantity-controls"><button type="button" data-quantity="${product.id}" data-change="-1" aria-label="Remove one ${product.name}">−</button><span>${item.qty}</span><button type="button" data-quantity="${product.id}" data-change="1" aria-label="Add one ${product.name}">+</button></div></div><button class="remove-item" type="button" data-remove="${product.id}">Remove</button></article>`;
  }).join('');
  document.getElementById('emptyCart').hidden = cart.length > 0;
  document.getElementById('cartSummary').hidden = cart.length === 0;
  document.getElementById('checkoutTotal').textContent = money(total);
}

function setAccountButton() {
  const button = document.getElementById('accountButton');
  button.textContent = userEmail ? 'Sign out' : 'Sign in';
  button.setAttribute('aria-label', userEmail ? `Sign out ${userEmail}` : 'Sign in');
}

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2300);
}

function openCart() {
  overlay.hidden = false;
  cartDrawer.classList.add('open');
  cartDrawer.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
}

function closeLayers() {
  overlay.hidden = true;
  cartDrawer.classList.remove('open');
  cartDrawer.setAttribute('aria-hidden', 'true');
  authModal.hidden = true;
  checkoutModal.hidden = true;
  document.body.classList.remove('modal-open');
}

function openModal(modal) {
  overlay.hidden = false;
  authModal.hidden = modal !== authModal;
  checkoutModal.hidden = modal !== checkoutModal;
  cartDrawer.classList.remove('open');
  cartDrawer.setAttribute('aria-hidden', 'true');
  document.body.classList.add('modal-open');
  const focusTarget = modal.querySelector('input');
  if (focusTarget) setTimeout(() => focusTarget.focus(), 0);
}

function openCheckout() {
  if (!cart.length) return;
  if (!userEmail) {
    pendingCheckout = true;
    openModal(authModal);
    return;
  }
  document.getElementById('checkoutEmail').textContent = userEmail;
  document.getElementById('checkoutEmailInput').value = userEmail;
  openModal(checkoutModal);
}

function setAuthMode(mode) {
  authMode = mode;
  document.querySelectorAll('.auth-tab').forEach(tab => tab.classList.toggle('active', tab.dataset.authMode === mode));
  document.getElementById('authTitle').textContent = mode === 'signin' ? 'Good to see you.' : 'Make yourself at home.';
  document.getElementById('authSubmit').innerHTML = `${mode === 'signin' ? 'Sign in' : 'Create account'} <span>→</span>`;
  document.getElementById('authError').textContent = '';
  document.getElementById('authPassword').autocomplete = mode === 'signin' ? 'current-password' : 'new-password';
}

productGrid.addEventListener('click', event => {
  const button = event.target.closest('[data-add]');
  if (!button) return;
  const id = Number(button.dataset.add);
  const existing = cart.find(item => item.id === id);
  if (existing) existing.qty += 1;
  else cart.push({ id, qty: 1 });
  saveCart();
  renderCart();
  showToast(`${products.find(product => product.id === id).name} added to your bag`);
});

document.getElementById('cartItems').addEventListener('click', event => {
  const remove = event.target.closest('[data-remove]');
  const quantity = event.target.closest('[data-quantity]');
  if (remove) cart = cart.filter(item => item.id !== Number(remove.dataset.remove));
  if (quantity) {
    const item = cart.find(entry => entry.id === Number(quantity.dataset.quantity));
    if (item) item.qty += Number(quantity.dataset.change);
    cart = cart.filter(entry => entry.qty > 0);
  }
  saveCart();
  renderCart();
});

document.getElementById('searchInput').addEventListener('input', renderProducts);
document.getElementById('categoryFilter').addEventListener('change', renderProducts);
document.getElementById('sortSelect').addEventListener('change', renderProducts);
document.getElementById('openCart').addEventListener('click', openCart);
document.getElementById('closeCart').addEventListener('click', closeLayers);
document.getElementById('continueShopping').addEventListener('click', closeLayers);
document.getElementById('checkoutButton').addEventListener('click', openCheckout);
overlay.addEventListener('click', closeLayers);
document.querySelectorAll('[data-close-modal]').forEach(button => button.addEventListener('click', closeLayers));
document.querySelectorAll('[data-auth-mode]').forEach(button => button.addEventListener('click', () => setAuthMode(button.dataset.authMode)));

document.getElementById('accountButton').addEventListener('click', () => {
  if (userEmail) {
    userEmail = '';
    sessionStorage.removeItem('northstar-demo-email');
    setAccountButton();
    showToast('You have signed out');
  } else {
    pendingCheckout = false;
    setAuthMode('signin');
    openModal(authModal);
  }
});

document.getElementById('authForm').addEventListener('submit', event => {
  event.preventDefault();
  const email = document.getElementById('authEmail').value.trim();
  const password = document.getElementById('authPassword').value;
  if (!email || password.length < 6) {
    document.getElementById('authError').textContent = 'Enter a valid email and a password of at least 6 characters.';
    return;
  }
  userEmail = email;
  sessionStorage.setItem('northstar-demo-email', email);
  setAccountButton();
  document.getElementById('authForm').reset();
  const continueToCheckout = pendingCheckout;
  pendingCheckout = false;
  if (continueToCheckout) openCheckout();
  else {
    closeLayers();
    showToast(authMode === 'signin' ? 'Signed in for this demo session' : 'Demo account created for this session');
  }
});

document.getElementById('checkoutForm').addEventListener('submit', event => {
  event.preventDefault();
  if (!cart.length) return;
  cart = [];
  saveCart();
  renderCart();
  document.getElementById('checkoutForm').reset();
  closeLayers();
  showToast('Demo order placed — no payment was taken. Thank you!');
});

document.getElementById('newsletterForm').addEventListener('submit', event => {
  event.preventDefault();
  document.getElementById('newsletterMessage').textContent = 'Thanks for joining us — this demo does not save email addresses.';
  event.currentTarget.reset();
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !overlay.hidden) closeLayers();
});

renderProducts();
renderCart();
setAccountButton();
