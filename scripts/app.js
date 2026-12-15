import {
  CARE_PROFILES,
  CATEGORIES,
  CRAFT_STEPS,
  FREE_SHIPPING_THRESHOLD,
  HERO_DATA,
  LEATHER_SWATCHES,
  PRODUCTS,
} from './data.js';

const STORAGE_KEYS = {
  BAG: 'maison_vera_bag_v1',
  SAVED: 'maison_vera_saved_v1',
  BANNER_DISMISSED: 'maison_vera_banner_v1',
};

const state = {
  route: { name: 'home', slug: null },
  filterCategory: 'all',
  searchQuery: '',
  sortBy: 'featured',
  selectedCareProfile: 'smooth',
  pdpSelection: {
    colorId: null,
    monogram: '',
  },
  bag: loadJson(STORAGE_KEYS.BAG, []),
  savedIds: loadJson(STORAGE_KEYS.SAVED, []),
  drawerMode: 'bag', // 'bag' | 'checkout' | 'confirmed'
  lastOrder: null,
};

function loadJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted private browsing
  }
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatPrice(amount) {
  return `$${Number(amount).toFixed(0)}`;
}

function getSwatch(colorId) {
  return LEATHER_SWATCHES.find((s) => s.id === colorId) || LEATHER_SWATCHES[0];
}

function getProductBySlug(slug) {
  return PRODUCTS.find((p) => p.slug === slug) || null;
}

function showToast(message) {
  const region = document.getElementById('toast-region');
  if (!region) return;
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  region.appendChild(toast);
  window.setTimeout(() => {
    toast.remove();
  }, 2600);
}

function getBagTotalCount() {
  return state.bag.reduce((sum, item) => sum + item.quantity, 0);
}

