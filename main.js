import './style.css';

// Initial Data
const defaultMenu = [
  { id: 1, name: 'Margherita Pizza', category: 'Pizza', price: 12.99, description: 'Classic mozzarella and tomato sauce.', image: '/images/pizza.png' },
  { id: 2, name: 'Pepperoni Pizza', category: 'Pizza', price: 14.99, description: 'Spicy pepperoni with mozzarella cheese.', image: '/images/pizza.png' },
  { id: 3, name: 'Classic Burger', category: 'Burger', price: 9.99, description: 'Beef patty, lettuce, tomato, cheese.', image: '/images/burger.png' },
  { id: 4, name: 'Double Cheese Burger', category: 'Burger', price: 12.99, description: 'Double beef, double cheese, bacon.', image: '/images/burger.png' },
  { id: 5, name: 'Lemonade', category: 'Drinks', price: 4.99, description: 'Freshly squeezed lemons with mint.', image: '/images/drink.png' },
  { id: 6, name: 'Chocolate Cake', category: 'Desserts', price: 7.99, description: 'Rich chocolate layer cake.', image: '/images/dessert.png' }
];

// App State
let menuItems = JSON.parse(localStorage.getItem('menuItems')) || defaultMenu;
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let orders = JSON.parse(localStorage.getItem('orders')) || [];
let currentCategory = 'All';
let isAdminLoggedIn = sessionStorage.getItem('isAdminLoggedIn') === 'true';

// Initialize App
function init() {
  if(!localStorage.getItem('menuItems')) localStorage.setItem('menuItems', JSON.stringify(menuItems));
  setupRouter();
  setupNav();
  setupTheme();
  updateCartBadge();
  window.addEventListener('hashchange', handleRoute);
  handleRoute();
}

