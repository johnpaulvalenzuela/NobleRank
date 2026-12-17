const ADMIN_PASSWORD = 'noblerank2026';
let allOrders = [];
let allContacts = [];
let editingOrderId = null;

function adminLogin() {
  const pass = document.getElementById('admin-pass').value;
  if (pass === ADMIN_PASSWORD) {
    document.getElementById('login-section').style.display = 'none';
    document.getElementById('admin-section').style.display = 'block';
    loadAll();
  } else {
    document.getElementById('login-error').style.display = 'block';
  }
}

function adminLogout() {
  document.getElementById('login-section').style.display = 'flex';
  document.getElementById('admin-section').style.display = 'none';
}

function switchTab(tab, el) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  document.querySelectorAll('[id^="tab-"]').forEach(t => t.style.display = 'none');
  document.getElementById('tab-' + tab).style.display = 'block';
}

function closeModal(id) {
  document.getElementById(id).classList.remove('show');
}

async function loadAll() {
  await loadOrders();
  await loadContacts();
  await loadGames();
  await loadBoosters();
}

// ORDERS
async function loadOrders() {
  const res = await fetch('/api/orders');
  const data = await res.json();
  allOrders = data.orders || [];
  document.getElementById('stat-total').textContent = allOrders.length;
  document.getElementById('stat-pending').textContent = allOrders.filter(o => o.status === 'Pending').length;
  document.getElementById('stat-progress').textContent = allOrders.filter(o => o.status === 'In Progress').length;
  document.getElementById('stat-done').textContent = allOrders.filter(o => o.status === 'Completed').length;
  renderOrders(allOrders);
}

function renderOrders(orders) {
  const tbody = document.getElementById('orders-table');
  if (!orders.length) { tbody.innerHTML = '<tr><td colspan="7" class="empty">No orders found</td></tr>'; return; }
  tbody.innerHTML = orders.map(o => `
    <tr>
      <td>${o.orderId}</td>
      <td>${o.fullName}<br><small style="color:#888">${o.email}</small></td>
      <td>${o.game}</td>
      <td>${o.currentRank} → ${o.desiredRank}</td>
      <td>${o.totalPrice}</td>
      <td><span class="badge ${o.status === 'Pending' ? 'pending' : o.status === 'Completed' ? 'done' : 'progress'}">${o.status}</span></td>
      <td>
        <button class="btn-edit" onclick="openEditModal('${o._id}','${o.status}','${o.orderId}')">Edit</button>
        <button class="btn-delete" onclick="deleteOrder('${o._id}')">Delete</button>
      </td>
    </tr>
  `).join('');
}

function filterOrders() {
  const search = document.getElementById('search-orders').value.toLowerCase();
  const game = document.getElementById('filter-game').value.toLowerCase();
  const status = document.getElementById('filter-status').value;
  const filtered = allOrders.filter(o => {
    const matchSearch = !search || o.fullName.toLowerCase().includes(search) || o.orderId.toLowerCase().includes(search) || o.email.toLowerCase().includes(search);
    const matchGame = !game || o.game.toLowerCase().includes(game);
    const matchStatus = !status || o.status === status;
    return matchSearch && matchGame && matchStatus;
  });
  renderOrders(filtered);
}

function openEditModal(id, status, orderId) {
  editingOrderId = id;
  document.getElementById('edit-order-id').textContent = 'Order: ' + orderId;
  document.getElementById('edit-status').value = status;
  document.getElementById('edit-modal').classList.add('show');
}

async function saveOrderStatus() {
  const status = document.getElementById('edit-status').value;
  const res = await fetch('/api/orders/' + editingOrderId, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  });
  const data = await res.json();
  if (data.success) { closeModal('edit-modal'); loadOrders(); }
}

async function deleteOrder(id) {
  if (!confirm('Delete this order?')) return;
  const res = await fetch('/api/orders/' + id, { method: 'DELETE' });
  const data = await res.json();
  if (data.success) loadOrders();
}

// CONTACTS
async function loadContacts() {
  const res = await fetch('/api/contacts');
  const data = await res.json();
  allContacts = data.contacts || [];
  document.getElementById('stat-contacts').textContent = allContacts.length;
  renderContacts(allContacts);
}

function renderContacts(contacts) {
  const tbody = document.getElementById('contacts-table');
  if (!contacts.length) { tbody.innerHTML = '<tr><td colspan="7" class="empty">No messages found</td></tr>'; return; }
  tbody.innerHTML = contacts.map(c => `
    <tr>
      <td>${c.fullName}</td>
      <td>${c.email}</td>
      <td>—</td>
      <td>${c.subject}</td>
      <td>${c.message}</td>
      <td><span class="badge ${c.status === 'Read' ? 'read' : 'unread'}">${c.status}</span></td>
      <td><button class="btn-delete" onclick="deleteContact('${c._id}')">Delete</button></td>
    </tr>
  `).join('');
}

