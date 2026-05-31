/**
 * js/app.js
 * Main application logic.
 * Handles page routing, UI state, event listeners.
 */

// ── Unit metadata (icons + labels) ───────────────────────────
const CATEGORY_META = {
  length     : { icon: '📏', label: 'Length' },
  weight     : { icon: '⚖️',  label: 'Weight' },
  temperature: { icon: '🌡️', label: 'Temperature' },
  area       : { icon: '▦',  label: 'Area' },
  volume     : { icon: '🧪', label: 'Volume' },
  speed      : { icon: '⚡',  label: 'Speed' },
  time       : { icon: '⏱️', label: 'Time' },
  currency   : { icon: '💱', label: 'Currency' },
  data       : { icon: '💾', label: 'Data Storage' },
};

// ── App State ─────────────────────────────────────────────────
const State = {
  currentCategory : 'length',
  categories      : [],
  units           : {},       // cached { category: [units] }
  history         : [],
  favorites       : [],
  currentPage     : 'home',
};

// ── Toast Notifications ───────────────────────────────────────
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast     = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

// ── Theme Toggle ──────────────────────────────────────────────
function initTheme() {
  const saved = localStorage.getItem('ucs_theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
  updateThemeBtn(saved);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'light';
  const next    = current === 'light' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('ucs_theme', next);
  updateThemeBtn(next);

  // Sync with user profile if logged in
  if (Auth.isLoggedIn()) {
    UserAPI.updateProfile({ preferredTheme: next }).catch(() => {});
  }
}

function updateThemeBtn(theme) {
  const btn = document.getElementById('theme-toggle');
  if (btn) btn.textContent = theme === 'dark' ? '☀️' : '🌙';
}

// ── Page Navigation ───────────────────────────────────────────
function navigate(pageId) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const page = document.getElementById(`page-${pageId}`);
  if (page) page.classList.add('active');
  State.currentPage = pageId;

  // Load page-specific data
  if (pageId === 'history')   loadHistory();
  if (pageId === 'favorites') loadFavorites();
  if (pageId === 'profile')   loadProfile();
  if (pageId === 'admin')     loadAdminStats();

  // Update active nav link
  document.querySelectorAll('.nav-link[data-page]').forEach(a => {
    a.classList.toggle('active', a.dataset.page === pageId);
  });
}

// ── Auth State UI ─────────────────────────────────────────────
function updateAuthUI() {
  const loggedIn   = Auth.isLoggedIn();
  const user       = Auth.getUser();

  document.querySelectorAll('.auth-show').forEach(el =>
    el.classList.toggle('hidden', !loggedIn));
  document.querySelectorAll('.auth-hide').forEach(el =>
    el.classList.toggle('hidden', loggedIn));

  if (loggedIn && user) {
    // Show admin nav if admin
    document.querySelectorAll('.admin-only').forEach(el =>
      el.classList.toggle('hidden', user.role !== 'admin'));

    // Set avatar initials
    document.querySelectorAll('.user-avatar').forEach(el => {
      el.textContent = user.name ? user.name[0].toUpperCase() : 'U';
    });
    document.querySelectorAll('.user-name-display').forEach(el => {
      el.textContent = user.name;
    });
  }
}

// ── Category Selection ────────────────────────────────────────
async function selectCategory(category) {
  State.currentCategory = category;

  // Highlight active category card
  document.querySelectorAll('.category-card').forEach(c => {
    c.classList.toggle('active', c.dataset.category === category);
  });

  // Load units for selected category
  await loadUnitsForCategory(category);
  clearResult();
}

async function loadUnitsForCategory(category) {
  // Use cached units if available
  if (State.units[category]) {
    populateUnitDropdowns(State.units[category]);
    return;
  }

  try {
    const data = await ConversionAPI.getUnits(category);
    State.units[category] = data.units;
    populateUnitDropdowns(data.units);
  } catch (err) {
    showToast('Failed to load units: ' + err.message, 'error');
  }
}