// Router
function setupRouter() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <!-- Home Page -->
    <div id="page-home" class="page">
      <section class="hero">
        <div class="hero-content">
          <h1>Experience Savoria</h1>
          <p>Delight your senses with our exquisite menu. Crafted with passion, served with love.</p>
          <a href="#menu" class="btn btn-primary" style="font-size: 1.2rem; padding: 15px 30px;">Explore Menu</a>
        </div>
      </section>
      <section class="section">
        <div class="section-header">
          <h2>Why Choose Us</h2>
        </div>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 30px; text-align: center;">
          <div><i class="fa-solid fa-leaf" style="font-size: 3rem; color: var(--primary-color); margin-bottom: 20px;"></i><h3>Fresh Ingredients</h3><p>Locally sourced, daily prepared.</p></div>
          <div><i class="fa-solid fa-truck-fast" style="font-size: 3rem; color: var(--primary-color); margin-bottom: 20px;"></i><h3>Fast Service</h3><p>Hot food served quickly.</p></div>
          <div><i class="fa-solid fa-face-smile" style="font-size: 3rem; color: var(--primary-color); margin-bottom: 20px;"></i><h3>Cozy Atmosphere</h3><p>A place to relax and enjoy.</p></div>
        </div>
      </section>
    </div>

    <!-- Menu Page -->
    <div id="page-menu" class="page section">
      <div class="section-header">
        <h2>Our Main Courses</h2>
      </div>
      <div class="menu-controls">
        <div class="categories" id="menu-categories"></div>
        <div class="search-bar">
          <i class="fa-solid fa-search" style="color: var(--text-light)"></i>
          <input type="text" id="menu-search" placeholder="Search delicious food...">
        </div>
      </div>
      <div class="menu-grid" id="menu-grid"></div>
    </div>

    <!-- Cart Page -->
    <div id="page-cart" class="page section">
      <div class="section-header">
        <h2>Your Cart</h2>
      </div>
      <div class="cart-layout">
        <div id="cart-items-container"></div>
        <div class="cart-summary">
          <h3>Order Summary</h3>
          <div id="cart-summary-details"></div>
          <a href="#checkout" class="btn btn-primary cart-btn-full" style="margin-top:20px; text-align:center;">Proceed to Checkout</a>
        </div>
      </div>
    </div>

    <!-- Checkout Page -->
    <div id="page-checkout" class="page section">
      <div class="section-header">
        <h2>Checkout Details</h2>
      </div>
      <div style="max-width: 600px; margin: 0 auto; background: var(--surface-color); padding: 30px; border-radius: var(--radius-lg); box-shadow: var(--shadow-sm);">
        <form class="checkout-form" id="checkout-form">
          <div class="form-group">
            <label>Full Name</label>
            <input type="text" id="cust-name" class="form-control" required placeholder="John Doe">
          </div>
          <div class="form-group">
            <label>Table Number</label>
            <input type="number" id="table-number" class="form-control" required min="1" max="50" placeholder="e.g. 5">
          </div>
          <div class="form-group">
            <label>Special Requests</label>
            <input type="text" id="special-req" class="form-control" placeholder="Any allergies or notes?">
          </div>
          <div style="margin-top: 20px; font-size:1.2rem; font-weight:700;">Total to Pay: $<span id="checkout-total">0.00</span></div>
          <button type="submit" class="btn btn-primary" style="margin-top: 20px; padding: 15px;">Confirm Order & Pay</button>
        </form>
      </div>
    </div>

    <!-- Admin Login Page -->
    <div id="page-admin-login" class="page section">
      <div class="admin-login-wrapper">
        <h2 style="text-align: center; margin-bottom: 30px;">Admin Access</h2>
        <form id="admin-login-form" class="checkout-form" autocomplete="off">
          <div class="form-group">
            <label>Username</label>
            <input type="text" id="admin-user" class="form-control" required autocomplete="off" name="no-user-fill">
          </div>
          <div class="form-group">
            <label>Password</label>
            <input type="password" id="admin-pass" class="form-control" required autocomplete="new-password" name="no-pass-fill">
          </div>
          <button type="submit" class="btn btn-primary">Login</button>
          <p style="text-align:center; font-size:0.8rem; margin-top:10px; color:var(--text-light)">Demo: admin / admin</p>
        </form>
      </div>
    </div>

    <!-- Admin Dashboard -->
    <div id="page-admin-dashboard" class="page section">
      <div class="admin-header">
        <h2>Dashboard</h2>
        <button id="admin-logout-btn" class="btn btn-outline">Logout</button>
      </div>
      
      <div class="stat-cards">
        <div class="stat-card">
          <div class="stat-icon"><i class="fa-solid fa-receipt"></i></div>
          <div class="stat-info">
            <h3 id="stat-orders">0</h3>
            <p>Total Orders</p>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon"><i class="fa-solid fa-dollar-sign"></i></div>
          <div class="stat-info">
            <h3 id="stat-revenue">$0.00</h3>
            <p>Revenue</p>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon"><i class="fa-solid fa-spinner"></i></div>
          <div class="stat-info">
            <h3 id="stat-active">0</h3>
            <p>Active Orders</p>
          </div>
        </div>
      </div>

      <div class="admin-tabs">
        <div class="admin-tab active" data-tab="orders-tab">Orders</div>
        <div class="admin-tab" data-tab="menu-tab">Menu Management</div>
      </div>

      <div id="orders-tab" class="admin-tab-content">
        <div class="admin-table-wrapper">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Table</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody id="admin-orders-list"></tbody>
          </table>
        </div>
      </div>

      <div id="menu-tab" class="admin-tab-content" style="display: none;">
        <div style="margin-bottom: 20px;">
          <button id="add-menu-btn" class="btn btn-primary"><i class="fa-solid fa-plus"></i> Add Item</button>
        </div>
        <div class="admin-table-wrapper">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Menu Item</th>
                <th>Category</th>
                <th>Price</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody id="admin-menu-list"></tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Modal for Menu Add/Edit -->
    <div class="modal" id="menu-modal">
      <div class="modal-content">
        <div class="modal-header">
          <h3 id="modal-title">Add Menu Item</h3>
          <i class="fa-solid fa-xmark close-modal" onclick="document.getElementById('menu-modal').classList.remove('active')"></i>
        </div>
        <form id="menu-form" class="checkout-form">
          <input type="hidden" id="menu-id">
          <div class="form-group">
            <label>Name</label>
            <input type="text" id="item-name" class="form-control" required>
          </div>
          <div class="form-group">
            <label>Category</label>
            <select id="item-category" class="form-control" required>
              <option value="Pizza">Pizza</option>
              <option value="Burger">Burger</option>
              <option value="Drinks">Drinks</option>
              <option value="Desserts">Desserts</option>
            </select>
          </div>
          <div class="form-group">
            <label>Price ($)</label>
            <input type="number" step="0.01" id="item-price" class="form-control" required>
          </div>
          <div class="form-group">
            <label>Image URL</label>
            <input type="text" id="item-image" class="form-control" required value="/images/pizza.png">
          </div>
          <div class="form-group">
            <label>Description</label>
            <textarea id="item-desc" class="form-control" rows="3" required></textarea>
          </div>
          <button type="submit" class="btn btn-primary">Save Item</button>
        </form>
      </div>
    </div>
  `;

  // Attach search event
  document.getElementById('menu-search').addEventListener('input', (e) => {
    renderMenu(currentCategory, e.target.value);
  });

  // Admin login form
  document.getElementById('admin-login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const u = document.getElementById('admin-user').value;
    const p = document.getElementById('admin-pass').value;
    if(u === 'admin' && p === 'admin') {
      sessionStorage.setItem('isAdminLoggedIn', 'true');
      isAdminLoggedIn = true;
      window.location.hash = '#admin-dashboard';
      showToast('Logged in successfully', 'success');
    } else {
      showToast('Invalid credentials', 'error');
    }
  });

  // Admin logout
  document.getElementById('admin-logout-btn').addEventListener('click', () => {
    sessionStorage.removeItem('isAdminLoggedIn');
    isAdminLoggedIn = false;
    window.location.hash = '#admin-login';
    showToast('Logged out');
  });

  // Checkout form
  document.getElementById('checkout-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if(cart.length === 0) {
      showToast('Cart is empty!', 'error');
      return;
    }
    const order = {
      id: 'ORD' + Date.now().toString().slice(-4),
      customer: document.getElementById('cust-name').value,
      table: document.getElementById('table-number').value,
      items: [...cart],
      total: cart.reduce((sum, item) => sum + (item.price * item.qty), 0),
      status: 'pending',
      date: new Date().toLocaleString()
    };
    orders.push(order);
    localStorage.setItem('orders', JSON.stringify(orders));
    cart = [];
    saveCart();
    
    // Clear form
    e.target.reset();
    showToast('Order placed successfully!', 'success');
    window.location.hash = '#home';
  });

  // Admin tabs binding
  document.querySelectorAll('.admin-tab').forEach(tab => {
    tab.addEventListener('click', (e) => {
      document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.admin-tab-content').forEach(c => c.style.display = 'none');
      e.target.classList.add('active');
      document.getElementById(e.target.dataset.tab).style.display = 'block';
    });
  });

  // Menu Add Form
  document.getElementById('add-menu-btn').addEventListener('click', () => {
    document.getElementById('menu-id').value = '';
    document.getElementById('menu-form').reset();
    document.getElementById('modal-title').innerText = 'Add Menu Item';
    document.getElementById('menu-modal').classList.add('active');
  });

  document.getElementById('menu-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('menu-id').value;
    const item = {
      id: id ? parseInt(id) : Date.now(),
      name: document.getElementById('item-name').value,
      category: document.getElementById('item-category').value,
      price: parseFloat(document.getElementById('item-price').value),
      image: document.getElementById('item-image').value,
      description: document.getElementById('item-desc').value
    };

    if (id) {
      const idx = menuItems.findIndex(m => m.id == id);
      menuItems[idx] = item;
      showToast('Item updated successfully', 'success');
    } else {
      menuItems.push(item);
      showToast('Item added successfully', 'success');
    }

    localStorage.setItem('menuItems', JSON.stringify(menuItems));
    document.getElementById('menu-modal').classList.remove('active');
    renderAdminMenu();
  });
}

function handleRoute() {
  const hash = window.location.hash || '#home';
  document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
  document.querySelectorAll('.nav-link, .mobile-link').forEach(l => l.classList.remove('active'));
  
  // Protect admin dashboard
  if(hash === '#admin-dashboard' && !isAdminLoggedIn) {
    window.location.hash = '#admin-login';
    return;
  }
  // Redirect logged in admin away from login pg
  if(hash === '#admin-login' && isAdminLoggedIn) {
    window.location.hash = '#admin-dashboard';
    return;
  }

  const pageId = `page-${hash.replace('#', '')}`;
  const pageElement = document.getElementById(pageId);
  if (pageElement) pageElement.classList.add('active');
  else document.getElementById('page-home').classList.add('active');

  // Activate Nav links
  const baseHash = hash === '#checkout' ? '#cart' : hash;
  document.querySelectorAll(`a[href="${baseHash}"]`).forEach(a => a.classList.add('active'));

  // Logic per route
  if (hash === '#menu') renderMenu();
  if (hash === '#cart') renderCart();
  if (hash === '#checkout') updateCheckoutTotal();
  if (hash === '#admin-dashboard') renderAdminDashboard();
  
  // Close mobile menu on route change
  document.getElementById('mobile-menu').classList.add('hidden');
}

// Navigation & Theme Setup
function setupNav() {
  document.getElementById('mobile-menu-btn').addEventListener('click', () => {
    document.getElementById('mobile-menu').classList.toggle('hidden');
  });
}

function setupTheme() {
  const themeToggle = document.getElementById('theme-toggle');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  let isDark = localStorage.getItem('theme') === 'dark' || (localStorage.getItem('theme') === null && prefersDark);
  
  if (isDark) {
    document.documentElement.setAttribute('data-theme', 'dark');
    themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
  }

  themeToggle.addEventListener('click', () => {
    isDark = !isDark;
    if (isDark) {
      document.documentElement.setAttribute('data-theme', 'dark');
      themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
      themeToggle.innerHTML = '<i class="fa-solid fa-moon"></i>';
      localStorage.setItem('theme', 'light');
    }
  });
}

// Menu Rendering
function renderMenu(category = 'All', search = '') {
  currentCategory = category;
  
  // Render categories
  const cats = ['All', ...new Set(menuItems.map(m => m.category))];
  const catHtml = cats.map(c => 
    `<button class="category-btn ${c === category ? 'active' : ''}" onclick="window.filterCategory('${c}')">${c}</button>`
  ).join('');
  document.getElementById('menu-categories').innerHTML = catHtml;

  // Filter items
  let filtered = menuItems;
  if(category !== 'All') filtered = filtered.filter(i => i.category === category);
  if(search) filtered = filtered.filter(i => i.name.toLowerCase().includes(search.toLowerCase()) || i.description.toLowerCase().includes(search.toLowerCase()));

  // Render items
  const grid = document.getElementById('menu-grid');
  if (filtered.length === 0) {
    grid.innerHTML = '<div class="empty-state" style="grid-column: 1/-1;"><i class="fa-solid fa-utensils"></i><p>No items found.</p></div>';
    return;
  }

  grid.innerHTML = filtered.map(item => `
    <div class="menu-card">
      <img src="${item.image}" alt="${item.name}" class="menu-image">
      <div class="menu-info">
        <div class="menu-title">
          <span>${item.name}</span>
          <span class="menu-price">$${item.price.toFixed(2)}</span>
        </div>
        <p class="menu-desc">${item.description}</p>
        <button class="btn btn-outline cart-btn-full" onclick="window.addToCart(${item.id})">
          <i class="fa-solid fa-cart-plus"></i> Add to Cart
        </button>
      </div>
    </div>
  `).join('');
}

window.filterCategory = (cat) => {
  document.getElementById('menu-search').value = '';
  renderMenu(cat);
}

// Cart System
window.addToCart = (id) => {
  const item = menuItems.find(m => m.id === id);
  const existing = cart.find(c => c.id === id);
  if(existing) {
    existing.qty += 1;
  } else {
    cart.push({...item, qty: 1});
  }
  saveCart();
  showToast(`${item.name} added to cart`, 'success');
}

window.updateQty = (id, delta) => {
  const item = cart.find(c => c.id === id);
  if (item) {
    item.qty += delta;
    if (item.qty <= 0) cart = cart.filter(c => c.id !== id);
    saveCart();
    renderCart(); // re-render layout
  }
}

window.removeFromCart = (id) => {
  cart = cart.filter(c => c.id !== id);
  saveCart();
  renderCart();
  showToast('Item removed from cart');
}

function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartBadge();
}

function updateCartBadge() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  document.getElementById('cart-badge').innerText = count;
}

function renderCart() {
  const cont = document.getElementById('cart-items-container');
  const sumCont = document.getElementById('cart-summary-details');

  if (cart.length === 0) {
    cont.innerHTML = `
      <div class="cart-items empty-state">
        <i class="fa-solid fa-cart-arrow-down"></i>
        <h3>Your cart is empty</h3>
        <a href="#menu" class="btn btn-primary" style="margin-top:20px;">Browse Menu</a>
      </div>`;
    sumCont.innerHTML = `<p>No items to summarize.</p>`;
    document.querySelector('#page-cart .cart-summary a').style.display = 'none';
    return;
  }

  document.querySelector('#page-cart .cart-summary a').style.display = 'block';

  cont.innerHTML = `
    <div class="cart-items">
      ${cart.map(item => `
        <div class="cart-item">
          <img src="${item.image}" alt="${item.name}" class="cart-item-img">
          <div class="cart-item-details">
            <div class="cart-item-title">${item.name}</div>
            <div class="cart-item-price">$${item.price.toFixed(2)}</div>
          </div>
          <div class="qty-controls">
            <button class="qty-btn" onclick="window.updateQty(${item.id}, -1)"><i class="fa-solid fa-minus"></i></button>
            <span>${item.qty}</span>
            <button class="qty-btn" onclick="window.updateQty(${item.id}, 1)"><i class="fa-solid fa-plus"></i></button>
          </div>
          <div class="remove-btn" onclick="window.removeFromCart(${item.id})">
            <i class="fa-solid fa-trash"></i>
          </div>
        </div>
      `).join('')}
    </div>
  `;

  const subtotal = cart.reduce((sum, i) => sum + (i.price * i.qty), 0);
  const tax = subtotal * 0.05;
  const total = subtotal + tax;

  sumCont.innerHTML = `
    <div class="summary-row"><span>Subtotal</span><span>$${subtotal.toFixed(2)}</span></div>
    <div class="summary-row"><span>Tax (5%)</span><span>$${tax.toFixed(2)}</span></div>
    <div class="summary-total"><span>Total</span><span>$${total.toFixed(2)}</span></div>
  `;
}

function updateCheckoutTotal() {
  const subtotal = cart.reduce((sum, i) => sum + (i.price * i.qty), 0);
  const total = subtotal + (subtotal * 0.05);
  setTimeout(()=>{
    const el = document.getElementById('checkout-total');
    if(el) el.innerText = total.toFixed(2);
  },0);
}

// Admin Logic
function renderAdminDashboard() {
  // Stats update
  const activeOrders = orders.filter(o => o.status !== 'completed');
  const revenue = orders.reduce((sum, o) => sum + o.total, 0);

  document.getElementById('stat-orders').innerText = orders.length;
  document.getElementById('stat-revenue').innerText = '$' + revenue.toFixed(2);
  document.getElementById('stat-active').innerText = activeOrders.length;

  renderAdminOrders();
  renderAdminMenu();
}

function renderAdminOrders() {
  const tbody = document.getElementById('admin-orders-list');
  if (orders.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No orders yet.</td></tr>';
    return;
  }

  tbody.innerHTML = orders.slice().reverse().map(o => {
    let itemsStr = o.items.map(i => `${i.qty}x ${i.name}`).join(', ');
    return `
      <tr>
        <td><b>${o.id}</b></td>
        <td>${o.customer}</td>
        <td>Table ${o.table}</td>
        <td style="max-width:200px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;" title="${itemsStr}">${itemsStr}</td>
        <td><b>$${o.total.toFixed(2)}</b></td>
        <td><span class="status-badge ${o.status}">${o.status.toUpperCase()}</span></td>
        <td>
          <select onchange="window.updateOrderStatus('${o.id}', this.value)" class="form-control" style="padding: 5px; width:120px;">
            <option value="pending" ${o.status === 'pending' ? 'selected' : ''}>Pending</option>
            <option value="preparing" ${o.status === 'preparing' ? 'selected' : ''}>Preparing</option>
            <option value="served" ${o.status === 'served' ? 'selected' : ''}>Served</option>
            <option value="completed" ${o.status === 'completed' ? 'selected' : ''}>Completed</option>
          </select>
        </td>
      </tr>
    `;
  }).join('');
}

window.updateOrderStatus = (orderId, newStatus) => {
  const order = orders.find(o => o.id === orderId);
  if (order) {
    order.status = newStatus;
    localStorage.setItem('orders', JSON.stringify(orders));
    renderAdminDashboard();
    showToast(`Order ${orderId} status updated`, 'success');
  }
}

function renderAdminMenu() {
  const tbody = document.getElementById('admin-menu-list');
  tbody.innerHTML = menuItems.map(m => `
    <tr>
      <td><img src="${m.image}" alt="item" style="width: 50px; height: 50px; border-radius: 8px; object-fit: cover;"></td>
      <td><b>${m.name}</b></td>
      <td>${m.category}</td>
      <td>$${m.price.toFixed(2)}</td>
      <td>
        <button class="btn btn-outline" style="padding: 5px 10px;" onclick="window.editMenuItem(${m.id})">Edit</button>
        <button class="btn btn-danger" style="padding: 5px 10px;" onclick="window.deleteMenuItem(${m.id})">Delete</button>
      </td>
    </tr>
  `).join('');
}

window.editMenuItem = (id) => {
  const m = menuItems.find(i => i.id === id);
  if(!m) return;
  document.getElementById('modal-title').innerText = 'Edit Menu Item';
  document.getElementById('menu-id').value = m.id;
  document.getElementById('item-name').value = m.name;
  document.getElementById('item-category').value = m.category;
  document.getElementById('item-price').value = m.price;
  document.getElementById('item-image').value = m.image;
  document.getElementById('item-desc').value = m.description;
  document.getElementById('menu-modal').classList.add('active');
}

window.deleteMenuItem = (id) => {
  if(confirm("Are you sure you want to delete this menu item?")) {
    menuItems = menuItems.filter(m => m.id !== id);
    localStorage.setItem('menuItems', JSON.stringify(menuItems));
    renderAdminMenu();
    showToast('Item deleted successfully');
  }
}

// Toast Notifications
function showToast(msg, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = 'toast';
  if(type === 'error') toast.style.borderLeftColor = 'var(--danger-color)';
  if(type === 'success') toast.style.borderLeftColor = 'var(--success-color)';
  
  toast.innerHTML = `<i class="fa-solid fa-${type === 'error' ? 'circle-exclamation' : type === 'success' ? 'circle-check' : 'bell'}"></i> ${msg}`;
  container.appendChild(toast);
  
  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// Start
init();
