/* ============================================================
   SHANAYA FASHION — Product Detail Page Logic
   Loads product from URL ?id=N, handles gallery, size, cart
   ============================================================ */
'use strict';

(function initProductPage() {
  // Wait for store to load
  function run() {
    if (!window.ShanayaStore) { setTimeout(run, 50); return; }

    const params  = new URLSearchParams(window.location.search);
    const id      = params.get('id');
    const product = window.ShanayaStore.getProductById(id);

    if (!product) {
      document.querySelector('.product-main').innerHTML =
        '<div style="grid-column:1/-1;text-align:center;padding:80px 20px"><h2>Product not found</h2><a href="index.html" class="btn-primary" style="margin-top:24px;display:inline-flex">← Back to Home</a></div>';
      return;
    }

    renderProduct(product);
    updateCartBadge();
  }

  function renderProduct(p) {
    // Page title
    document.getElementById('page-title').textContent = `${p.name} — Shanaya Fashion`;
    document.getElementById('bc-product-name').textContent = p.name;

    // Badge
    const badgeEl = document.getElementById('product-badge');
    if (p.badge) {
      badgeEl.textContent = p.badge;
      badgeEl.style.background = p.badgeColor || 'var(--teal)';
      badgeEl.style.display = '';
    }

    // Name, material
    document.getElementById('product-name').textContent = p.name;
    document.getElementById('product-material').textContent = p.material;

    // Prices
    document.getElementById('product-price').textContent = `₹${p.price.toLocaleString('en-IN')}`;
    const oldEl  = document.getElementById('product-price-old');
    const saveEl = document.getElementById('product-price-save');
    if (p.priceOld) {
      oldEl.textContent  = `₹${p.priceOld.toLocaleString('en-IN')}`;
      oldEl.style.display = '';
      const saving = p.priceOld - p.price;
      saveEl.textContent  = `Save ₹${saving.toLocaleString('en-IN')}`;
      saveEl.style.display = '';
    }

    // Description
    document.getElementById('product-description').textContent = p.description;

    // Details list
    const list = document.getElementById('product-details-list');
    list.innerHTML = p.details.map(d => `<li>${d}</li>`).join('');

    // Gallery
    renderGallery(p.images, p.name);

    // Sizes
    renderSizes(p);

    // Quantity
    initQty();

    // Add to cart
    initAddToCart(p);

    // Related products
    renderRelated(p.id);
  }

  /* ── Gallery ── */
  function renderGallery(images, name) {
    const mainImg  = document.getElementById('gallery-main-img');
    const thumbsEl = document.getElementById('gallery-thumbs');

    mainImg.src = images[0];
    mainImg.alt = name;

    thumbsEl.innerHTML = images.map((src, i) => `
      <img
        class="gallery-thumb${i === 0 ? ' active' : ''}"
        src="${src}"
        alt="${name} view ${i + 1}"
        role="listitem"
        data-idx="${i}"
        loading="lazy"
        onerror="this.style.opacity='0.2'"
      >
    `).join('');

    thumbsEl.querySelectorAll('.gallery-thumb').forEach(thumb => {
      thumb.addEventListener('click', () => {
        thumbsEl.querySelectorAll('.gallery-thumb').forEach(t => t.classList.remove('active'));
        thumb.classList.add('active');
        mainImg.style.opacity = '0';
        setTimeout(() => {
          mainImg.src = images[thumb.dataset.idx];
          mainImg.style.opacity = '1';
        }, 200);
      });
    });

    mainImg.style.transition = 'opacity 0.2s';
  }

  /* ── Sizes ── */
  let selectedSize = null;

  function renderSizes(p) {
    const container = document.getElementById('size-chips');
    const hint      = document.getElementById('size-hint');
    const addBtn    = document.getElementById('btn-add-cart');

    container.innerHTML = p.sizes.map(size => `
      <button class="size-chip" data-size="${size}" aria-label="Size ${size}">${size}</button>
    `).join('');

    container.querySelectorAll('.size-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        container.querySelectorAll('.size-chip').forEach(c => c.classList.remove('selected'));
        chip.classList.add('selected');
        selectedSize = chip.dataset.size;
        hint.textContent = `Size ${selectedSize} selected`;
        hint.classList.remove('error');
        addBtn.disabled = false;
        addBtn.textContent = '';
        addBtn.innerHTML = `
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
            <line x1="3" y1="6" x2="21" y2="6"/>
            <path d="M16 10a4 4 0 01-8 0"/>
          </svg>
          Add to Cart`;
      });
    });
  }

  /* ── Quantity ── */
  let qty = 1;

  function initQty() {
    const minusBtn = document.getElementById('qty-minus');
    const plusBtn  = document.getElementById('qty-plus');
    const valEl    = document.getElementById('qty-val');

    minusBtn.addEventListener('click', () => {
      if (qty > 1) { qty--; valEl.textContent = qty; }
    });
    plusBtn.addEventListener('click', () => {
      if (qty < 10) { qty++; valEl.textContent = qty; }
    });
  }

  /* ── Add to Cart ── */
  function initAddToCart(p) {
    const addBtn = document.getElementById('btn-add-cart');
    const hint   = document.getElementById('size-hint');

    addBtn.addEventListener('click', () => {
      if (!selectedSize) {
        hint.textContent = '⚠ Please select a size first';
        hint.classList.add('error');
        document.getElementById('size-chips').scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }

      for (let i = 0; i < qty; i++) {
        window.ShanayaStore.addToCart(p.id, selectedSize);
      }

      updateCartBadge();
      showToast(p.name, selectedSize);

      // Visual feedback
      addBtn.innerHTML = '✦ Added to Cart!';
      addBtn.style.background = 'var(--gold)';
      setTimeout(() => {
        addBtn.innerHTML = `
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
            <line x1="3" y1="6" x2="21" y2="6"/>
            <path d="M16 10a4 4 0 01-8 0"/>
          </svg>
          Add to Cart`;
        addBtn.style.background = '';
      }, 2000);
    });
  }

  /* ── Related Products ── */
  function renderRelated(currentId) {
    const products = window.ShanayaStore.getProducts();
    const related  = products.filter(p => p.id !== Number(currentId)).slice(0, 3);
    const grid     = document.getElementById('related-grid');

    grid.innerHTML = related.map(p => `
      <article class="product-card reveal" role="listitem" aria-label="${p.name}">
        <div class="card-image-wrap" data-cursor="View">
          ${p.badge ? `<span class="card-badge" style="background:${p.badgeColor || 'var(--teal)'}">${p.badge}</span>` : ''}
          <a href="product.html?id=${p.id}" aria-label="${p.name}" style="display:block;width:100%;height:100%">
            <img class="card-img" src="${p.images[0]}" alt="${p.name}" loading="lazy" onerror="this.style.opacity='0'">
            <img class="card-img-alt" src="${p.images[1] || p.images[0]}" alt="Alternate view" loading="lazy" aria-hidden="true" onerror="this.style.opacity='0'">
          </a>
          <div class="card-overlay" aria-hidden="true">
            <div class="card-quick-add">
              <a href="product.html?id=${p.id}" class="btn-quick-add" data-cursor="View">View Product</a>
            </div>
          </div>
        </div>
        <div class="card-info">
          <a class="card-name" href="product.html?id=${p.id}" aria-label="${p.name}">
            <span class="card-name-inner">${p.name}</span>
          </a>
          <div class="card-price-row">
            <span class="card-price">₹${p.price.toLocaleString('en-IN')}</span>
            ${p.priceOld ? `<span class="card-price-old">₹${p.priceOld.toLocaleString('en-IN')}</span>` : ''}
          </div>
          <div class="card-material">${p.material}</div>
        </div>
      </article>
    `).join('');

    // Trigger reveal animations
    setTimeout(() => {
      grid.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
    }, 100);
  }

  /* ── Cart Badge ── */
  function updateCartBadge() {
    const badge = document.getElementById('cart-badge');
    if (badge) badge.textContent = window.ShanayaStore.getCartCount();
  }

  /* ── Toast ── */
  function showToast(name, size) {
    const toast  = document.getElementById('toast');
    const nameEl = toast?.querySelector('.toast-name');
    if (!toast) return;
    if (nameEl) nameEl.textContent = `${name} (${size})`;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3500);
  }

  // Init
  run();
})();