function populateUnitDropdowns(units) {
  const fromSel = document.getElementById('from-unit');
  const toSel   = document.getElementById('to-unit');

  const makeOptions = (selectedIdx) =>
    units.map((u, i) =>
      `<option value="${u}" ${i === selectedIdx ? 'selected' : ''}>${formatUnitLabel(u)}</option>`
    ).join('');

  fromSel.innerHTML = makeOptions(0);
  toSel.innerHTML   = makeOptions(Math.min(1, units.length - 1));
}

function formatUnitLabel(unit) {
  // Convert snake_case to Title Case: "kilometer_per_hour" → "Kilometer Per Hour"
  return unit.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

// ── Perform Conversion ────────────────────────────────────────
async function performConversion() {
  const value    = document.getElementById('input-value').value.trim();
  const fromUnit = document.getElementById('from-unit').value;
  const toUnit   = document.getElementById('to-unit').value;
  const category = State.currentCategory;

  if (!value || isNaN(value)) {
    showToast('Please enter a valid number', 'error');
    return;
  }

  const convertBtn = document.getElementById('convert-btn');
  convertBtn.disabled   = true;
  convertBtn.innerHTML  = '<span class="spinner"></span>';

  try {
    const data = await ConversionAPI.convert(category, fromUnit, toUnit, parseFloat(value));

    // Show result
    const resultBox   = document.getElementById('result-box');
    const resultValue = document.getElementById('result-value');
    const resultUnit  = document.getElementById('result-unit');
    const resultFormula = document.getElementById('result-formula');

    resultValue.textContent   = formatNumber(data.result);
    resultUnit.textContent    = formatUnitLabel(data.toUnit);
    resultFormula.textContent = data.formula;
    resultBox.classList.add('has-result');

    // Refresh history panel if visible
    if (document.getElementById('sidebar-history').classList.contains('active')) {
      loadSidebarHistory();
    }

  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    convertBtn.disabled  = false;
    convertBtn.innerHTML = '⟶ Convert';
  }
}

function formatNumber(n) {
  if (Math.abs(n) < 0.0001 || Math.abs(n) >= 1e10) {
    return n.toExponential(4);
  }
  // Up to 8 significant digits, strip trailing zeros
  return parseFloat(n.toPrecision(8)).toString();
}

function clearResult() {
  document.getElementById('result-box').classList.remove('has-result');
  document.getElementById('result-value').textContent   = '—';
  document.getElementById('result-unit').textContent    = '';
  document.getElementById('result-formula').textContent = '';
  document.getElementById('input-value').value          = '';
}

// ── Swap Units ────────────────────────────────────────────────
function swapUnits() {
  const fromSel = document.getElementById('from-unit');
  const toSel   = document.getElementById('to-unit');
  const tmp     = fromSel.value;
  fromSel.value = toSel.value;
  toSel.value   = tmp;
}

// ── Save to Favorites ─────────────────────────────────────────
async function saveToFavorites() {
  if (!Auth.isLoggedIn()) {
    showToast('Please log in to save favorites', 'error');
    return;
  }

  const fromUnit = document.getElementById('from-unit').value;
  const toUnit   = document.getElementById('to-unit').value;
  const label    = `${formatUnitLabel(fromUnit)} → ${formatUnitLabel(toUnit)}`;

  try {
    await FavoritesAPI.add(State.currentCategory, fromUnit, toUnit, label);
    showToast('Saved to favorites ⭐', 'success');
  } catch (err) {
    showToast(err.message, 'error');
  }
}

// ── Category Search ───────────────────────────────────────────
function filterCategories(query) {
  const q = query.toLowerCase();
  document.querySelectorAll('.category-card').forEach(card => {
    const label = card.querySelector('.cat-label').textContent.toLowerCase();
    card.classList.toggle('hidden', q && !label.includes(q));
  });
}

// ── History Page ──────────────────────────────────────────────
async function loadHistory() {
  if (!Auth.isLoggedIn()) return;

  const list = document.getElementById('history-list');
  list.innerHTML = '<li style="color:var(--text-muted);padding:1rem 0">Loading…</li>';

  try {
    const data = await HistoryAPI.get();
    State.history = data.records;

    if (!data.records.length) {
      list.innerHTML = '<li style="color:var(--text-muted);padding:1rem 0;text-align:center">No conversions yet</li>';
      return;
    }

    list.innerHTML = data.records.map(r => `
      <li class="history-item">
        <div>
          <div class="history-formula">${r.formula}</div>
          <div class="history-meta">
            <span class="badge badge-muted">${r.category}</span>
            &nbsp;${timeAgo(r.createdAt)}
          </div>
        </div>
        <button class="btn btn-sm btn-ghost" onclick="deleteHistory('${r._id}')">🗑</button>
      </li>`
    ).join('');
  } catch (err) {
    list.innerHTML = `<li style="color:var(--error)">Error: ${err.message}</li>`;
  }
}

async function loadSidebarHistory() {
  if (!Auth.isLoggedIn()) return;
  try {
    const data = await HistoryAPI.get(1);
    const panel = document.getElementById('sidebar-history-list');
    if (!panel) return;
    panel.innerHTML = data.records.slice(0, 8).map(r =>
      `<div style="padding:0.5rem 0;border-bottom:1px solid var(--border);font-size:0.82rem">
        <div class="text-mono" style="font-size:0.78rem;color:var(--text-secondary)">${r.formula}</div>
      </div>`
    ).join('') || '<div style="color:var(--text-muted);font-size:0.85rem">No history</div>';
  } catch (_) {}
}

async function deleteHistory(id) {
  try {
    await HistoryAPI.deleteOne(id);
    showToast('Entry removed', 'success');
    loadHistory();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function clearAllHistory() {
  if (!confirm('Clear all conversion history?')) return;
  try {
    await HistoryAPI.clearAll();
    showToast('History cleared', 'success');
    loadHistory();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

// ── Favorites Page ────────────────────────────────────────────
async function loadFavorites() {
  if (!Auth.isLoggedIn()) return;

  const list = document.getElementById('favorites-list');
  list.innerHTML = '<li style="color:var(--text-muted);padding:1rem 0">Loading…</li>';

  try {
    const data = await FavoritesAPI.get();
    State.favorites = data.favorites;

    if (!data.favorites.length) {
      list.innerHTML = '<li style="color:var(--text-muted);padding:1rem 0;text-align:center">No favorites yet</li>';
      return;
    }

    list.innerHTML = data.favorites.map(f => `
      <li class="favorite-item">
        <div>
          <div style="font-weight:500">${f.label}</div>
          <div class="history-meta"><span class="badge badge-accent">${f.category}</span></div>
        </div>
        <div style="display:flex;gap:0.4rem">
          <button class="btn btn-sm btn-secondary" onclick="loadFavoriteInConverter('${f.category}','${f.fromUnit}','${f.toUnit}')">Use</button>
          <button class="btn btn-sm btn-ghost" onclick="removeFavorite('${f._id}')">🗑</button>
        </div>
      </li>`
    ).join('');
  } catch (err) {
    list.innerHTML = `<li style="color:var(--error)">Error: ${err.message}</li>`;
  }
}

async function removeFavorite(id) {
  try {
    await FavoritesAPI.remove(id);
    showToast('Favorite removed', 'success');
    loadFavorites();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function loadFavoriteInConverter(category, fromUnit, toUnit) {
  navigate('home');
  await selectCategory(category);
  // Wait for dropdowns to populate
  setTimeout(() => {
    document.getElementById('from-unit').value = fromUnit;
    document.getElementById('to-unit').value   = toUnit;
  }, 150);
}

// ── Profile Page ──────────────────────────────────────────────
async function loadProfile() {
  if (!Auth.isLoggedIn()) return;

  try {
    const { user } = await UserAPI.getProfile();

    document.getElementById('profile-name-display').textContent  = user.name;
    document.getElementById('profile-email-display').textContent = user.email;
    document.getElementById('profile-role-display').textContent  = user.role;
    document.getElementById('profile-joined').textContent        = new Date(user.createdAt).toLocaleDateString();
    document.getElementById('profile-name-input').value          = user.name;

    // Load history count
    const histData = await HistoryAPI.get();
    document.getElementById('profile-history-count').textContent = histData.pagination.total;

    const favData = await FavoritesAPI.get();
    document.getElementById('profile-fav-count').textContent = favData.favorites.length;
  } catch (err) {
    showToast('Failed to load profile', 'error');
  }
}

async function saveProfile(e) {
  e.preventDefault();
  const name = document.getElementById('profile-name-input').value.trim();
  if (!name) { showToast('Name is required', 'error'); return; }

  try {
    const { user } = await UserAPI.updateProfile({ name });
    Auth.setUser(user);
    updateAuthUI();
    showToast('Profile updated', 'success');
    loadProfile();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function changePassword(e) {
  e.preventDefault();
  const cur  = document.getElementById('current-password').value;
  const next = document.getElementById('new-password').value;
  const conf = document.getElementById('confirm-password').value;

  if (next !== conf) { showToast('New passwords do not match', 'error'); return; }
  if (next.length < 6) { showToast('Password must be at least 6 characters', 'error'); return; }

  try {
    await UserAPI.changePassword(cur, next);
    showToast('Password changed successfully', 'success');
    document.getElementById('password-form').reset();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

// ── Admin ──────────────────────────────────────────────────────
async function loadAdminStats() {
  try {
    const { stats } = await AdminAPI.getStats();
    document.getElementById('admin-total-users').textContent      = stats.totalUsers;
    document.getElementById('admin-active-users').textContent     = stats.activeUsers;
    document.getElementById('admin-total-conv').textContent       = stats.totalConversions;

    const topCatList = document.getElementById('admin-top-categories');
    topCatList.innerHTML = stats.topCategories.map(c =>
      `<div class="flex-between" style="padding:0.4rem 0;border-bottom:1px solid var(--border)">
        <span>${c._id}</span><span class="badge badge-accent">${c.count}</span>
      </div>`
    ).join('') || '<div style="color:var(--text-muted)">No data</div>';

    await loadAdminUsers();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function loadAdminUsers() {
  const list = document.getElementById('admin-users-list');
  try {
    const { users } = await AdminAPI.getUsers();
    list.innerHTML = users.map(u => `
      <tr>
        <td style="padding:0.65rem">${u.name}</td>
        <td style="padding:0.65rem;font-size:0.85rem;color:var(--text-secondary)">${u.email}</td>
        <td style="padding:0.65rem"><span class="badge badge-muted">${u.role}</span></td>
        <td style="padding:0.65rem">
          <span class="badge ${u.isActive ? 'badge-accent' : 'badge-muted'}">${u.isActive ? 'Active' : 'Inactive'}</span>
        </td>
        <td style="padding:0.65rem">
          <button class="btn btn-sm btn-ghost" onclick="toggleUserStatus('${u._id}')">
            ${u.isActive ? 'Deactivate' : 'Activate'}
          </button>
        </td>
      </tr>`
    ).join('');
  } catch (err) {
    list.innerHTML = `<tr><td colspan="5" style="color:var(--error);padding:1rem">${err.message}</td></tr>`;
  }
}

async function toggleUserStatus(id) {
  try {
    await AdminAPI.toggleUser(id);
    showToast('User status updated', 'success');
    loadAdminUsers();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

// ── Auth Modal ────────────────────────────────────────────────
function openAuthModal(tab = 'login') {
  const modal = document.getElementById('auth-modal');
  modal.classList.add('open');
  switchAuthTab(tab);
}

function closeAuthModal() {
  document.getElementById('auth-modal').classList.remove('open');
}

function switchAuthTab(tab) {
  document.querySelectorAll('#auth-modal .tab-btn').forEach(b =>
    b.classList.toggle('active', b.dataset.tab === tab));
  document.querySelectorAll('#auth-modal .tab-panel').forEach(p =>
    p.classList.toggle('active', p.id === `tab-${tab}`));
}

async function handleLogin(e) {
  e.preventDefault();
  const email    = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const btn      = document.getElementById('login-btn');

  btn.disabled  = true;
  btn.innerHTML = '<span class="spinner"></span> Logging in…';

  try {
    const { token, user } = await AuthAPI.login(email, password);
    Auth.setToken(token);
    Auth.setUser(user);
    updateAuthUI();
    closeAuthModal();
    showToast(`Welcome back, ${user.name}!`, 'success');

    // Apply user's preferred theme
    if (user.preferredTheme) {
      document.documentElement.setAttribute('data-theme', user.preferredTheme);
      updateThemeBtn(user.preferredTheme);
    }
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    btn.disabled  = false;
    btn.innerHTML = 'Log In';
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const name     = document.getElementById('reg-name').value.trim();
  const email    = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;
  const btn      = document.getElementById('register-btn');

  btn.disabled  = true;
  btn.innerHTML = '<span class="spinner"></span> Creating account…';

  try {
    const { token, user } = await AuthAPI.register(name, email, password);
    Auth.setToken(token);
    Auth.setUser(user);
    updateAuthUI();
    closeAuthModal();
    showToast(`Welcome, ${user.name}! Account created.`, 'success');
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    btn.disabled  = false;
    btn.innerHTML = 'Create Account';
  }
}

function logout() {
  Auth.removeToken();
  Auth.removeUser();
  updateAuthUI();
  navigate('home');
  showToast('Logged out', 'success');
}

// ── Utility ───────────────────────────────────────────────────
function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const m    = Math.floor(diff / 60000);
  const h    = Math.floor(m / 60);
  const d    = Math.floor(h / 24);
  if (d > 0)  return `${d}d ago`;
  if (h > 0)  return `${h}h ago`;
  if (m > 0)  return `${m}m ago`;
  return 'just now';
}

// ── Tab switching for sidebar ─────────────────────────────────
function switchSidebarTab(tab) {
  document.querySelectorAll('.sidebar-tab-btn').forEach(b =>
    b.classList.toggle('active', b.dataset.tab === tab));
  document.querySelectorAll('.sidebar-tab-panel').forEach(p =>
    p.classList.toggle('active', p.id === `sidebar-${tab}`));

  if (tab === 'history') loadSidebarHistory();
}

// ── Init ──────────────────────────────────────────────────────
async function initApp() {
  initTheme();
  updateAuthUI();

  // Build category grid
  const grid = document.getElementById('category-grid');
  const cats = Object.entries(CATEGORY_META);
  grid.innerHTML = cats.map(([key, meta]) =>
    `<div class="category-card" data-category="${key}" onclick="selectCategory('${key}')">
      <span class="cat-icon">${meta.icon}</span>
      <span class="cat-label">${meta.label}</span>
    </div>`
  ).join('');

  // Load default category
  await selectCategory('length');

  // Enter key triggers convert
  document.getElementById('input-value').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') performConversion();
  });

  // Real-time conversion on input change
  let debounceTimer;
  document.getElementById('input-value').addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      const val = document.getElementById('input-value').value.trim();
      if (val && !isNaN(val)) performConversion();
    }, 400);
  });

  document.getElementById('from-unit').addEventListener('change', () => {
    const val = document.getElementById('input-value').value.trim();
    if (val) performConversion();
  });

  document.getElementById('to-unit').addEventListener('change', () => {
    const val = document.getElementById('input-value').value.trim();
    if (val) performConversion();
  });

  // Close modal on overlay click
  document.getElementById('auth-modal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeAuthModal();
  });

  // Category search
  document.getElementById('cat-search').addEventListener('input', (e) =>
    filterCategories(e.target.value));

  navigate('home');
}

// ── Bootstrap ─────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', initApp);