function getBagSubtotal() {
  return state.bag.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function updateBagBadge() {
  const countEl = document.getElementById('bag-count');
  if (countEl) {
    countEl.textContent = String(getBagTotalCount());
  }
}

function addToBag(productId, colorId, monogram = '') {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;

  const chosenColor = colorId || product.defaultColor;
  const cleanMonogram = monogram.trim().toUpperCase().slice(0, 3);
  const key = `${product.id}__${chosenColor}__${cleanMonogram}`;

  const existing = state.bag.find((item) => item.key === key);
  if (existing) {
    existing.quantity += 1;
  } else {
    state.bag.push({
      key,
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      colorId: chosenColor,
      colorName: getSwatch(chosenColor).name,
      monogram: cleanMonogram,
      image: product.image,
      quantity: 1,
    });
  }

  saveJson(STORAGE_KEYS.BAG, state.bag);
  updateBagBadge();
  state.drawerMode = 'bag';
  renderBagDrawer();
  openBagDrawer();
  showToast(`Added ${product.name} to bag`);
}

function updateBagItemQuantity(key, delta) {
  const idx = state.bag.findIndex((item) => item.key === key);
  if (idx === -1) return;
  state.bag[idx].quantity += delta;
  if (state.bag[idx].quantity <= 0) {
    state.bag.splice(idx, 1);
  }
  saveJson(STORAGE_KEYS.BAG, state.bag);
  updateBagBadge();
  renderBagDrawer();
}

function removeBagItem(key) {
  state.bag = state.bag.filter((item) => item.key !== key);
  saveJson(STORAGE_KEYS.BAG, state.bag);
  updateBagBadge();
  renderBagDrawer();
}

function toggleSaved(productId) {
  const exists = state.savedIds.includes(productId);
  if (exists) {
    state.savedIds = state.savedIds.filter((id) => id !== productId);
    showToast('Removed from saved pieces');
  } else {
    state.savedIds = [...state.savedIds, productId];
    showToast('Saved to wishlist');
  }
  saveJson(STORAGE_KEYS.SAVED, state.savedIds);
  renderCurrentView();
}

function renderSvgFolioVisual() {
  return `
    <div class="media-fallback" aria-label="Atelier Beeswax and Care Folio blueprint">
      <svg width="112" height="84" viewBox="0 0 112 84" fill="none" aria-hidden="true">
        <rect x="8" y="14" width="54" height="56" rx="4" stroke="#5C1D24" stroke-width="1.4" fill="#F9F8F6" />
        <line x1="16" y1="26" x2="54" y2="26" stroke="#1A1817" stroke-opacity="0.25" stroke-width="1.2" />
        <line x1="16" y1="36" x2="48" y2="36" stroke="#1A1817" stroke-opacity="0.25" stroke-width="1.2" />
        <circle cx="84" cy="42" r="20" stroke="#5C1D24" stroke-width="1.4" fill="#F9F8F6" />
        <circle cx="84" cy="42" r="12" stroke="#1A1817" stroke-opacity="0.35" stroke-dasharray="2 2" stroke-width="1.1" />
        <circle cx="84" cy="42" r="3" fill="#5C1D24" />
      </svg>
      <span style="font-size:0.78rem;letter-spacing:0.06em;color:#4A4541;">BEESWAX BALM &amp; BRUSH SET</span>
    </div>
  `;
}

function renderMediaContent(product) {
  if (!product.image) {
    return renderSvgFolioVisual();
  }
  return `
    <img
      src="${escapeHtml(product.image)}"
      alt="${escapeHtml(product.imageAlt)}"
      loading="lazy"
      referrerpolicy="no-referrer"
      onerror="this.replaceWith(document.getElementById('fallback-tpl').content.cloneNode(true))"
    />
  `;
}

function renderProductCard(product) {
  const isSaved = state.savedIds.includes(product.id);
  return `
    <article class="product-card" data-product-id="${escapeHtml(product.id)}">
      <a href="#/product/${escapeHtml(product.slug)}" class="product-media-link" aria-label="View ${escapeHtml(product.name)}">
        ${renderMediaContent(product)}
      </a>
      <div class="product-body">
        <div class="product-meta">
          <span>${escapeHtml(product.categoryLabel)} &middot; ${escapeHtml(product.tannage)}</span>
          <span>${escapeHtml(product.availability)}</span>
        </div>
        <a href="#/product/${escapeHtml(product.slug)}" class="product-title-link">
          ${escapeHtml(product.name)}
        </a>
        <p class="product-summary">${escapeHtml(product.summary)}</p>
        <div class="product-footer">
          <span class="product-price tabular-nums">${formatPrice(product.price)}</span>
          <div class="product-actions">
            <button
              type="button"
              class="icon-btn ${isSaved ? 'is-saved' : ''}"
              data-action="toggle-save"
              data-product-id="${escapeHtml(product.id)}"
              aria-label="${isSaved ? 'Remove from saved' : 'Save piece'}"
              aria-pressed="${isSaved ? 'true' : 'false'}"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="${isSaved ? 'currentColor' : 'none'}" aria-hidden="true">
                <path
                  d="M12 20.3C12 20.3 4 14.9 4 9.2C4 6.6 6 4.7 8.4 4.7C9.9 4.7 11.2 5.5 12 6.7C12.8 5.5 14.1 4.7 15.6 4.7C18 4.7 20 6.6 20 9.2C20 14.9 12 20.3 12 20.3Z"
                  stroke="currentColor"
                  stroke-width="1.6"
                  stroke-linejoin="round"
                />
              </svg>
            </button>
            <button
              type="button"
              class="btn btn-primary btn-card-add"
              data-action="quick-add"
              data-product-id="${escapeHtml(product.id)}"
            >
              Add to Bag
            </button>
          </div>
        </div>
      </div>
    </article>
  `;
}

function renderHomeView() {
  const featuredProducts = PRODUCTS.filter((p) => p.featured);
  return `
    <section class="hero-section">
      <div class="container">
        <div class="hero-grid">
          <div class="hero-copy">
            <div class="kicker-meta">
              <span>${escapeHtml(HERO_DATA.kicker)}</span>
            </div>
            <h1 class="hero-title">${escapeHtml(HERO_DATA.title)}</h1>
            <p class="hero-subtitle">${escapeHtml(HERO_DATA.subtitle)}</p>
            <div class="hero-actions">
              <a href="#/collection" class="btn btn-primary">Explore Collection</a>
              <a href="#/craft" class="btn btn-secondary">Read Atelier Craft</a>
            </div>
          </div>

          <div class="hero-media">
            <img
              src="${escapeHtml(HERO_DATA.image)}"
              alt="${escapeHtml(HERO_DATA.imageAlt)}"
              referrerpolicy="no-referrer"
            />
          </div>
        </div>

        <div class="pillars-strip">
          ${HERO_DATA.pillars
            .map(
              (pillar) => `
            <div class="pillar-item">
              <span class="pillar-label">${escapeHtml(pillar.label)}</span>
              <span class="pillar-desc">${escapeHtml(pillar.desc)}</span>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    </section>

    <section class="page-section">
      <div class="container">
        <div class="section-header">
          <div>
            <h2 class="section-title">Signature Silhouettes</h2>
            <p class="section-lead">
              Three foundational proportions balanced for mini bags, daily totes, and travel.
            </p>
          </div>
          <a href="#/collection" class="btn btn-secondary">View All 6 Pieces</a>
        </div>
        <div class="product-grid">
          ${featuredProducts.map(renderProductCard).join('')}
        </div>
      </div>
    </section>

    <section class="page-section section-surface">
      <div class="container craft-split">
        <div>
          <div class="kicker-meta">
            <span>Small-Batch Benchwork</span>
            <span aria-hidden="true">&middot;</span>
            <span>Hand-Burnished Edges</span>
          </div>
          <h2 class="section-title" style="margin-top: 10px;">
            Built to soften in the hand, never at the seams
          </h2>
          <p class="section-lead">
            Machine stitching pulls taut with a single loop; if one thread snaps, the seam unravels.
            Our two-needle saddle stitch locks every pass individually through vegetable-tanned calfskin.
          </p>
          <div style="margin-top: 24px;">
            <a href="#/craft" class="btn btn-primary">Explore Four-Stage Process</a>
          </div>
        </div>

        <div class="craft-steps-preview">
          ${CRAFT_STEPS.slice(0, 3)
            .map(
              (step) => `
            <div class="craft-step-row">
              <h3 class="craft-step-heading">${escapeHtml(step.num)}. ${escapeHtml(step.title)}</h3>
              <p class="craft-step-copy">${escapeHtml(step.summary)}</p>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    </section>
  `;
}

function getFilteredProducts() {
  const query = state.searchQuery.trim().toLowerCase();
  let items = PRODUCTS.filter((product) => {
    const matchesCat =
      state.filterCategory === 'all' || product.category === state.filterCategory;
    const matchesQuery =
      !query ||
      product.name.toLowerCase().includes(query) ||
      product.tannage.toLowerCase().includes(query) ||
      product.summary.toLowerCase().includes(query);
    return matchesCat && matchesQuery;
  });

  if (state.sortBy === 'price-asc') {
    items = [...items].sort((a, b) => a.price - b.price);
  } else if (state.sortBy === 'price-desc') {
    items = [...items].sort((a, b) => b.price - a.price);
  }
  return items;
}

function renderCollectionView() {
  const items = getFilteredProducts();

  return `
    <section class="page-section">
      <div class="container">
        <div class="section-header">
          <div>
            <h1 class="section-title">Women's Leather Wallets</h1>
            <p class="section-lead">
              Handcrafted silhouettes in full-grain Tuscan calfskin, bridle leather, and milled pebble grain.
            </p>
          </div>
          <span class="kicker-meta tabular-nums">${items.length} of ${PRODUCTS.length} pieces</span>
        </div>

        <div class="catalog-toolbar">
          <div class="filter-tabs" role="tablist" aria-label="Filter by wallet silhouette">
            ${CATEGORIES.map(
              (cat) => `
              <button
                type="button"
                role="tab"
                aria-selected="${state.filterCategory === cat.id ? 'true' : 'false'}"
                class="filter-tab ${state.filterCategory === cat.id ? 'is-active' : ''}"
                data-action="filter-category"
                data-category="${escapeHtml(cat.id)}"
              >
                ${escapeHtml(cat.label)}
              </button>
            `
            ).join('')}
          </div>

          <div class="toolbar-controls">
            <div class="search-box">
              <svg class="search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.6" />
                <path d="M16.5 16.5L21 21" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
              </svg>
              <input
                id="catalog-search"
                class="search-input"
                type="search"
                placeholder="Search leather or style"
                aria-label="Search wallets"
                value="${escapeHtml(state.searchQuery)}"
              />
            </div>

            <select id="catalog-sort" class="sort-select" aria-label="Sort wallets">
              <option value="featured" ${state.sortBy === 'featured' ? 'selected' : ''}>Sort: Featured</option>
              <option value="price-asc" ${state.sortBy === 'price-asc' ? 'selected' : ''}>Price: Low to High</option>
              <option value="price-desc" ${state.sortBy === 'price-desc' ? 'selected' : ''}>Price: High to Low</option>
            </select>
          </div>
        </div>

        <div id="catalog-grid-region">
          ${
            items.length > 0
              ? `<div class="product-grid">${items.map(renderProductCard).join('')}</div>`
              : `
                <div class="empty-state">
                  <h3>No matching pieces</h3>
                  <p>Try clearing your search term or switching back to all silhouettes.</p>
                  <button type="button" class="btn btn-secondary" data-action="reset-filters">
                    Reset Filters
                  </button>
                </div>
              `
          }
        </div>
      </div>
    </section>
  `;
}

function renderProductDetailView(slug) {
  const product = getProductBySlug(slug);
  if (!product) {
    return `
      <section class="page-section">
        <div class="container">
          <div class="empty-state">
            <h3>Piece not found</h3>
            <p>This silhouette may have moved or sold out from the current batch.</p>
            <a href="#/collection" class="btn btn-primary">Return to Collection</a>
          </div>
        </div>
      </section>
    `;
  }

  if (!state.pdpSelection.colorId || !product.colors.includes(state.pdpSelection.colorId)) {
    state.pdpSelection.colorId = product.defaultColor;
  }

  const activeSwatch = getSwatch(state.pdpSelection.colorId);
  const isSaved = state.savedIds.includes(product.id);

  return `
    <section class="pdp-shell">
      <div class="container">
        <a href="#/collection" class="breadcrumb-btn">
          &larr; Back to Collection
        </a>

        <div class="pdp-grid">
          <div class="pdp-gallery">
            ${renderMediaContent(product)}
          </div>

          <div class="pdp-module">
            <div class="kicker-meta">
              <span>${escapeHtml(product.categoryLabel)}</span>
              <span aria-hidden="true">&middot;</span>
              <span>${escapeHtml(product.tannage)}</span>
            </div>

            <h1 class="pdp-title">${escapeHtml(product.name)}</h1>

            <div class="pdp-price-row">
              <span class="pdp-price tabular-nums">${formatPrice(product.price)}</span>
              <span class="pdp-availability">${escapeHtml(product.availability)} &middot; Ships within 2 business days</span>
            </div>

            <p class="pdp-description">${escapeHtml(product.description)}</p>

            <div class="option-block">
              <span class="option-label">Leather Finish: ${escapeHtml(activeSwatch.name)}</span>
              <div class="swatch-row">
                ${product.colors
                  .map((colorId) => {
                    const swatch = getSwatch(colorId);
                    const selected = colorId === state.pdpSelection.colorId;
                    return `
                      <button
                        type="button"
                        class="swatch-btn ${selected ? 'is-selected' : ''}"
                        data-action="select-color"
                        data-color-id="${escapeHtml(swatch.id)}"
                        aria-pressed="${selected ? 'true' : 'false'}"
                      >
                        <span class="swatch-dot" style="background-color: ${escapeHtml(swatch.hex)};"></span>
                        <span>${escapeHtml(swatch.name)}</span>
                      </button>
                    `;
                  })
                  .join('')}
              </div>
            </div>

            <div class="option-block">
              <label for="pdp-monogram" class="option-label">
                Complimentary Blind Monogram (Optional, up to 3 initials)
              </label>
              <input
                id="pdp-monogram"
                class="monogram-input"
                type="text"
                maxlength="3"
                placeholder="E.g. M.V"
                value="${escapeHtml(state.pdpSelection.monogram)}"
              />
            </div>

            <div class="pdp-buy-row">
              <button
                type="button"
                class="btn btn-primary"
                data-action="pdp-add"
                data-product-id="${escapeHtml(product.id)}"
              >
                Add to Bag &mdash; ${formatPrice(product.price)}
              </button>
              <button
                type="button"
                class="icon-btn ${isSaved ? 'is-saved' : ''}"
                data-action="toggle-save"
                data-product-id="${escapeHtml(product.id)}"
                aria-label="${isSaved ? 'Remove from saved' : 'Save piece'}"
                aria-pressed="${isSaved ? 'true' : 'false'}"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="${isSaved ? 'currentColor' : 'none'}" aria-hidden="true">
                  <path
                    d="M12 20.3C12 20.3 4 14.9 4 9.2C4 6.6 6 4.7 8.4 4.7C9.9 4.7 11.2 5.5 12 6.7C12.8 5.5 14.1 4.7 15.6 4.7C18 4.7 20 6.6 20 9.2C20 14.9 12 20.3 12 20.3Z"
                    stroke="currentColor"
                    stroke-width="1.6"
                    stroke-linejoin="round"
                  />
                </svg>
              </button>
            </div>

            <div class="specs-grid">
              <div>
                <div class="spec-label">Dimensions</div>
                <div class="spec-value tabular-nums">${escapeHtml(product.specs.dimensions)}</div>
              </div>
              <div>
                <div class="spec-label">Capacity</div>
                <div class="spec-value">${escapeHtml(product.specs.capacity)}</div>
              </div>
              <div>
                <div class="spec-label">Leather</div>
                <div class="spec-value">${escapeHtml(product.specs.tannage)}</div>
              </div>
              <div>
                <div class="spec-label">Construction</div>
                <div class="spec-value">${escapeHtml(product.specs.stitching)}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderCraftView() {
  return `
    <section class="page-section">
      <div class="container">
        <div class="section-header">
          <div>
            <h1 class="section-title">Benchwork &amp; Materials</h1>
            <p class="section-lead">
              Every Maison Véra wallet passes through four unhurried hand stages before receiving its blind stamp.
            </p>
          </div>
          <a href="#/collection" class="btn btn-primary">Shop Collection</a>
        </div>

        <div class="editorial-grid">
          ${CRAFT_STEPS.map(
            (step) => `
            <article class="editorial-card">
              <div class="kicker-meta" style="margin-bottom: 10px;">
                <span>Stage ${escapeHtml(step.num)}</span>
              </div>
              <h2 class="editorial-card-title">${escapeHtml(step.title)}</h2>
              <p class="editorial-card-copy">${escapeHtml(step.summary)}</p>
            </article>
          `
          ).join('')}
        </div>
      </div>
    </section>
  `;
}

function renderCareView() {
  const profile = CARE_PROFILES[state.selectedCareProfile] || CARE_PROFILES.smooth;
  return `
    <section class="page-section">
      <div class="container">
        <div class="section-header">
          <div>
            <h1 class="section-title">Patina &amp; Leather Care</h1>
            <p class="section-lead">
              Select your leather finish to view conditioning intervals, daily protection, and seasonal storage notes.
            </p>
          </div>
          <a href="#/product/atelier-care-folio" class="btn btn-secondary">View Care Folio</a>
        </div>

        <div class="care-advisor">
          <div class="filter-tabs" role="tablist" aria-label="Select leather finish">
            ${Object.values(CARE_PROFILES)
              .map(
                (item) => `
              <button
                type="button"
                role="tab"
                aria-selected="${item.id === profile.id ? 'true' : 'false'}"
                class="filter-tab ${item.id === profile.id ? 'is-active' : ''}"
                data-action="select-care"
                data-care-id="${escapeHtml(item.id)}"
              >
                ${escapeHtml(item.label)}
              </button>
            `
              )
              .join('')}
          </div>

          <div style="margin-top: 22px;">
            <div class="kicker-meta">
              <span>${escapeHtml(profile.label)}</span>
              <span aria-hidden="true">&middot;</span>
              <span>${escapeHtml(profile.schedule)}</span>
            </div>
          </div>

          <div class="care-details-grid">
            <div class="care-cell">
              <h3>Daily Handling</h3>
              <p>${escapeHtml(profile.daily)}</p>
            </div>
            <div class="care-cell">
              <h3>Beeswax Conditioning</h3>
              <p>${escapeHtml(profile.conditioning)}</p>
            </div>
            <div class="care-cell">
              <h3>Long-Term Storage</h3>
              <p>${escapeHtml(profile.storage)}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderSavedView() {
  const savedProducts = PRODUCTS.filter((p) => state.savedIds.includes(p.id));
  return `
    <section class="page-section">
      <div class="container">
        <div class="section-header">
          <div>
            <h1 class="section-title">Saved Pieces</h1>
            <p class="section-lead">
              Your personal shortlist saved in this browser for comparing silhouettes and leather shades.
            </p>
          </div>
          <span class="kicker-meta tabular-nums">${savedProducts.length} saved</span>
        </div>

        ${
          savedProducts.length > 0
            ? `<div class="product-grid">${savedProducts.map(renderProductCard).join('')}</div>`
            : `
              <div class="empty-state">
                <h3>Your saved list is empty</h3>
                <p>Select the heart icon on any silhouette to bookmark it here.</p>
                <a href="#/collection" class="btn btn-primary">Browse Collection</a>
              </div>
            `
        }
      </div>
    </section>
  `;
}

function renderBagDrawer() {
  const body = document.getElementById('bag-drawer-body');
  const titleEl = document.getElementById('bag-drawer-title');
  if (!body || !titleEl) return;

  if (state.drawerMode === 'confirmed' && state.lastOrder) {
    titleEl.textContent = 'Order Confirmed';
    const order = state.lastOrder;
    body.innerHTML = `
      <div class="order-confirmation">
        <div class="kicker-meta">
          <span>Order #${escapeHtml(order.orderNumber)}</span>
          <span aria-hidden="true">&middot;</span>
          <span>Preparing at Atelier</span>
        </div>
        <h3>Thank you, ${escapeHtml(order.customerName)}</h3>
        <p style="margin:0;font-size:0.88rem;color:var(--ink-secondary);">
          Confirmation sent to ${escapeHtml(order.email)}. Delivery to ${escapeHtml(order.address)}, ${escapeHtml(order.postalCode)} (${escapeHtml(order.paymentMethod)}).
        </p>
        <div style="border-top:1px solid var(--border-hairline);padding-top:12px;">
          ${order.items
            .map(
              (item) => `
            <div class="summary-line" style="margin-bottom:6px;font-size:0.84rem;">
              <span>${escapeHtml(item.name)} (${escapeHtml(item.colorName)}) &times; ${item.quantity}</span>
              <span class="tabular-nums">${formatPrice(item.price * item.quantity)}</span>
            </div>
          `
            )
            .join('')}
          <div class="summary-line summary-total" style="margin-top:10px;">
            <span>Total Paid</span>
            <span class="tabular-nums">${formatPrice(order.total)}</span>
          </div>
        </div>
        <button type="button" class="btn btn-primary" data-action="close-after-order">
          Continue Browsing
        </button>
      </div>
    `;
    return;
  }

  if (state.bag.length === 0) {
    titleEl.textContent = 'Shopping Bag';
    body.innerHTML = `
      <div class="empty-state" style="margin-top: 24px;">
        <h3>Your bag is empty</h3>
        <p>Explore our full-grain continental wallets, compact bifolds, and cardholders.</p>
        <button type="button" class="btn btn-primary" data-action="go-collection-drawer">
          Explore Collection
        </button>
      </div>
    `;
    return;
  }

  const subtotal = getBagSubtotal();
  const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 14;
  const total = subtotal + shippingFee;
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  if (state.drawerMode === 'checkout') {
    titleEl.textContent = 'Checkout';
    body.innerHTML = `
      <button type="button" class="breadcrumb-btn" style="margin-bottom: 4px;" data-action="back-to-bag">
        &larr; Back to Bag
      </button>
      <div class="shipping-note">
        ${
          shippingFee === 0
            ? 'Complimentary insured courier shipping unlocked.'
            : `Insured courier shipping: ${formatPrice(shippingFee)}`
        }
      </div>
      <form id="checkout-form" class="checkout-form">
        <div class="form-field">
          <label class="form-label" for="co-name">Full Name</label>
          <input id="co-name" class="form-input" name="name" type="text" required placeholder="Claire Laurent" />
        </div>
        <div class="form-field">
          <label class="form-label" for="co-email">Email Address</label>
          <input id="co-email" class="form-input" name="email" type="email" required placeholder="claire@example.com" />
        </div>
        <div class="form-field">
          <label class="form-label" for="co-address">Street Address</label>
          <input id="co-address" class="form-input" name="address" type="text" required placeholder="24 Rue de Rivoli" />
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label class="form-label" for="co-postal">Postal Code</label>
            <input id="co-postal" class="form-input" name="postal" type="text" required placeholder="75004" />
          </div>
          <div class="form-field">
            <label class="form-label" for="co-payment">Payment Method</label>
            <select id="co-payment" class="form-input" name="payment">
              <option value="Card">Credit / Debit Card</option>
              <option value="Cash on Delivery">Cash on Delivery</option>
            </select>
          </div>
        </div>
        <div class="bag-summary">
          <div class="summary-line">
            <span>Subtotal</span>
            <span class="tabular-nums">${formatPrice(subtotal)}</span>
          </div>
          <div class="summary-line">
            <span>Shipping</span>
            <span class="tabular-nums">${shippingFee === 0 ? 'Complimentary' : formatPrice(shippingFee)}</span>
          </div>
          <div class="summary-line summary-total">
            <span>Total</span>
            <span class="tabular-nums">${formatPrice(total)}</span>
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%;">
            Place Order &mdash; ${formatPrice(total)}
          </button>
        </div>
      </form>
    `;
    return;
  }

  titleEl.textContent = `Shopping Bag (${getBagTotalCount()})`;
  body.innerHTML = `
    <div class="shipping-note tabular-nums">
      ${
        remaining === 0
          ? 'Complimentary insured shipping &amp; blind monogramming unlocked.'
          : `Add ${formatPrice(remaining)} more for complimentary insured shipping.`
      }
    </div>

    <div class="bag-items">
      ${state.bag
        .map(
          (item) => `
        <div class="bag-item">
          <div class="bag-thumb">
            ${
              item.image
                ? `<img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" referrerpolicy="no-referrer" />`
                : `<div class="media-fallback" style="padding:4px;font-size:0.62rem;">Care</div>`
            }
          </div>
          <div>
            <div class="bag-item-title">${escapeHtml(item.name)}</div>
            <div class="bag-item-meta">
              ${escapeHtml(item.colorName)}${item.monogram ? ` &middot; Monogram: ${escapeHtml(item.monogram)}` : ''}
            </div>
            <div class="bag-item-row">
              <div class="qty-stepper">
                <button
                  type="button"
                  class="qty-btn"
                  data-action="qty-dec"
                  data-key="${escapeHtml(item.key)}"
                  aria-label="Decrease quantity"
                >&minus;</button>
                <span class="qty-val tabular-nums">${item.quantity}</span>
                <button
                  type="button"
                  class="qty-btn"
                  data-action="qty-inc"
                  data-key="${escapeHtml(item.key)}"
                  aria-label="Increase quantity"
                >+</button>
              </div>
              <span class="tabular-nums" style="font-weight:600;font-size:0.9rem;">
                ${formatPrice(item.price * item.quantity)}
              </span>
            </div>
            <button type="button" class="bag-remove" data-action="remove-item" data-key="${escapeHtml(item.key)}">
              Remove
            </button>
          </div>
        </div>
      `
        )
        .join('')}
    </div>

    <div class="bag-summary">
      <div class="summary-line">
        <span>Subtotal</span>
        <span class="tabular-nums">${formatPrice(subtotal)}</span>
      </div>
      <div class="summary-line">
        <span>Shipping</span>
        <span class="tabular-nums">${shippingFee === 0 ? 'Complimentary' : formatPrice(shippingFee)}</span>
      </div>
      <div class="summary-line summary-total">
        <span>Estimated Total</span>
        <span class="tabular-nums">${formatPrice(total)}</span>
      </div>
      <button type="button" class="btn btn-primary" style="width:100%;" data-action="start-checkout">
        Proceed to Checkout
      </button>
    </div>
  `;
}

function openBagDrawer() {
  const drawer = document.getElementById('bag-drawer');
  const backdrop = document.getElementById('bag-backdrop');
  if (!drawer || !backdrop) return;
  drawer.hidden = false;
  backdrop.hidden = false;
  document.body.style.overflow = 'hidden';
  renderBagDrawer();
}

function closeBagDrawer() {
  const drawer = document.getElementById('bag-drawer');
  const backdrop = document.getElementById('bag-backdrop');
  if (!drawer || !backdrop) return;
  drawer.hidden = true;
  backdrop.hidden = true;
  document.body.style.overflow = '';
}

function parseRoute() {
  const rawHash = window.location.hash || '#/';
  const clean = rawHash.replace(/^#/, '');
  if (clean.startsWith('/product/')) {
    return { name: 'product', slug: clean.replace('/product/', '').split('/')[0] };
  }
  if (clean === '/collection') return { name: 'collection', slug: null };
  if (clean === '/craft') return { name: 'craft', slug: null };
  if (clean === '/care') return { name: 'care', slug: null };
  if (clean === '/saved') return { name: 'saved', slug: null };
  return { name: 'home', slug: null };
}

function updateActiveNav() {
  const activeRoute = state.route.name;
  document.querySelectorAll('.nav-link, .mobile-nav-link').forEach((link) => {
    const route = link.getAttribute('data-route');
    const isCurrent =
      route === activeRoute || (activeRoute === 'product' && route === 'collection');
    link.classList.toggle('is-active', Boolean(isCurrent));
  });
}

function renderCurrentView() {
  const root = document.getElementById('app-root');
  if (!root) return;

  switch (state.route.name) {
    case 'collection':
      root.innerHTML = renderCollectionView();
      break;
    case 'product':
      root.innerHTML = renderProductDetailView(state.route.slug);
      break;
    case 'craft':
      root.innerHTML = renderCraftView();
      break;
    case 'care':
      root.innerHTML = renderCareView();
      break;
    case 'saved':
      root.innerHTML = renderSavedView();
      break;
    default:
      root.innerHTML = renderHomeView();
      break;
  }

  updateActiveNav();
  bindViewControls();
}

function bindViewControls() {
  const searchInput = document.getElementById('catalog-search');
  if (searchInput) {
    searchInput.addEventListener('input', (event) => {
      state.searchQuery = event.target.value;
      const gridRegion = document.getElementById('catalog-grid-region');
      if (gridRegion) {
        const items = getFilteredProducts();
        gridRegion.innerHTML =
          items.length > 0
            ? `<div class="product-grid">${items.map(renderProductCard).join('')}</div>`
            : `
              <div class="empty-state">
                <h3>No matching pieces</h3>
                <p>Try clearing your search term or switching back to all silhouettes.</p>
                <button type="button" class="btn btn-secondary" data-action="reset-filters">
                  Reset Filters
                </button>
              </div>
            `;
      }
    });
  }

  const sortSelect = document.getElementById('catalog-sort');
  if (sortSelect) {
    sortSelect.addEventListener('change', (event) => {
      state.sortBy = event.target.value;
      renderCurrentView();
    });
  }

  const monogramInput = document.getElementById('pdp-monogram');
  if (monogramInput) {
    monogramInput.addEventListener('input', (event) => {
      state.pdpSelection.monogram = event.target.value.toUpperCase().slice(0, 3);
    });
  }
}

function injectFallbackTemplate() {
  if (document.getElementById('fallback-tpl')) return;
  const tpl = document.createElement('template');
  tpl.id = 'fallback-tpl';
  tpl.innerHTML = `
    <div class="media-fallback">
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3" y="6" width="18" height="12" rx="2" stroke="#5C1D24" stroke-width="1.4" />
        <path d="M16 12H21" stroke="#5C1D24" stroke-width="1.4" />
      </svg>
      <span style="font-size:0.78rem;">Handcrafted Leather Piece</span>
    </div>
  `;
  document.body.appendChild(tpl);
}

function handleRouteChange() {
  state.route = parseRoute();
  if (state.route.name === 'product') {
    const product = getProductBySlug(state.route.slug);
    state.pdpSelection.colorId = product ? product.defaultColor : null;
    state.pdpSelection.monogram = '';
  }
  const mobilePanel = document.getElementById('mobile-nav-panel');
  const menuBtn = document.getElementById('mobile-menu-toggle');
  if (mobilePanel && menuBtn) {
    mobilePanel.hidden = true;
    menuBtn.setAttribute('aria-expanded', 'false');
  }
  renderCurrentView();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function initGlobalEvents() {
  document.addEventListener('click', (event) => {
    const target = event.target.closest('[data-action]');
    if (!target) return;

    const action = target.getAttribute('data-action');
    if (action === 'quick-add') {
      addToBag(target.getAttribute('data-product-id'));
    } else if (action === 'pdp-add') {
      addToBag(
        target.getAttribute('data-product-id'),
        state.pdpSelection.colorId,
        state.pdpSelection.monogram
      );
    } else if (action === 'toggle-save') {
      toggleSaved(target.getAttribute('data-product-id'));
    } else if (action === 'filter-category') {
      state.filterCategory = target.getAttribute('data-category') || 'all';
      renderCurrentView();
    } else if (action === 'reset-filters') {
      state.filterCategory = 'all';
      state.searchQuery = '';
      state.sortBy = 'featured';
      renderCurrentView();
    } else if (action === 'select-color') {
      state.pdpSelection.colorId = target.getAttribute('data-color-id');
      renderCurrentView();
    } else if (action === 'select-care') {
      state.selectedCareProfile = target.getAttribute('data-care-id') || 'smooth';
      renderCurrentView();
    } else if (action === 'qty-inc') {
      updateBagItemQuantity(target.getAttribute('data-key'), 1);
    } else if (action === 'qty-dec') {
      updateBagItemQuantity(target.getAttribute('data-key'), -1);
    } else if (action === 'remove-item') {
      removeBagItem(target.getAttribute('data-key'));
    } else if (action === 'start-checkout') {
      state.drawerMode = 'checkout';
      renderBagDrawer();
    } else if (action === 'back-to-bag') {
      state.drawerMode = 'bag';
      renderBagDrawer();
    } else if (action === 'go-collection-drawer') {
      closeBagDrawer();
      window.location.hash = '#/collection';
    } else if (action === 'close-after-order') {
      state.drawerMode = 'bag';
      closeBagDrawer();
    }
  });

  document.addEventListener('submit', (event) => {
    if (event.target && event.target.id === 'checkout-form') {
      event.preventDefault();
      const formData = new FormData(event.target);
      const subtotal = getBagSubtotal();
      const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 14;
      const orderNum = `MV-${Math.floor(1040 + Math.random() * 8900)}`;

      state.lastOrder = {
        orderNumber: orderNum,
        customerName: String(formData.get('name') || '').trim(),
        email: String(formData.get('email') || '').trim(),
        address: String(formData.get('address') || '').trim(),
        postalCode: String(formData.get('postal') || '').trim(),
        paymentMethod: String(formData.get('payment') || 'Card'),
        items: [...state.bag],
        total: subtotal + shippingFee,
      };

      state.bag = [];
      saveJson(STORAGE_KEYS.BAG, state.bag);
      updateBagBadge();
      state.drawerMode = 'confirmed';
      renderBagDrawer();
    }
  });

  const bagTrigger = document.getElementById('bag-trigger');
  const bagClose = document.getElementById('bag-close');
  const bagBackdrop = document.getElementById('bag-backdrop');

  if (bagTrigger) bagTrigger.addEventListener('click', openBagDrawer);
  if (bagClose) bagClose.addEventListener('click', closeBagDrawer);
  if (bagBackdrop) bagBackdrop.addEventListener('click', closeBagDrawer);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeBagDrawer();
    }
  });

  const promoBanner = document.getElementById('promo-banner');
  const promoDismiss = document.getElementById('promo-dismiss');
  if (promoBanner && loadJson(STORAGE_KEYS.BANNER_DISMISSED, false)) {
    promoBanner.hidden = true;
  }
  if (promoDismiss && promoBanner) {
    promoDismiss.addEventListener('click', () => {
      promoBanner.hidden = true;
      saveJson(STORAGE_KEYS.BANNER_DISMISSED, true);
    });
  }

  const menuToggle = document.getElementById('mobile-menu-toggle');
  const mobilePanel = document.getElementById('mobile-nav-panel');
  if (menuToggle && mobilePanel) {
    menuToggle.addEventListener('click', () => {
      const nextHidden = !mobilePanel.hidden;
      mobilePanel.hidden = nextHidden;
      menuToggle.setAttribute('aria-expanded', String(!nextHidden));
    });
  }

  window.addEventListener('hashchange', handleRouteChange);
}

function init() {
  injectFallbackTemplate();
  updateBagBadge();
  initGlobalEvents();
  handleRouteChange();
}

init();