function filterContacts() {
  const search = document.getElementById('search-contacts').value.toLowerCase();
  const status = document.getElementById('filter-contact-status').value;
  const filtered = allContacts.filter(c => {
    const matchSearch = !search || c.fullName.toLowerCase().includes(search) || c.email.toLowerCase().includes(search);
    const matchStatus = !status || c.status === status;
    return matchSearch && matchStatus;
  });
  renderContacts(filtered);
}

async function deleteContact(id) {
  if (!confirm('Delete this message?')) return;
  const res = await fetch('/api/contacts/' + id, { method: 'DELETE' });
  const data = await res.json();
  if (data.success) loadContacts();
}

// GAMES
async function loadGames() {
  const res = await fetch('/api/games');
  const data = await res.json();
  const games = data.games || [];
  document.getElementById('stat-games').textContent = games.length;
  const tbody = document.getElementById('games-table');
  if (!games.length) { tbody.innerHTML = '<tr><td colspan="5" class="empty">No games found</td></tr>'; return; }
  tbody.innerHTML = games.map(g => `
    <tr>
      <td>${g.name}</td>
      <td>${g.slug}</td>
      <td>₱${g.pricePerStar}</td>
      <td><span class="badge ${g.isActive ? 'active' : 'inactive'}">${g.isActive ? 'Active' : 'Inactive'}</span></td>
      <td><button class="btn-delete" onclick="deleteGame('${g._id}')">Delete</button></td>
    </tr>
  `).join('');
}

function openAddGameModal() {
  document.getElementById('game-name').value = '';
  document.getElementById('game-slug').value = '';
  document.getElementById('game-price').value = '';
  document.getElementById('game-modal').classList.add('show');
}

async function saveGame() {
  const name = document.getElementById('game-name').value.trim();
  const slug = document.getElementById('game-slug').value.trim();
  const pricePerStar = document.getElementById('game-price').value;
  if (!name || !slug || !pricePerStar) { alert('Please fill all fields!'); return; }
  const res = await fetch('/api/games', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, slug, pricePerStar })
  });
  const data = await res.json();
  if (data.success) { closeModal('game-modal'); loadGames(); }
}

async function deleteGame(id) {
  if (!confirm('Delete this game?')) return;
  const res = await fetch('/api/games/' + id, { method: 'DELETE' });
  const data = await res.json();
  if (data.success) loadGames();
}

// BOOSTERS
async function loadBoosters() {
  const res = await fetch('/api/boosters');
  const data = await res.json();
  const boosters = data.boosters || [];
  document.getElementById('stat-boosters').textContent = boosters.length;
  const tbody = document.getElementById('boosters-table');
  if (!boosters.length) { tbody.innerHTML = '<tr><td colspan="6" class="empty">No boosters found</td></tr>'; return; }
  tbody.innerHTML = boosters.map(b => `
    <tr>
      <td>${b.name}</td>
      <td>${b.email}</td>
      <td>${b.games.join(', ')}</td>
      <td>${b.ordersCompleted}</td>
      <td><span class="badge ${b.status === 'Active' ? 'active' : 'inactive'}">${b.status}</span></td>
      <td><button class="btn-delete" onclick="deleteBooster('${b._id}')">Delete</button></td>
    </tr>
  `).join('');
}

function openAddBoosterModal() {
  document.getElementById('booster-name').value = '';
  document.getElementById('booster-email').value = '';
  document.getElementById('booster-games').value = '';
  document.getElementById('booster-orders').value = '0';
  document.getElementById('booster-modal').classList.add('show');
}

async function saveBooster() {
  const name = document.getElementById('booster-name').value.trim();
  const email = document.getElementById('booster-email').value.trim();
  const games = document.getElementById('booster-games').value.split(',').map(g => g.trim()).filter(g => g);
  const ordersCompleted = document.getElementById('booster-orders').value;
  if (!name || !email) { alert('Please fill all fields!'); return; }
  const res = await fetch('/api/boosters', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, games, ordersCompleted })
  });
  const data = await res.json();
  if (data.success) { closeModal('booster-modal'); loadBoosters(); }
}

async function deleteBooster(id) {
  if (!confirm('Delete this booster?')) return;
  const res = await fetch('/api/boosters/' + id, { method: 'DELETE' });
  const data = await res.json();
  if (data.success) loadBoosters();
}