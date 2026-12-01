'use strict';

/* =========================================================
   CONFIG
   ========================================================= */
const API_URL = 'https://fakestoreapi.com/products?limit=8';
const STORAGE_KEY = 'user_store_favs_v1';

/* =========================================================
   MILESTONE 2: Central state (single source of truth)
   ========================================================= */
const state = {
  allItems: [],   // master copy from the API
  items: [],      // currently displayed (after search filter)
  favorites: [],  // saved bookmarks (persisted to localStorage)
  query: '',
  loading: false,
  error: null
};


const searchForm = document.querySelector('#search-form');
const searchInput = document.querySelector('#search-input');
const fetchBtn = document.querySelector('#fetch-btn');
const statusMessage = document.querySelector('#status-message');
const resultsGrid = document.querySelector('#results-grid');
const favoritesList = document.querySelector('#favorites-list');
const favCounter = document.querySelector('#fav-counter');

function escapeHTML(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isFavorite(id) {
  return state.favorites.some(fav => fav.id === id);
}

/* Shorten long product names for the cards */
function shortTitle(title) {
  const text = String(title);
  return text.length > 40 ? `${text.slice(0, 40).trim()}…` : text;
}

/* Pick the card colour from the product category */
function tintClass(category) {
  const c = String(category).toLowerCase();
  if (c.includes('women') || c.includes('jewel')) return 'tint-pink';
  if (c.includes('men')) return 'tint-green';
  return 'tint-cream';
}

/* =========================================================
  Connect to the API (3-step fetch pattern)
   ========================================================= */
async function fetchItems() {
  state.loading = true;
  state.error = null;
  render(); // show loading state immediately

  try {
    // Step 1: send request
    const response = await fetch(API_URL);

    // Step 2: validate HTTP status
    if (!response.ok) {
      throw new Error(`Server returned status: ${response.status}`);
    }

    // Step 3: unpack JSON
    const data = await response.json();
    state.allItems = Array.isArray(data) ? data : [];
    applyFilter();
  } catch (err) {
    state.error = `Failed to load products (${err.message}). Check your connection.`;
  } finally {
    state.loading = false;
    render(); // show success items or the error
  }
}

/* Search filter: derives state.items from state.allItems */
function applyFilter() {
  const q = state.query.toLowerCase();
  state.items = q
    ? state.allItems.filter(item => item.title.toLowerCase().includes(q))
    : [...state.allItems];
}

/* =========================================================
   State mutations for favorites
   ========================================================= */
function addFavorite(id) {
  const product = state.allItems.find(item => item.id === id);
  if (product && !isFavorite(id)) {
    state.favorites.push({
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.image,
      category: product.category
    });
    saveFavorites();
    render();
  }
}

function removeFavorite(id) {
  state.favorites = state.favorites.filter(fav => fav.id !== id);
  saveFavorites();
  render();
}

/* =========================================================
  localStorage persistence
   ========================================================= */
function saveFavorites() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.favorites));
  } catch (err) {
    console.warn('Could not save favorites:', err);
  }
}

function loadFavorites() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    state.favorites = Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.warn('Corrupt favorites in storage, resetting to empty list.');
    state.favorites = [];
  }
}

/* =========================================================
  The ONLY function that touches the DOM output
   ========================================================= */
function render() {
  // Status pill (loading / error / success count)
  statusMessage.className = 'status';
  if (state.loading) {
    statusMessage.textContent = 'Loading products...';
  } else if (state.error) {
    statusMessage.classList.add('error');
    statusMessage.innerHTML = `⚠ ${escapeHTML(state.error)}
      <button type="button" class="btn btn-save btn-small" data-action="retry">Retry</button>`;
  } else if (state.allItems.length > 0) {
    statusMessage.textContent = state.query
      ? `${state.items.length} products found for "${state.query}"`
      : `${state.allItems.length} products loaded`;
  } else {
    statusMessage.textContent = '';
  }

  // Counter badge always mirrors state.favorites.length
  favCounter.textContent = state.favorites.length;

  // Product grid
  if (state.loading || (state.error && state.items.length === 0)) {
    resultsGrid.innerHTML = '';
  } else if (state.items.length === 0) {
    resultsGrid.innerHTML = '<p class="empty">No items found matching your search.</p>';
  } else {
    resultsGrid.innerHTML = state.items.map(item => {
      const fav = isFavorite(item.id);
      return `
        <article class="card">
          <div class="card-image ${tintClass(item.category)}">
            <span class="tag">${escapeHTML(item.category)}</span>
            <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.title)}" loading="lazy">
          </div>
          <div class="card-body">
            <h3>${escapeHTML(shortTitle(item.title))}</h3>
            <div class="card-footer">
              <span class="price">$${Number(item.price).toFixed(2)}</span>
              <button type="button" class="btn btn-save" data-action="add-fav" data-id="${item.id}" ${fav ? 'disabled' : ''}>
                ${fav ? 'Saved ✓' : 'Save'}
              </button>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  // Favorites sidebar
  favoritesList.innerHTML = state.favorites.length === 0
    ? '<p class="fav-empty">No favorites yet. Click <strong>Save</strong> on a product.</p>'
    : state.favorites.map(fav => `
        <div class="fav-card">
          <div class="fav-thumb ${tintClass(fav.category)}">
            <img src="${escapeHTML(fav.image)}" alt="" loading="lazy">
          </div>
          <div class="fav-info">
            <span class="fav-title">${escapeHTML(shortTitle(fav.title))}</span>
            <span class="fav-price">$${Number(fav.price).toFixed(2)}</span>
          </div>
          <button type="button" class="btn btn-remove" data-action="remove-fav" data-id="${fav.id}">Remove</button>
        </div>
      `).join('');
}

/* =========================================================
   MILESTONE 3: Event delegation (one listener per container)
   Handlers only mutate state, then render() redraws.
   ========================================================= */
function handleDashboardClick(event) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const id = Number(button.dataset.id);
  const action = button.dataset.action;

  if (action === 'add-fav') addFavorite(id);
  if (action === 'remove-fav') removeFavorite(id);
}

function setupEventListeners() {
  // Delegated listeners on static parents
  resultsGrid.addEventListener('click', handleDashboardClick);
  favoritesList.addEventListener('click', handleDashboardClick);

  statusMessage.addEventListener('click', event => {
    if (event.target.closest('[data-action="retry"]')) fetchItems();
  });

  // Search (submit button or Enter key)
  searchForm.addEventListener('submit', event => {
    event.preventDefault();
    state.query = searchInput.value.trim();
    applyFilter();
    render();
  });

  // Live filtering while typing
  searchInput.addEventListener('input', () => {
    state.query = searchInput.value.trim();
    applyFilter();
    render();
  });

  // Show All: clear the search and re-fetch fresh data
  fetchBtn.addEventListener('click', () => {
    searchInput.value = '';
    state.query = '';
    fetchItems();
  });
}

/* =========================================================
   App start-up
   ========================================================= */
function init() {
  setupEventListeners();
  loadFavorites(); // 1. rehydrate from localStorage
  render();        // 2. saved favorites appear immediately
  fetchItems();    // 3. load live products
}

init();
