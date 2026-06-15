/* ============================================================
   SHANAYA FASHION â€” Developer Mode
   Secret PIN: 123654
   Trigger: Click the logo 5 times quickly
   ============================================================ */

'use strict';

(function DevMode() {

  /* â”€â”€ Constants â”€â”€ */
  const PIN         = '123654';
  const STORAGE_KEY = 'shanayafashion_devdata';
  const SESSION_KEY = 'shanayafashion_devmode'; // sessionStorage: persists across nav, clears on browser close
  let isActive      = false;
  let logoClicks    = 0;
  let logoTimer     = null;
  let enteredPin    = '';
  let editingProduct= null;    // index of product being edited

  /* â”€â”€ Load saved data from localStorage â”€â”€ */
  function loadSaved() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function saveData(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  /* ─── Apply saved content on page load ─── */
  function applySavedContent() {
    const saved = loadSaved();
    if (!saved) return;

    /* Text patches */
    if (saved.texts) {
      Object.entries(saved.texts).forEach(([sel, val]) => {
        const el = document.querySelector(sel);
        if (el) el.innerHTML = val;
      });
    }

    /* Product patches */
    if (saved.products) {
      saved.products.forEach((p, i) => {
        /* image */
        const imgs = document.querySelectorAll(`.product-card:nth-child(${i+1}) img.card-img`);
        imgs.forEach(img => { if (p.img) img.src = p.img; });
        /* modal img */
        /* name */
        const nameEl = document.querySelector(`.product-card:nth-child(${i+1}) .card-name-inner`);
        if (nameEl && p.name) nameEl.textContent = p.name;
        /* price */
        const priceEl = document.querySelector(`.product-card:nth-child(${i+1}) .card-price`);
        if (priceEl && p.price) priceEl.textContent = '₹' + Number(p.price).toLocaleString('en-IN');
        /* badge */
        const badgeEl = document.querySelector(`.product-card:nth-child(${i+1}) .card-badge`);
        if (badgeEl && p.badge !== undefined) badgeEl.textContent = p.badge;
        /* material */
        const matEl = document.querySelector(`.product-card:nth-child(${i+1}) .card-material`);
        if (matEl && p.material) matEl.textContent = p.material;
      });
    }

    /* Hero texts */
    if (saved.hero) {
      if (saved.hero.eyebrow) {
        const el = document.querySelector('.hero-eyebrow');
        if (el) el.textContent = saved.hero.eyebrow;
      }
      if (saved.hero.sub) {
        const el = document.querySelector('.hero-sub');
        if (el) el.textContent = saved.hero.sub;
      }
    }

    /* Philosophy / Our Story media — auto-restore saved image or video */
    if (saved.philosophyMedia) {
      restorePhilosophyMedia(saved.philosophyMedia);
    }
  }

  /* Restore a previously-saved philosophy image or video into the DOM */
  function restorePhilosophyMedia(mediaData) {
    const wrap = document.getElementById('philosophy-media-wrap');
    if (!wrap) return;
    /* Remove any old media */
    wrap.querySelectorAll('img, video').forEach(el => el.remove());

    if (mediaData.type === 'video') {
      const video = document.createElement('video');
      video.src         = mediaData.src;
      video.autoplay    = true;
      video.loop        = true;
      video.muted       = true;
      video.playsInline = true;
      video.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;';
      wrap.prepend(video);
    } else {
      const img = document.createElement('img');
      img.src = mediaData.src;
      img.alt = 'Our Story — Shanaya Fashion';
      img.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;';
      wrap.prepend(img);
    }
    wrap.classList.add('has-media');
  }

  /* ─── PIN PAD UI ─── */
  function createPinPad() {
    const overlay = document.createElement('div');
    overlay.id = 'dev-pin-overlay';
    overlay.innerHTML = `
      <div class="dev-pin-modal">
        <div class="dev-pin-header">
          <div class="dev-pin-logo">✧</div>
          <h3 class="dev-pin-title">Developer Access</h3>
          <p class="dev-pin-sub">Enter your secret PIN to continue</p>
        </div>
        <div class="dev-pin-display" id="dev-pin-display">
          <span class="dev-pin-dot" id="pd0"></span>
          <span class="dev-pin-dot" id="pd1"></span>
          <span class="dev-pin-dot" id="pd2"></span>
          <span class="dev-pin-dot" id="pd3"></span>
          <span class="dev-pin-dot" id="pd4"></span>
          <span class="dev-pin-dot" id="pd5"></span>
        </div>
        <div class="dev-pin-error" id="dev-pin-error">Incorrect PIN. Try again.</div>
        <div class="dev-pin-grid">
          ${[1,2,3,4,5,6,7,8,9,'',0,'⌫'].map(k => `
            <button class="dev-pin-key ${k===''?'dev-pin-empty':''}" data-key="${k}">${k}</button>
          `).join('')}
        </div>
        <button class="dev-pin-cancel" id="dev-pin-cancel">Cancel</button>
      </div>
    `;
    document.body.appendChild(overlay);

    /* Events */
    overlay.querySelectorAll('.dev-pin-key:not(.dev-pin-empty)').forEach(btn => {
      btn.addEventListener('click', () => handlePinKey(btn.dataset.key));
    });
    document.getElementById('dev-pin-cancel').addEventListener('click', closePinPad);

    /* Keyboard */
    overlay._keyHandler = (e) => {
      if (e.key >= '0' && e.key <= '9') handlePinKey(e.key);
      if (e.key === 'Backspace') handlePinKey('⌫');
      if (e.key === 'Escape') closePinPad();
    };
    document.addEventListener('keydown', overlay._keyHandler);

    requestAnimationFrame(() => overlay.classList.add('dev-pin-active'));
  }

  function handlePinKey(key) {
    const errEl = document.getElementById('dev-pin-error');
    errEl.classList.remove('dev-pin-error-show');

    if (key === '⌫') {
      enteredPin = enteredPin.slice(0, -1);
    } else if (enteredPin.length < 6) {
      enteredPin += key;
    }

    /* Update dots */
    for (let i = 0; i < 6; i++) {
      const dot = document.getElementById('pd' + i);
      if (!dot) continue;
      dot.classList.toggle('dev-pin-dot-filled', i < enteredPin.length);
    }

    if (enteredPin.length === 6) {
      if (enteredPin === PIN) {
        /* Correct! */
        const modal = document.querySelector('.dev-pin-modal');
        modal.classList.add('dev-pin-success');
        setTimeout(() => {
          closePinPad();
          activateDevMode();
        }, 700);
      } else {
        /* Wrong */
        enteredPin = '';
        for (let i = 0; i < 6; i++) {
          const dot = document.getElementById('pd' + i);
          if (dot) dot.classList.remove('dev-pin-dot-filled');
        }
        const display = document.getElementById('dev-pin-display');
        display.classList.add('dev-pin-shake');
        errEl.classList.add('dev-pin-error-show');
        setTimeout(() => display.classList.remove('dev-pin-shake'), 500);
      }
    }
  }

  function closePinPad() {
    enteredPin = '';
    const overlay = document.getElementById('dev-pin-overlay');
    if (!overlay) return;
    overlay.classList.remove('dev-pin-active');
    document.removeEventListener('keydown', overlay._keyHandler);
    setTimeout(() => overlay.remove(), 400);
  }

  /* ─── ACTIVATE DEV MODE ─── */
  function activateDevMode() {
    isActive = true;
    sessionStorage.setItem(SESSION_KEY, '1');
    document.body.classList.add('dev-mode-active');
    createDevToolbar();

    const isProduct = window.location.pathname.includes('product') || !!document.getElementById('product-name');
    const isCart    = window.location.pathname.includes('cart')    || !!document.getElementById('cart-items-list');

    if (isProduct) {
      enableInlineEditing();
      waitForProductRender(initProductPageDevMode);
    } else if (isCart) {
      enableInlineEditing();
      setTimeout(initCartPageDevMode, 300);
    } else {
      enableInlineEditing();
    }

    showDevToast('🛠 Developer Mode Active', 'Click any text or image to edit. Navigating keeps dev mode on.');
  }

  /* Wait until product.js has rendered the product fields into the DOM */
  function waitForProductRender(cb) {
    const check = () => {
      if (document.getElementById('product-name') && document.getElementById('product-name').textContent.trim() !== '') {
        cb();
      } else {
        setTimeout(check, 100);
      }
    };
    check();
  }

  function deactivateDevMode() {
    isActive = false;
    sessionStorage.removeItem(SESSION_KEY); // clear session flag — dev mode truly off
    document.body.classList.remove('dev-mode-active');
    const bar = document.getElementById('dev-toolbar');
    if (bar) bar.remove();
    document.querySelectorAll('.dev-product-editor-panel, .dev-cart-editor-panel, .dev-panel-overlay').forEach(el => el.remove());
    const overlay = document.getElementById('dev-overlay');
    if (overlay) overlay.remove();
    disableInlineEditing();
    showDevToast('✓ Dev Mode Off', 'Session ended. Pin required to re-enter.');
  }

  /* ─── DEV TOOLBAR ─── */
  function createDevToolbar() {
    const path = window.location.pathname + window.location.search;
    // Detect page by URL path AND by unique DOM markers (more robust for all server configs)
    const isProduct = path.includes('product') || !!document.getElementById('product-name');
    const isCart    = path.includes('cart')    || !!document.getElementById('cart-items-list');

    const bar = document.createElement('div');
    bar.id = 'dev-toolbar';
    bar.innerHTML = `
      <div class="dev-tb-left">
        <span class="dev-tb-badge">🛠 DEV MODE</span>
        <span class="dev-tb-hint">${
          isProduct ? '✎ Edit product · Click text to edit inline · Navigate freely — dev mode stays on' :
          isCart    ? '✎ Edit contact & cart · Navigate freely — dev mode stays on' :
          'Click any <strong>text</strong> to edit · Click any <strong>image</strong> to replace · Navigate freely — dev mode persists'
        }</span>
      </div>
      <div class="dev-tb-right">
        ${!isProduct && !isCart ? '<button class="dev-tb-btn dev-tb-btn-add" id="dev-add-product">＋ Add Product</button>' : ''}
        ${!isProduct && !isCart ? '<button class="dev-tb-btn dev-tb-btn-hero" id="dev-edit-hero">✎ Hero Text</button>' : ''}
        ${isProduct ? '<button class="dev-tb-btn dev-tb-btn-hero" id="dev-edit-product-btn">✎ Edit This Product</button>' : ''}
        ${isCart    ? '<button class="dev-tb-btn dev-tb-btn-hero" id="dev-edit-cart-btn">✎ Edit Contact Info</button>' : ''}
        <button class="dev-tb-btn dev-tb-btn-chatbot" id="dev-edit-chatbot-btn">💬 Edit Chatbot</button>
        <button class="dev-tb-btn dev-tb-btn-save" id="dev-save">💾 Save</button>
        <button class="dev-tb-btn dev-tb-btn-export" id="dev-export">⬇ Export HTML</button>
        <button class="dev-tb-btn dev-tb-btn-deploy" id="dev-deploy">🚀 Deploy to Vercel</button>
        <button class="dev-tb-btn dev-tb-btn-reset" id="dev-reset">↺ Reset</button>
        <button class="dev-tb-btn dev-tb-btn-exit" id="dev-exit">✖ Exit Dev</button>
      </div>
    `;
    document.body.appendChild(bar);

    document.getElementById('dev-save').addEventListener('click', saveAllChanges);
    document.getElementById('dev-reset').addEventListener('click', resetAll);
    document.getElementById('dev-exit').addEventListener('click', deactivateDevMode);
    document.getElementById('dev-export') && document.getElementById('dev-export').addEventListener('click', exportAndDownload);
    document.getElementById('dev-deploy') && document.getElementById('dev-deploy').addEventListener('click', openVercelDeployPanel);
    document.getElementById('dev-add-product') && document.getElementById('dev-add-product').addEventListener('click', openAddProductPanel);
    document.getElementById('dev-edit-hero')    && document.getElementById('dev-edit-hero').addEventListener('click', openHeroEditor);
    document.getElementById('dev-edit-product-btn') && document.getElementById('dev-edit-product-btn').addEventListener('click', openProductEditorPanel);
    document.getElementById('dev-edit-cart-btn')    && document.getElementById('dev-edit-cart-btn').addEventListener('click', openCartEditorPanel);
    document.getElementById('dev-edit-chatbot-btn') && document.getElementById('dev-edit-chatbot-btn').addEventListener('click', openChatbotEditorPanel);
  }

  /* ─── INLINE TEXT EDITING ─── */
  /* Homepage selectors */
  const EDITABLE_SELECTORS_HOME = [
    '.hero-eyebrow',
    '.hero-sub',
    '.statement-text',
    '.campaign-eyebrow',
    '.campaign-title',
    '.campaign-desc',
    '.newsletter-title',
    '.newsletter-sub',
    '.section-title',
    '.philosophy-body',
    '.size-strip-text',
    '.marquee-item',
  ];

  /* Product page selectors */
  const EDITABLE_SELECTORS_PRODUCT = [
    '#product-name',
    '#product-material',
    '#product-description',
    '#product-price',
    '#product-price-old',
    '#product-badge',
    '.product-detail-tag',
    '.section-title',
    '#bc-product-name',
  ];

  /* Cart page selectors */
  const EDITABLE_SELECTORS_CART = [
    '#confirm-instruction',
    '#summary-shipping-note',
    '.cart-page-title',
    '.section-title',
    '#summary-delivery-label',
  ];

  function getEditableSelectors() {
    const isProduct = window.location.pathname.includes('product') || !!document.getElementById('product-name');
    const isCart    = window.location.pathname.includes('cart')    || !!document.getElementById('cart-items-list');
    if (isProduct) return EDITABLE_SELECTORS_PRODUCT;
    if (isCart)    return EDITABLE_SELECTORS_CART;
    return EDITABLE_SELECTORS_HOME;
  }

  function enableInlineEditing() {
    const selectors = getEditableSelectors();
    const isProduct = window.location.pathname.includes('product') || !!document.getElementById('product-name');
    const isCart    = window.location.pathname.includes('cart')    || !!document.getElementById('cart-items-list');

    /* Product cards — only on homepage */
    if (!isProduct && !isCart) {
      document.querySelectorAll('.product-card').forEach((card, i) => {
        makeProductCardEditable(card, i);
      });
      /* Philosophy / Our Story media upload overlay */
      addPhilosophyMediaOverlay();
    }

    /* All text elements for this page */
    selectors.forEach(sel => {
      document.querySelectorAll(sel).forEach(el => {
        if (el.dataset.devOriginal === undefined) {
          el.dataset.devOriginal = el.innerHTML;
        }
        el.contentEditable = 'true';
        el.classList.add('dev-editable');
        el.addEventListener('focus', onEditFocus);
        el.addEventListener('blur', onEditBlur);
      });
    });
  }

  function disableInlineEditing() {
    document.querySelectorAll('[contenteditable]').forEach(el => {
      el.contentEditable = 'false';
      el.classList.remove('dev-editable', 'dev-editing');
    });
    document.querySelectorAll('.dev-img-overlay').forEach(el => el.remove());
  }

  /* ── Philosophy / Our Story media upload overlay ── */
  function addPhilosophyMediaOverlay() {
    const wrap = document.getElementById('philosophy-media-wrap');
    if (!wrap || wrap.querySelector('.philosophy-dev-overlay')) return;

    const ov = document.createElement('div');
    ov.className = 'philosophy-dev-overlay dev-img-overlay';
    ov.style.cssText = `
      position:absolute; inset:0; z-index:10;
      display:flex; flex-direction:column; align-items:center; justify-content:center;
      gap:12px; background:rgba(0,0,0,0.55);
      opacity:0; transition:opacity 0.3s;
      cursor:default;
    `;
    ov.innerHTML = `
      <p style="color:rgba(201,169,110,0.9);font-size:0.68rem;letter-spacing:0.18em;text-transform:uppercase;margin:0;">Our Story Media</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;">
        <button id="phil-upload-img" style="
          background:var(--teal,#2a7c6f);color:#fff;border:none;padding:8px 16px;
          font-size:0.72rem;letter-spacing:0.1em;text-transform:uppercase;cursor:pointer;
          display:flex;align-items:center;gap:6px;
        ">📷 Upload Image</button>
        <button id="phil-upload-video" style="
          background:transparent;color:#fff;border:1px solid rgba(255,255,255,0.4);
          padding:8px 16px;font-size:0.72rem;letter-spacing:0.1em;text-transform:uppercase;
          cursor:pointer;display:flex;align-items:center;gap:6px;
        ">🎬 Upload Video</button>
        <button id="phil-remove-media" style="
          background:transparent;color:rgba(255,100,100,0.7);border:1px solid rgba(255,100,100,0.3);
          padding:8px 12px;font-size:0.7rem;cursor:pointer;
        ">✕ Remove</button>
      </div>
      <p style="color:rgba(255,255,255,0.35);font-size:0.62rem;margin:0;text-align:center;">
        Image or video will auto-play &amp; loop
      </p>
    `;

    /* Show on hover */
    wrap.addEventListener('mouseenter', () => ov.style.opacity = '1');
    wrap.addEventListener('mouseleave', () => ov.style.opacity = '0');

    /* Upload image */
    ov.addEventListener('click', (e) => {
      if (e.target.id === 'phil-upload-img') {
        const input = document.createElement('input');
        input.type = 'file'; input.accept = 'image/*';
        input.onchange = (ev) => {
          const file = ev.target.files[0]; if (!file) return;
          const reader = new FileReader();
          reader.onload = (re) => {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
            saved.philosophyMedia = { type: 'image', src: re.target.result };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
            restorePhilosophyMedia(saved.philosophyMedia);
            showDevToast('✓ Image Set', 'Our Story image updated.');
          };
          reader.readAsDataURL(file);
        };
        input.click();

      } else if (e.target.id === 'phil-upload-video') {
        const input = document.createElement('input');
        input.type = 'file'; input.accept = 'video/*';
        input.onchange = (ev) => {
          const file = ev.target.files[0]; if (!file) return;
          const reader = new FileReader();
          reader.onload = (re) => {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
            saved.philosophyMedia = { type: 'video', src: re.target.result };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
            restorePhilosophyMedia(saved.philosophyMedia);
            showDevToast('✓ Video Set', 'Our Story video updated — auto-plays on loop.');
          };
          reader.readAsDataURL(file);
        };
        input.click();

      } else if (e.target.id === 'phil-remove-media') {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
        delete saved.philosophyMedia;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
        wrap.querySelectorAll('img, video').forEach(el => el.remove());
        wrap.classList.remove('has-media');
        showDevToast('✓ Removed', 'Our Story media cleared.');
      }
    });

    wrap.appendChild(ov);
  }

  function makeProductCardEditable(card, idx) {
    /* Name */
    const nameEl = card.querySelector('.card-name-inner');
    if (nameEl) {
      nameEl.contentEditable = 'true';
      nameEl.classList.add('dev-editable');
    }

    /* Price */
    const priceEl = card.querySelector('.card-price');
    if (priceEl) {
      priceEl.style.cursor = 'pointer';
      priceEl.classList.add('dev-price-editable');
      priceEl.addEventListener('click', () => openPriceEditor(priceEl, idx));
    }

    /* Badge */
    const badgeEl = card.querySelector('.card-badge');
    if (badgeEl) {
      badgeEl.contentEditable = 'true';
      badgeEl.classList.add('dev-editable');
    }

    /* Material */
    const matEl = card.querySelector('.card-material');
    if (matEl) {
      matEl.contentEditable = 'true';
      matEl.classList.add('dev-editable');
    }

    /* Image overlay */
    const imgWrap = card.querySelector('.card-image-wrap');
    if (imgWrap) {
      const overlay = document.createElement('div');
      overlay.className = 'dev-img-overlay';
      overlay.innerHTML = `<span>ðŸ“· Click to replace image</span>`;
      overlay.addEventListener('click', () => openImagePicker(card, idx));
      imgWrap.appendChild(overlay);
    }
  }

  function onEditFocus(e) { e.target.classList.add('dev-editing'); }
  function onEditBlur(e)  { e.target.classList.remove('dev-editing'); }

  /* â”€â”€ IMAGE PICKER â”€â”€ */
  function openImagePicker(card, idx) {
    const input = document.createElement('input');
    input.type    = 'file';
    input.accept  = 'image/*';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const dataUrl = ev.target.result;
        /* Update all imgs in this card */
        card.querySelectorAll('img.card-img').forEach(img => img.src = dataUrl);
        /* Update PRODUCTS global */
        if (window.PRODUCTS && window.PRODUCTS[idx]) {
          window.PRODUCTS[idx].img = dataUrl;
        }
        showDevToast('âœ“ Image Updated', 'Click "Save Changes" to keep it.');
      };
      reader.readAsDataURL(file);
    };
    input.click();
  }

  /* â”€â”€ PRICE EDITOR POPOVER â”€â”€ */
  function openPriceEditor(priceEl, idx) {
    /* Remove any existing popover */
    document.querySelectorAll('.dev-price-popover').forEach(p => p.remove());

    const rect = priceEl.getBoundingClientRect();
    const current = (window.PRODUCTS && window.PRODUCTS[idx])
      ? window.PRODUCTS[idx].price
      : priceEl.textContent.replace(/[â‚¹,]/g, '').trim();

    const pop = document.createElement('div');
    pop.className = 'dev-price-popover';
    pop.style.top  = (rect.bottom + window.scrollY + 8) + 'px';
    pop.style.left = (rect.left  + window.scrollX) + 'px';
    pop.innerHTML = `
      <label class="dev-pop-label">New Price (â‚¹)</label>
      <div class="dev-pop-row">
        <input type="number" class="dev-pop-input" id="dev-price-input" value="${current}" min="100" max="99999" step="1">
        <button class="dev-pop-save" id="dev-price-save">Set</button>
        <button class="dev-pop-cancel" id="dev-price-cancel">âœ•</button>
      </div>
      <label class="dev-pop-label" style="margin-top:10px">Old Price / Strikethrough (leave blank to remove)</label>
      <div class="dev-pop-row">
        <input type="number" class="dev-pop-input" id="dev-oldprice-input" placeholder="e.g. 3999" min="0" max="99999">
        <button class="dev-pop-save" id="dev-oldprice-save">Set</button>
      </div>
    `;
    document.body.appendChild(pop);
    requestAnimationFrame(() => pop.classList.add('dev-pop-visible'));
    document.getElementById('dev-price-input').focus();

    document.getElementById('dev-price-save').addEventListener('click', () => {
      const val = +document.getElementById('dev-price-input').value;
      if (!val || val < 1) return;
      priceEl.textContent = 'â‚¹' + val.toLocaleString('en-IN');
      if (window.PRODUCTS && window.PRODUCTS[idx]) window.PRODUCTS[idx].price = val;
      pop.remove();
      showDevToast('âœ“ Price Updated', 'Click "Save Changes" to keep it.');
    });

    document.getElementById('dev-oldprice-save').addEventListener('click', () => {
      const val = +document.getElementById('dev-oldprice-input').value;
      const card = document.querySelectorAll('.product-card')[idx];
      if (!card) return;
      let oldPriceEl = card.querySelector('.card-price-old');
      if (val > 0) {
        if (!oldPriceEl) {
          oldPriceEl = document.createElement('span');
          oldPriceEl.className = 'card-price-old';
          priceEl.parentNode.appendChild(oldPriceEl);
        }
        oldPriceEl.textContent = 'â‚¹' + val.toLocaleString('en-IN');
        if (window.PRODUCTS && window.PRODUCTS[idx]) window.PRODUCTS[idx].oldPrice = val;
      } else if (oldPriceEl) {
        oldPriceEl.remove();
        if (window.PRODUCTS && window.PRODUCTS[idx]) window.PRODUCTS[idx].oldPrice = null;
      }
    });

    document.getElementById('dev-price-cancel').addEventListener('click', () => pop.remove());

    /* Close on outside click */
    setTimeout(() => {
      const close = (e) => {
        if (!pop.contains(e.target) && e.target !== priceEl) {
          pop.remove();
          document.removeEventListener('click', close);
        }
      };
      document.addEventListener('click', close);
    }, 200);
  }

  /* â”€â”€ HERO TEXT EDITOR â”€â”€ */
  function openHeroEditor() {
    const eyebrow = document.querySelector('.hero-eyebrow');
    const sub     = document.querySelector('.hero-sub');

    const panel = createPanel('Edit Hero Text', `
      <div class="dev-panel-field">
        <label>Eyebrow (small text above title)</label>
        <input type="text" id="dev-hero-eyebrow" value="${eyebrow ? eyebrow.textContent.trim() : ''}">
      </div>
      <div class="dev-panel-field">
        <label>Subheading</label>
        <textarea id="dev-hero-sub" rows="3">${sub ? sub.textContent.trim() : ''}</textarea>
      </div>
      <div class="dev-panel-field">
        <label>Hero Title Words (one per line)</label>
        <textarea id="dev-hero-words" rows="5">${[...document.querySelectorAll('.hero-word')].map(w => w.textContent.trim()).join('\n')}</textarea>
      </div>
      <button class="dev-panel-btn-primary" id="dev-hero-apply">Apply Changes</button>
    `);

    document.getElementById('dev-hero-apply').addEventListener('click', () => {
      const eyebrowVal = document.getElementById('dev-hero-eyebrow').value;
      const subVal     = document.getElementById('dev-hero-sub').value;
      const wordsVal   = document.getElementById('dev-hero-words').value;

      if (eyebrow) eyebrow.textContent = eyebrowVal;
      if (sub)     sub.textContent = subVal;

      const words = wordsVal.split('\n').filter(Boolean);
      const wordEls = document.querySelectorAll('.hero-word');
      words.forEach((w, i) => {
        if (wordEls[i]) wordEls[i].textContent = w + '\u00A0';
      });

      panel.remove();
      showDevToast('âœ“ Hero Updated', 'Click "Save Changes" to keep it.');
    });
  }

  /* â”€â”€ ADD NEW PRODUCT PANEL â”€â”€ */
  function openAddProductPanel() {
    const panel = createPanel('Add New Product', `
      <div class="dev-panel-field">
        <label>Product Name</label>
        <input type="text" id="np-name" placeholder="e.g. Ivory Block Print">
      </div>
      <div class="dev-panel-field dev-panel-row">
        <div>
          <label>Price (â‚¹)</label>
          <input type="number" id="np-price" placeholder="e.g. 2999" min="100">
        </div>
        <div>
          <label>Old Price (â‚¹, optional)</label>
          <input type="number" id="np-oldprice" placeholder="leave blank">
        </div>
      </div>
      <div class="dev-panel-field">
        <label>Material</label>
        <input type="text" id="np-material" placeholder="e.g. Pure Cotton">
      </div>
      <div class="dev-panel-field">
        <label>Badge Text (optional)</label>
        <input type="text" id="np-badge" placeholder="e.g. New, Bestsellerâ€¦">
      </div>
      <div class="dev-panel-field">
        <label>Product Image</label>
        <div class="dev-img-drop" id="np-img-drop">
          <span>ðŸ“· Click to choose image</span>
          <img id="np-img-preview" style="display:none;max-height:120px;object-fit:cover;margin-top:10px">
        </div>
        <input type="file" id="np-img-input" accept="image/*" style="display:none">
      </div>
      <div class="dev-panel-field">
        <label>Available Sizes (comma separated)</label>
        <input type="text" id="np-sizes" value="XS, S, M, L, XL" placeholder="XS, S, M, L, XL">
      </div>
      <button class="dev-panel-btn-primary" id="np-add-btn">Add to Collection</button>
    `);

    let npImgData = null;
    const imgDrop  = document.getElementById('np-img-drop');
    const imgInput = document.getElementById('np-img-input');
    const preview  = document.getElementById('np-img-preview');

    imgDrop.addEventListener('click', () => imgInput.click());
    imgInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        npImgData = ev.target.result;
        preview.src = npImgData;
        preview.style.display = 'block';
        imgDrop.querySelector('span').textContent = 'âœ“ ' + file.name;
      };
      reader.readAsDataURL(file);
    });

    document.getElementById('np-add-btn').addEventListener('click', () => {
      const name     = document.getElementById('np-name').value.trim();
      const price    = +document.getElementById('np-price').value;
      const oldPrice = +document.getElementById('np-oldprice').value || null;
      const material = document.getElementById('np-material').value.trim();
      const badge    = document.getElementById('np-badge').value.trim();
      const sizesRaw = document.getElementById('np-sizes').value;

      if (!name || !price) {
        showDevToast('âš  Missing Fields', 'Name and price are required.');
        return;
      }

      const sizes = sizesRaw.split(',').map(s => ({ label: s.trim(), available: true })).filter(s => s.label);
      const newIdx = window.PRODUCTS ? window.PRODUCTS.length : 5;

      const newProduct = {
        id: Date.now(),
        name, price, oldPrice, material,
        badge: badge || null,
        img: npImgData || 'images/kurti1.png',
        sizes
      };

      if (window.PRODUCTS) window.PRODUCTS.push(newProduct);

      /* Inject card into DOM */
      injectProductCard(newProduct, newIdx);
      panel.remove();
      showDevToast('âœ“ Product Added', `"${name}" is now live in the grid.`);
    });
  }

  function injectProductCard(product, idx) {
    const grid = document.querySelector('.product-grid');
    if (!grid) return;

    const article = document.createElement('article');
    article.className = 'product-card reveal visible';
    article.setAttribute('role', 'listitem');
    article.innerHTML = `
      <div class="card-image-wrap" data-cursor="View">
        ${product.badge ? `<span class="card-badge">${product.badge}</span>` : ''}
        <img class="card-img" src="${product.img}" alt="${product.name}" loading="lazy">
        <div class="card-overlay" aria-hidden="true">
          <div class="card-quick-add">
            <button class="btn-quick-add" data-product="${idx}" data-cursor="Add">Quick Add</button>
            <button class="btn-wishlist" aria-label="Add to wishlist">â™¡</button>
          </div>
        </div>
        <div class="dev-img-overlay"><span>ðŸ“· Click to replace image</span></div>
      </div>
      <div class="card-info">
        <a class="card-name" href="#collections">
          <span class="card-name-inner" contenteditable="true" class="dev-editable">${product.name}</span>
        </a>
        <div class="card-price-row">
          <span class="card-price dev-price-editable">â‚¹${product.price.toLocaleString('en-IN')}</span>
          ${product.oldPrice ? `<span class="card-price-old">â‚¹${product.oldPrice.toLocaleString('en-IN')}</span>` : ''}
        </div>
        <div class="card-material" contenteditable="true">${product.material || ''}</div>
      </div>
    `;
    grid.appendChild(article);

    /* Wire up dev interactivity */
    const priceEl = article.querySelector('.card-price');
    priceEl.style.cursor = 'pointer';
    priceEl.addEventListener('click', () => openPriceEditor(priceEl, idx));

    const imgOverlay = article.querySelector('.dev-img-overlay');
    imgOverlay.addEventListener('click', () => openImagePicker(article, idx));

    /* Wire quick-add + wishlist */
    article.querySelector('.btn-quick-add').addEventListener('click', (e) => {
      e.stopPropagation();
      if (window.SizeModal) window.SizeModal.open(product);
    });
    article.querySelector('.btn-wishlist').addEventListener('click', (e) => {
      e.stopPropagation();
      const btn = e.currentTarget;
      btn.classList.toggle('wishlisted');
      btn.classList.add('heart-pop');
      btn.textContent = btn.classList.contains('wishlisted') ? 'â™¥' : 'â™¡';
      setTimeout(() => btn.classList.remove('heart-pop'), 450);
    });

    /* 3D tilt */
    article.addEventListener('mousemove', e => {
      const wrap = article.querySelector('.card-image-wrap');
      if (!wrap) return;
      const rect = article.getBoundingClientRect();
      const dx   = (e.clientX - rect.left - rect.width/2)  / (rect.width/2);
      const dy   = (e.clientY - rect.top  - rect.height/2) / (rect.height/2);
      wrap.style.transform = `perspective(600px) rotateY(${dx*4}deg) rotateX(${-dy*3}deg)`;
    });
    article.addEventListener('mouseleave', () => {
      const wrap = article.querySelector('.card-image-wrap');
      if (wrap) { wrap.style.transition = 'transform 0.7s ease'; wrap.style.transform = ''; }
    });
  }

  /* â”€â”€ SAVE ALL CHANGES â”€â”€ */
  function saveAllChanges() {
    const data = { texts: {}, products: [], hero: {} };

    /* Hero */
    const eyebrow = document.querySelector('.hero-eyebrow');
    const sub     = document.querySelector('.hero-sub');
    if (eyebrow) data.hero.eyebrow = eyebrow.textContent;
    if (sub)     data.hero.sub     = sub.textContent;

    /* Products */
    document.querySelectorAll('.product-card').forEach((card, i) => {
      const prod = {};
      const nameEl  = card.querySelector('.card-name-inner');
      const priceEl = card.querySelector('.card-price');
      const matEl   = card.querySelector('.card-material');
      const badgeEl = card.querySelector('.card-badge');
      const imgEl   = card.querySelector('img.card-img');

      if (nameEl)  prod.name     = nameEl.textContent;
      if (priceEl) prod.price    = priceEl.textContent.replace(/[â‚¹,]/g,'').trim();
      if (matEl)   prod.material = matEl.textContent;
      if (badgeEl) prod.badge    = badgeEl.textContent;
      if (imgEl)   prod.img      = imgEl.src;

      data.products.push(prod);
    });

    /* General editable texts */
    EDITABLE_SELECTORS.forEach(sel => {
      document.querySelectorAll(sel).forEach((el, i) => {
        const key = sel + (i > 0 ? ':' + i : '');
        data.texts[key] = el.innerHTML;
      });
    });

    saveData(data);
    showDevToast('ðŸ’¾ Saved!', 'All changes saved to browser storage.');
  }

  /* â”€â”€ RESET â”€â”€ */
  function resetAll() {
    if (!confirm('Reset ALL content to original defaults? This cannot be undone.')) return;
    localStorage.removeItem(STORAGE_KEY);
    location.reload();
  }

  /* â”€â”€ GENERIC PANEL CREATOR â”€â”€ */
  function createPanel(title, bodyHTML) {
    /* Remove any existing panel */
    document.querySelectorAll('.dev-side-panel').forEach(p => p.remove());
    const devOverlay = document.getElementById('dev-overlay') || (() => {
      const o = document.createElement('div');
      o.id = 'dev-overlay';
      o.addEventListener('click', () => {
        document.querySelectorAll('.dev-side-panel').forEach(p => p.remove());
        o.remove();
      });
      document.body.appendChild(o);
      return o;
    })();
    requestAnimationFrame(() => devOverlay.classList.add('dev-overlay-active'));

    const panel = document.createElement('div');
    panel.className = 'dev-side-panel';
    panel.innerHTML = `
      <div class="dev-panel-header">
        <h4 class="dev-panel-title">${title}</h4>
        <button class="dev-panel-close">âœ•</button>
      </div>
      <div class="dev-panel-body">${bodyHTML}</div>
    `;
    document.body.appendChild(panel);
    requestAnimationFrame(() => panel.classList.add('dev-panel-open'));

    panel.querySelector('.dev-panel-close').addEventListener('click', () => {
      panel.remove();
      devOverlay.classList.remove('dev-overlay-active');
      devOverlay.remove();
    });

    return panel;
  }

  /* â”€â”€ DEV TOAST â”€â”€ */
  function showDevToast(title, msg) {
    const existing = document.getElementById('dev-toast-msg');
    if (existing) existing.remove();
    const t = document.createElement('div');
    t.id = 'dev-toast-msg';
    t.innerHTML = `<strong>${title}</strong><br><span>${msg}</span>`;
    document.body.appendChild(t);
    requestAnimationFrame(() => t.classList.add('dev-toast-visible'));
    setTimeout(() => {
      t.classList.remove('dev-toast-visible');
      setTimeout(() => t.remove(), 400);
    }, 3000);
  }

  /* ============================================================
     VERCEL DEPLOY â€” Direct API deployment
     ============================================================ */

  const VERCEL_TOKEN_KEY = 'shanayafashion_vercel_token';
  const VERCEL_PROJ_KEY  = 'shanayafashion_vercel_project';

  /* â”€â”€ Serialize current page to clean HTML â”€â”€ */
  async function serializePageHTML() {
    /* Clone the document */
    const clone = document.documentElement.cloneNode(true);

    /* Remove dev-mode-only elements */
    ['#dev-toolbar', '#dev-pin-overlay', '#dev-overlay', '.dev-side-panel',
     '#dev-toast-msg', '.dev-price-popover', '.dev-img-overlay']
      .forEach(sel => clone.querySelectorAll(sel).forEach(el => el.remove()));

    /* Remove dev-mode body class */
    clone.querySelector('body').classList.remove('dev-mode-active');

    /* Remove contenteditable attributes */
    clone.querySelectorAll('[contenteditable]').forEach(el => {
      el.removeAttribute('contenteditable');
      el.classList.remove('dev-editable', 'dev-editing', 'dev-price-editable');
    });

    /* Inline all updated image src values directly in img tags */
    clone.querySelectorAll('img[src^="data:"]').forEach(img => {
      /* base64 images are already inline â€” nothing to do */
    });

    /* Add a <script> that bakes in the saved localStorage data so
       changes load automatically on the deployed site */
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const bakeScript = clone.ownerDocument
        ? document.createElement('script')
        : clone.querySelector('script');
      const s = document.createElement('script');
      s.textContent = `
/* Shanaya Fashion â€” Baked-in content from Dev Mode */
(function(){
  try { localStorage.setItem('${STORAGE_KEY}', ${JSON.stringify(saved)}); } catch(e){}
})();
`;
      const head = clone.querySelector('head');
      if (head) head.insertBefore(s, head.firstChild);
    }

    return '<!DOCTYPE html>\n' + clone.outerHTML;
  }

  /* â”€â”€ Fetch a static asset as text â”€â”€ */
  async function fetchAsset(path) {
    try {
      const res = await fetch(path);
      if (!res.ok) throw new Error(res.status);
      return await res.text();
    } catch (e) {
      console.warn('Could not fetch asset:', path, e);
      return null;
    }
  }

  /* â”€â”€ EXPORT: Download updated index.html â”€â”€ */
  async function exportAndDownload() {
    showDevToast('â¬‡ Preparing Exportâ€¦', 'Generating your updated site file.');
    try {
      const html = await serializePageHTML();
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href = url;
      a.download = 'index.html';
      a.click();
      URL.revokeObjectURL(url);
      showDevToast('âœ“ Downloaded!', 'Replace index.html in your project and redeploy.');
    } catch (err) {
      showDevToast('âœ— Export failed', err.message);
    }
  }

  /* â”€â”€ VERCEL DEPLOY PANEL â”€â”€ */
  function openVercelDeployPanel() {
    /* Deploying = ending this dev session on this device */
    sessionStorage.removeItem(SESSION_KEY);
    const savedToken   = localStorage.getItem(VERCEL_TOKEN_KEY) || '';
    const savedProject = localStorage.getItem(VERCEL_PROJ_KEY)  || '';
    const isHTTPS = location.protocol === 'https:';

    const panel = createPanel('ðŸš€ Deploy to Vercel', `
      ${!isHTTPS ? `
        <div class="dev-deploy-notice">
          <strong>âš  Local File Detected</strong><br>
          Vercel API calls require HTTPS. When your site is live on Vercel,
          this button will push updates directly. For now, use
          <strong>â¬‡ Export HTML</strong> and upload the file manually.
        </div>
      ` : ''}

      <div class="dev-panel-field">
        <label>Vercel API Token
          <a href="https://vercel.com/account/tokens" target="_blank" class="dev-label-link">Get yours â†’</a>
        </label>
        <input type="password" id="dev-vtoken"
          placeholder="paste your Vercel token here"
          value="${savedToken}"
          autocomplete="off">
        <div class="dev-field-hint">Stored locally in your browser. Never sent anywhere except Vercel's API.</div>
      </div>

      <div class="dev-panel-field">
        <label>Vercel Project Name
          <a href="https://vercel.com/dashboard" target="_blank" class="dev-label-link">Find it â†’</a>
        </label>
        <input type="text" id="dev-vproject"
          placeholder="e.g. shanaya-fashion"
          value="${savedProject}">
        <div class="dev-field-hint">The project name shown in your Vercel dashboard.</div>
      </div>

      <div class="dev-panel-field">
        <label>Team / Scope (optional)</label>
        <input type="text" id="dev-vteam" placeholder="leave blank for personal account">
      </div>

      <div class="dev-deploy-status" id="dev-deploy-status" style="display:none"></div>

      <button class="dev-panel-btn-primary" id="dev-deploy-go"
        style="background:var(--teal)">
        ðŸš€ Deploy Now
      </button>

      <div class="dev-deploy-steps" id="dev-deploy-steps" style="display:none">
        <div class="deploy-step" id="dstep-1">â³ Preparing filesâ€¦</div>
        <div class="deploy-step" id="dstep-2">â³ Uploading assetsâ€¦</div>
        <div class="deploy-step" id="dstep-3">â³ Creating deploymentâ€¦</div>
        <div class="deploy-step" id="dstep-4">â³ Waiting for buildâ€¦</div>
        <div class="deploy-step" id="dstep-done" style="display:none"></div>
      </div>

      <hr style="border:none;border-top:1px solid #ebebeb;margin:24px 0">
      <p style="font-size:0.72rem;color:#8a8a8a;line-height:1.6">
        <strong>How it works:</strong> Dev mode exports your current page HTML (with all
        text, price and image changes baked in), fetches your CSS/JS assets, then sends
        everything to Vercel's API as a fresh deployment. Your live URL stays the same.
      </p>
    `);

    document.getElementById('dev-deploy-go').addEventListener('click', () => {
      const token   = document.getElementById('dev-vtoken').value.trim();
      const project = document.getElementById('dev-vproject').value.trim();
      const team    = document.getElementById('dev-vteam').value.trim();

      if (!token)   { showDevToast('âš  Missing Token',   'Enter your Vercel API token.'); return; }
      if (!project) { showDevToast('âš  Missing Project', 'Enter your Vercel project name.'); return; }

      /* Persist for next time */
      localStorage.setItem(VERCEL_TOKEN_KEY, token);
      localStorage.setItem(VERCEL_PROJ_KEY,  project);

      /* Run deploy */
      deployToVercel(token, project, team || null);
    });
  }

  /* â”€â”€ STEP INDICATOR HELPERS â”€â”€ */
  function setDeployStep(stepId, state, msg) {
    const el = document.getElementById(stepId);
    if (!el) return;
    const icons = { ok: 'âœ…', err: 'âŒ', loading: 'â³', warn: 'âš ï¸' };
    el.textContent = (icons[state] || 'â³') + ' ' + msg;
    el.className = 'deploy-step deploy-step-' + state;
    el.style.display = 'block';
  }

  /* â”€â”€ CORE DEPLOY FUNCTION â”€â”€ */
  async function deployToVercel(token, projectName, teamId) {
    const stepsEl = document.getElementById('dev-deploy-steps');
    const btn     = document.getElementById('dev-deploy-go');
    if (stepsEl) stepsEl.style.display = 'block';
    if (btn)     { btn.disabled = true; btn.textContent = 'Deployingâ€¦'; }

    const headers = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    };
    const teamQ = teamId ? `?teamId=${encodeURIComponent(teamId)}` : '';

    try {
      /* â”€â”€ Step 1: Prepare files â”€â”€ */
      setDeployStep('dstep-1', 'loading', 'Preparing filesâ€¦');

      const htmlContent = await serializePageHTML();
      const assetPaths  = [
        'css/styles.css',
        'css/devmode.css',
        'js/app.js',
        'js/devmode.js',
        'vercel.json',
      ];

      const assets = await Promise.all(
        assetPaths.map(async p => ({ path: p, content: await fetchAsset(p) }))
      );

      /* Build file list */
      const files = [
        { file: 'index.html', data: btoa(unescape(encodeURIComponent(htmlContent))), encoding: 'base64' },
        ...assets
          .filter(a => a.content !== null)
          .map(a => ({ file: a.path, data: btoa(unescape(encodeURIComponent(a.content))), encoding: 'base64' })),
      ];

      /* Add product images that are base64 data URIs */
      document.querySelectorAll('.product-card img.card-img').forEach((img, i) => {
        if (img.src && img.src.startsWith('data:image/')) {
          const ext  = img.src.split(';')[0].split('/')[1] || 'png';
          const b64  = img.src.split(',')[1];
          files.push({ file: `images/kurti${i + 1}.${ext}`, data: b64, encoding: 'base64' });
        }
      });

      setDeployStep('dstep-1', 'ok', `Prepared ${files.length} files`);

      /* â”€â”€ Step 2: Upload each file â”€â”€ */
      setDeployStep('dstep-2', 'loading', 'Uploading filesâ€¦');

      /* Vercel v13 deployments accept files directly in the request body */
      setDeployStep('dstep-2', 'ok', 'Files ready');

      /* â”€â”€ Step 3: Create deployment â”€â”€ */
      setDeployStep('dstep-3', 'loading', 'Creating deployment on Vercelâ€¦');

      const deployRes = await fetch(`https://api.vercel.com/v13/deployments${teamQ}`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          name: projectName,
          files,
          projectSettings: {
            framework: null,
            buildCommand: null,
            outputDirectory: null,
            installCommand: null,
          },
          target: 'production',
        }),
      });

      const deployData = await deployRes.json();

      if (!deployRes.ok) {
        const errMsg = deployData.error?.message || JSON.stringify(deployData);
        setDeployStep('dstep-3', 'err', `API error: ${errMsg}`);
        if (btn) { btn.disabled = false; btn.textContent = 'ðŸš€ Deploy Now'; }
        return;
      }

      setDeployStep('dstep-3', 'ok', `Deployment created: ${deployData.id}`);

      /* â”€â”€ Step 4: Poll for readiness â”€â”€ */
      setDeployStep('dstep-4', 'loading', 'Waiting for deployment to go liveâ€¦');

      const deployId  = deployData.id;
      const deployUrl = deployData.url ? `https://${deployData.url}` : null;
      let   attempts  = 0;
      const maxWait   = 60; /* 60 Ã— 3s = 3 minutes max */

      const pollInterval = setInterval(async () => {
        attempts++;
        try {
          const statusRes = await fetch(
            `https://api.vercel.com/v13/deployments/${deployId}${teamQ}`,
            { headers }
          );
          const statusData = await statusRes.json();
          const state = statusData.readyState || statusData.status;

          if (state === 'READY') {
            clearInterval(pollInterval);
            setDeployStep('dstep-4', 'ok', 'Deployment is live!');

            const liveUrl = deployData.url ? `https://${deployData.url}` : 'your Vercel URL';
            const doneEl = document.getElementById('dstep-done');
            if (doneEl) {
              doneEl.style.display = 'block';
              doneEl.innerHTML = `
                <div class="deploy-success">
                  <div class="deploy-success-icon">ðŸŽ‰</div>
                  <strong>Your site is live!</strong>
                  <a href="${liveUrl}" target="_blank" class="deploy-live-link">
                    ${liveUrl} â†’
                  </a>
                </div>
              `;
            }
            showDevToast('ðŸŽ‰ Deployed!', 'Your changes are now live on Vercel.');
            if (btn) { btn.disabled = false; btn.textContent = 'ðŸš€ Deploy Again'; }

          } else if (state === 'ERROR' || state === 'CANCELED') {
            clearInterval(pollInterval);
            setDeployStep('dstep-4', 'err', `Deployment failed: ${state}`);
            if (btn) { btn.disabled = false; btn.textContent = 'ðŸš€ Deploy Now'; }

          } else {
            setDeployStep('dstep-4', 'loading',
              `Buildingâ€¦ (${state || 'QUEUED'}, ${attempts * 3}s elapsed)`);
          }

          if (attempts >= maxWait) {
            clearInterval(pollInterval);
            setDeployStep('dstep-4', 'warn',
              `Timed out polling. Check Vercel dashboard for status.`);
            if (btn) { btn.disabled = false; btn.textContent = 'ðŸš€ Deploy Now'; }
          }
        } catch (pollErr) {
          /* Polling errors are non-fatal â€” keep trying */
        }
      }, 3000);

    } catch (err) {
      setDeployStep('dstep-3', 'err', err.message || 'Unknown error');
      showDevToast('âœ— Deploy Failed', err.message);
      if (btn) { btn.disabled = false; btn.textContent = 'ðŸš€ Deploy Now'; }
    }
  }

  /* â”€â”€ LOGO CLICK TRIGGER â”€â”€ */
  function initTrigger() {
    const logo = document.querySelector('.nav-logo');
    if (!logo) return;

    logo.addEventListener('click', (e) => {
      if (isActive) return; /* already active */
      logoClicks++;
      clearTimeout(logoTimer);
      logoTimer = setTimeout(() => { logoClicks = 0; }, 2000);

      if (logoClicks >= 5) {
        logoClicks = 0;
        e.preventDefault();
        enteredPin = '';
        createPinPad();
      }
    });
  }

  /* â”€â”€ INIT â”€â”€ */
  (function init() {
    applySavedContent();
    initTrigger();

    /* â”€â”€ Auto-restore dev mode if session flag is set â”€â”€ */
    /* This fires whenever the user navigates to a new page while dev mode was active */
    if (sessionStorage.getItem(SESSION_KEY) === '1') {
      /* Small delay so page scripts (product.js, cart.js) can run first */
      setTimeout(activateDevMode, 150);
    }

    /* Keyboard shortcut: Ctrl + Shift + D */
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'D') {
        e.preventDefault();
        if (isActive) {
          deactivateDevMode();
        } else {
          enteredPin = '';
          createPinPad();
        }
      }
    });
  })();

  /* ================================================================
     FULL-PAGE DEV MODE  (product.html + cart.html)
     Scans the entire DOM â€” makes every visible text element editable
     and attaches image-replace overlays to every <img>.
     ================================================================ */

  /* Tags whose TEXT content is directly editable */
  const EDITABLE_TAGS = new Set(['H1','H2','H3','H4','H5','H6','P','SPAN','LI','LABEL','A','BUTTON','TD','TH','CAPTION','FIGCAPTION','DT','DD','STRONG','EM','SMALL','S','MARK','B','I']);

  /* Elements to skip completely (structural / functional) */
  const SKIP_SELECTORS = [
    '#dev-toolbar', '.dev-pin-modal', '.dev-panel-overlay',
    '.dev-img-overlay', '[data-devskip]',
    'script', 'style', 'noscript', 'svg', 'path', 'circle', 'ellipse', 'line',
    '#cursor-dot', '#cursor-ring', '#scroll-progress',
    '.cart-badge', '#cart-badge',
    '.qty-btn', '#qty-minus', '#qty-plus',
    '.size-chip', '.gallery-thumb',
    '.dev-editable',  /* don't double-init */
    'nav a',          /* nav links â€” don't break navigation */
  ].join(',');

  /* â”€â”€ Master scanner: runs on product OR cart page â”€â”€ */
  function scanAndMakeEditable() {
    /* 1. Text elements */
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT, {
      acceptNode(node) {
        /* Skip dev UI */
        if (node.closest && node.closest('#dev-toolbar, .dev-pin-modal, .dev-panel-overlay, .dev-img-overlay, #cursor-dot, #cursor-ring, #scroll-progress')) {
          return NodeFilter.FILTER_REJECT;
        }
        /* Skip SVGs */
        if (node.tagName === 'SVG' || node.namespaceURI === 'http://www.w3.org/2000/svg') {
          return NodeFilter.FILTER_REJECT;
        }
        if (EDITABLE_TAGS.has(node.tagName)) return NodeFilter.FILTER_ACCEPT;
        return NodeFilter.FILTER_SKIP;
      }
    });

    const seen = new Set();
    let node;
    while ((node = walker.nextNode())) {
      if (seen.has(node)) continue;
      seen.add(node);

      /* Skip if already editable or matches skip selectors */
      if (node.isContentEditable) continue;
      if (node.matches && node.matches(SKIP_SELECTORS)) continue;

      /* Only edit if there's meaningful text content */
      const text = node.textContent.trim();
      if (!text || text.length < 1) continue;

      /* Don't make parent if a child is already editable (avoid nesting) */
      if (node.querySelector && node.querySelector('[contenteditable="true"]')) continue;

      node.contentEditable = 'true';
      node.classList.add('dev-editable');
      node.dataset.devOriginal = node.innerHTML;
      node.addEventListener('focus', onEditFocus);
      node.addEventListener('blur',  onEditBlur);
    }

    /* 2. Images â€” attach replace overlay to every <img> */
    document.querySelectorAll('img').forEach(img => {
      /* Skip images in the dev toolbar / pin modal */
      if (img.closest('#dev-toolbar, .dev-pin-modal, .dev-panel-overlay')) return;
      /* Skip already-overlaid images */
      if (img.closest('.dev-img-wrap')) return;

      attachImageOverlay(img);
    });

    /* 3. Background-image elements on the main product gallery */
    const mainWrap = document.querySelector('.gallery-main-wrap');
    if (mainWrap && !mainWrap.querySelector('.dev-img-overlay')) {
      const ov = buildImageOverlay('ðŸ“· Replace main photo', (dataUrl) => {
        const mainImg = document.getElementById('gallery-main-img');
        if (mainImg) mainImg.src = dataUrl;
        saveProductImageOverride(0, dataUrl);
      });
      mainWrap.appendChild(ov);
    }
  }

  /* Wrap an img in a relative-positioned container and add an overlay button */
  function attachImageOverlay(img) {
    /* Don't wrap SVG, data: icons, or 0-size images */
    if (!img.src || img.src.startsWith('data:image/svg')) return;
    if (img.width < 30 && img.height < 30) return;

    /* Determine a label */
    const label = img.alt ? `ðŸ“· ${img.alt.slice(0,28)}` : 'ðŸ“· Replace image';

    /* Build overlay */
    const ov = buildImageOverlay(label, (dataUrl) => {
      img.src = dataUrl;
      /* If this is the gallery main img, also save it */
      if (img.id === 'gallery-main-img') {
        saveProductImageOverride(0, dataUrl);
      }
      /* If it's a cart item image, update the display only (cart is session-only) */
      showDevToast('âœ“ Image updated', 'Image replaced successfully.');
    });

    /* Wrap the img */
    const parent = img.parentElement;
    if (!parent) return;

    const wrapper = document.createElement('div');
    wrapper.className = 'dev-img-wrap';
    wrapper.style.cssText = 'position:relative;display:inline-block;width:100%;';
    parent.insertBefore(wrapper, img);
    wrapper.appendChild(img);
    wrapper.appendChild(ov);
  }

  /* Build a reusable image overlay div */
  function buildImageOverlay(label, onReplace) {
    const ov = document.createElement('div');
    ov.className = 'dev-img-overlay';
    ov.innerHTML = `<span>${label}</span>`;
    ov.addEventListener('click', (e) => {
      e.stopPropagation();
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = (ev) => {
        const file = ev.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (re) => onReplace(re.target.result);
        reader.readAsDataURL(file);
      };
      input.click();
    });
    return ov;
  }

  /* Save product image override to localStorage */
  function saveProductImageOverride(idx, dataUrl) {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    if (id === null || !window.ShanayaStore) return;
    const devData = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    if (!devData.products) devData.products = {};
    if (!devData.products[id]) devData.products[id] = {};
    if (!devData.products[id].images) devData.products[id].images = [];
    devData.products[id].images[idx] = dataUrl;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(devData));
  }

  /* ================================================================
     PRODUCT PAGE DEV MODE â€” entry point
     ================================================================ */
  function initProductPageDevMode() {
    /* Wait until product.js has fully rendered the product */
    waitForProductRender(() => {
      scanAndMakeEditable();
      showDevToast('âœ¦ Product page ready', 'Every text & image is now editable. Click anything to change it.');
    });
  }

  function openProductEditorPanel() {
    document.querySelectorAll('.dev-product-editor-panel').forEach(p => p.remove());
    const params  = new URLSearchParams(window.location.search);
    const id      = parseInt(params.get('id'), 10);
    const product = window.ShanayaStore ? window.ShanayaStore.getProductById(id) : null;
    if (!product) return;

    const panel = document.createElement('div');
    panel.className = 'dev-product-editor-panel dev-panel-overlay';
    panel.innerHTML = `
      <div class="dev-panel-modal">
        <div class="dev-panel-header">
          <h3>âœŽ Edit Product: ${product.name}</h3>
          <button class="dev-panel-close" id="dev-prod-editor-close">âœ•</button>
        </div>
        <div class="dev-panel-body">
          <div class="dev-field-group">
            <label class="dev-field-label">Product Name</label>
            <input class="dev-field-input" id="dpe-name" type="text" value="${product.name}">
          </div>
          <div class="dev-field-group">
            <label class="dev-field-label">Price (â‚¹)</label>
            <input class="dev-field-input" id="dpe-price" type="number" value="${product.price}">
          </div>
          <div class="dev-field-group">
            <label class="dev-field-label">Original Price (â‚¹, leave blank if none)</label>
            <input class="dev-field-input" id="dpe-price-old" type="number" value="${product.priceOld || ''}">
          </div>
          <div class="dev-field-group">
            <label class="dev-field-label">Material</label>
            <input class="dev-field-input" id="dpe-material" type="text" value="${product.material}">
          </div>
          <div class="dev-field-group">
            <label class="dev-field-label">Badge Text (leave blank for none)</label>
            <input class="dev-field-input" id="dpe-badge" type="text" value="${product.badge || ''}">
          </div>
          <div class="dev-field-group">
            <label class="dev-field-label">Description</label>
            <textarea class="dev-field-input dev-field-textarea" id="dpe-desc" rows="4">${product.description}</textarea>
          </div>
        </div>
        <div class="dev-panel-footer">
          <button class="dev-tb-btn dev-tb-btn-save" id="dpe-save">ðŸ’¾ Save to Store</button>
          <button class="dev-tb-btn" id="dpe-cancel">Cancel</button>
        </div>
      </div>
    `;
    document.body.appendChild(panel);
    requestAnimationFrame(() => panel.classList.add('dev-panel-active'));

    panel.querySelector('#dev-prod-editor-close').addEventListener('click', () => panel.remove());
    panel.querySelector('#dpe-cancel').addEventListener('click', () => panel.remove());
    panel.querySelector('#dpe-save').addEventListener('click', () => {
      const name     = panel.querySelector('#dpe-name').value.trim();
      const price    = panel.querySelector('#dpe-price').value.trim();
      const priceOld = panel.querySelector('#dpe-price-old').value.trim();
      const material = panel.querySelector('#dpe-material').value.trim();
      const badge    = panel.querySelector('#dpe-badge').value.trim();
      const desc     = panel.querySelector('#dpe-desc').value.trim();

      if (window.ShanayaStore) {
        window.ShanayaStore.saveProductOverride(id, 'name',        name);
        window.ShanayaStore.saveProductOverride(id, 'price',       price);
        window.ShanayaStore.saveProductOverride(id, 'priceOld',    priceOld);
        window.ShanayaStore.saveProductOverride(id, 'material',    material);
        window.ShanayaStore.saveProductOverride(id, 'badge',       badge);
        window.ShanayaStore.saveProductOverride(id, 'description', desc);
      }

      /* Update DOM live */
      const el = (id) => document.getElementById(id);
      if (el('product-name'))   el('product-name').textContent   = name;
      if (el('product-price'))  el('product-price').textContent  = `â‚¹${Number(price).toLocaleString('en-IN')}`;
      if (el('product-material')) el('product-material').textContent = material;
      if (el('product-description')) el('product-description').textContent = desc;
      if (el('product-badge'))  { el('product-badge').textContent = badge; el('product-badge').style.display = badge ? '' : 'none'; }
      if (el('product-price-old')) {
        el('product-price-old').textContent   = priceOld ? `â‚¹${Number(priceOld).toLocaleString('en-IN')}` : '';
        el('product-price-old').style.display = priceOld ? '' : 'none';
      }
      document.title = `${name} â€” Shanaya Fashion`;
      window.dispatchEvent(new CustomEvent('shanaya:devupdate'));
      showDevToast('âœ“ Product Saved', `${name} updated in store.`);
      panel.remove();
    });
  }

  /* ================================================================
     CART PAGE DEV MODE â€” entry point
     ================================================================ */
  function initCartPageDevMode() {
    scanAndMakeEditable();
    showDevToast('âœ¦ Cart page ready', 'Every text is editable. Use "Edit Contact Info" for phone number.');
  }

  function openCartEditorPanel() {
    document.querySelectorAll('.dev-cart-editor-panel').forEach(p => p.remove());
    const settings = window.ShanayaStore ? window.ShanayaStore.getDevSettings() : {};

    const panel = document.createElement('div');
    panel.className = 'dev-cart-editor-panel dev-panel-overlay';
    panel.innerHTML = `
      <div class="dev-panel-modal">
        <div class="dev-panel-header">
          <h3>âœŽ Edit Contact & Cart Settings</h3>
          <button class="dev-panel-close" id="dev-cart-editor-close">âœ•</button>
        </div>
        <div class="dev-panel-body">
          <div class="dev-field-group">
            <label class="dev-field-label">Phone Number (digits only)</label>
            <input class="dev-field-input" id="dce-phone" type="text" value="${settings.phone || '7947146084'}">
          </div>
          <div class="dev-field-group">
            <label class="dev-field-label">Order Confirmation Message</label>
            <textarea class="dev-field-input dev-field-textarea" id="dce-confirm-msg" rows="3">${settings.confirmMsg || ''}</textarea>
          </div>
          <div class="dev-field-group">
            <label class="dev-field-label">Shipping & Delivery Note</label>
            <textarea class="dev-field-input dev-field-textarea" id="dce-shipping" rows="2">${settings.shippingNote || ''}</textarea>
          </div>
        </div>
        <div class="dev-panel-footer">
          <button class="dev-tb-btn dev-tb-btn-save" id="dce-save">ðŸ’¾ Save Contact Settings</button>
          <button class="dev-tb-btn" id="dce-cancel">Cancel</button>
        </div>
      </div>
    `;
    document.body.appendChild(panel);
    requestAnimationFrame(() => panel.classList.add('dev-panel-active'));

    panel.querySelector('#dev-cart-editor-close').addEventListener('click', () => panel.remove());
    panel.querySelector('#dce-cancel').addEventListener('click', () => panel.remove());
    panel.querySelector('#dce-save').addEventListener('click', () => {
      const phone      = panel.querySelector('#dce-phone').value.trim();
      const confirmMsg = panel.querySelector('#dce-confirm-msg').value.trim();
      const shipping   = panel.querySelector('#dce-shipping').value.trim();

      if (window.ShanayaStore) {
        window.ShanayaStore.saveDevSetting('phone', phone);
        window.ShanayaStore.saveDevSetting('confirmMsg', confirmMsg);
        window.ShanayaStore.saveDevSetting('shippingNote', shipping);
      }

      const el = (id) => document.getElementById(id);
      if (el('btn-confirm-call')) el('btn-confirm-call').href = `tel:${phone}`;
      if (el('btn-confirm-number')) el('btn-confirm-number').textContent = `+91 ${phone}`;
      if (el('summary-shipping-note') && shipping)  el('summary-shipping-note').textContent  = shipping;
      if (el('confirm-instruction')   && confirmMsg) el('confirm-instruction').textContent = confirmMsg;
      if (el('footer-phone')) { el('footer-phone').textContent = `+91 ${phone}`; el('footer-phone').href = `tel:${phone}`; }

      window.dispatchEvent(new CustomEvent('shanaya:devupdate'));
      showDevToast('✓ Settings Saved', 'Phone & messages updated.');
      panel.remove();
    });
  }

  function openChatbotEditorPanel() {
    document.querySelectorAll('.dev-chatbot-editor-panel').forEach(p => p.remove());
    const settings = window.ShanayaStore ? window.ShanayaStore.getDevSettings() : {};
    const chatbot = settings.chatbot || {};

    function htmlToPlain(html) {
      if (!html) return '';
      let text = html.replace(/<br\s*\/?>/gi, '\n');
      text = text.replace(/<strong>(.*?)<\/strong>/gi, '**$1**');
      text = text.replace(/<a href="tel:[^"]+"[^>]*>(.*?)<\/a>/gi, '$1');
      text = text.replace(/<a href="https:\/\/wa\.me\/[^"]+"[^>]*>(.*?)<\/a>/gi, '$1');
      return text;
    }

    const botName = chatbot.name || 'Shanaya Fashion';
    const botStatus = chatbot.status || 'Usually replies in minutes';
    const botAvatar = chatbot.avatar || '✦';
    const greeting = htmlToPlain(chatbot.greeting || `Namaste! 🌸 Welcome to **Shanaya Fashion**.\nI'm your style assistant. Ask me anything — or tap a quick question below!`);
    const fallback = htmlToPlain(chatbot.fallback || `I'm not sure about that, but our team will be happy to help!\n📞 Call +91 ${settings.phone || '7947146084'} | WhatsApp`);

    const defaultFaqs = [
      {
        id: 'location',
        tags: 'location, where, address, siliguri, shop, store, find, khalpara',
        question: '📍 Where are you located?',
        answer: `We are based in **Khalpara, Siliguri, West Bengal**. We're a boutique brand — you can reach us by phone or WhatsApp to arrange a visit or place an order.`
      },
      {
        id: 'hours',
        tags: 'hours, timing, open, time, when, working, available, closed',
        question: '🕐 What are your working hours?',
        answer: `We're available **Monday – Saturday, 10 AM – 8 PM**. On Sundays we respond to WhatsApp messages. For urgent queries, call us anytime!`
      },
      {
        id: 'order',
        tags: 'order, buy, purchase, how, place, book, confirm',
        question: '🛍 How do I place an order?',
        answer: `It's simple!\n1️⃣ Browse our collection\n2️⃣ Call us on +91 ${settings.phone || '7947146084'} or message on WhatsApp\n3️⃣ We'll confirm size, availability & delivery — personally!`
      },
      {
        id: 'delivery',
        tags: 'delivery, shipping, ship, deliver, days, fast, free, charge, fee',
        question: '🚚 What are the delivery details?',
        answer: `**Free delivery** on orders above ₹2,000 across India. For orders below ₹2,000, a small shipping fee applies.\nDelivery takes **4–7 business days** depending on your location.`
      },
      {
        id: 'payment',
        tags: 'payment, pay, cash, upi, online, gpay, phonepay, cod, transfer, bank',
        question: '💳 How do I pay?',
        answer: `We accept **UPI, bank transfer, Google Pay, PhonePe**, and **cash on delivery** for select pincodes. We don't have an online payment gateway — all orders are confirmed personally with our team. Call or WhatsApp to arrange!`
      },
      {
        id: 'returns',
        tags: 'return, exchange, refund, replace, wrong, damage, defect, policy',
        question: '↩ What is your return policy?',
        answer: `We offer a **15-day return/exchange** policy. If your item arrives damaged or is not as described, contact us within 15 days of delivery. Items must be unworn, unwashed, and in original condition. Call or WhatsApp to initiate.`
      },
      {
        id: 'size',
        tags: 'size, sizing, fit, measure, small, medium, large, xl, chart, guide',
        question: '📏 How do I choose the right size?',
        answer: `Each product listing mentions the available sizes (S, M, L, XL, XXL). For custom fitting or size advice, just call us on +91 ${settings.phone || '7947146084'} or send your measurements on WhatsApp — we'll guide you personally!`
      },
      {
        id: 'custom',
        tags: 'custom, customise, customize, tailor, made, stitching, stitch, alteration',
        question: '✂️ Do you offer customisation?',
        answer: `Yes! We offer **custom sizing and minor alterations** on most of our pieces. Contact us with your requirements — we'll discuss fabric, fit, and delivery timelines directly.`
      },
      {
        id: 'fabric',
        tags: 'fabric, material, cotton, silk, linen, quality, wash, care',
        question: '🌿 What fabrics do you use?',
        answer: `We use **premium natural fabrics** including Cotton Cambric, Pure Linen, Georgette, and Silk blends. All fabrics are ethically sourced. Care instructions are shared with every order.`
      },
      {
        id: 'contact',
        tags: 'contact, call, phone, number, reach, whatsapp, message, talk',
        question: '📞 How do I contact you?',
        answer: `You can reach us at:\n📞 +91 ${settings.phone || '7947146084'}\n💬 WhatsApp Us\n📍 Khalpara, Siliguri, West Bengal`
      },
      {
        id: 'wholesale',
        tags: 'wholesale, bulk, resell, reseller, distributor, business',
        question: '🤝 Do you sell wholesale?',
        answer: `We do offer **wholesale and bulk orders** for retailers and resellers. Contact us on WhatsApp or call to discuss pricing, minimum order quantities, and terms.`
      }
    ];

    let faqsToEdit = [];
    if (chatbot.faqs && Array.isArray(chatbot.faqs)) {
      faqsToEdit = chatbot.faqs.map(f => ({
        id: f.id,
        tags: Array.isArray(f.tags) ? f.tags.join(', ') : (f.tags || ''),
        question: f.question,
        answer: htmlToPlain(f.answer)
      }));
    } else {
      faqsToEdit = defaultFaqs.map(f => ({
        id: f.id,
        tags: f.tags,
        question: f.question,
        answer: htmlToPlain(f.answer)
      }));
    }

    const panel = document.createElement('div');
    panel.className = 'dev-chatbot-editor-panel dev-panel-overlay';
    panel.innerHTML = `
      <div class="dev-panel-modal" style="width: 760px; max-width: 95vw; max-height: 90vh;">
        <div class="dev-panel-header">
          <h3>💬 Edit FAQ Chatbot Settings</h3>
          <button class="dev-panel-close" id="dev-chat-editor-close">✖</button>
        </div>
        <div class="dev-panel-body">
          <div class="dev-panel-row">
            <div class="dev-field-group">
              <label class="dev-field-label">Bot Name</label>
              <input class="dev-field-input" id="dcb-name" type="text" value="${botName}">
            </div>
            <div class="dev-field-group">
              <label class="dev-field-label">Bot Avatar Emoji/Char</label>
              <input class="dev-field-input" id="dcb-avatar" type="text" value="${botAvatar}" maxlength="5">
            </div>
          </div>
          <div class="dev-field-group">
            <label class="dev-field-label">Status Indicator Text</label>
            <input class="dev-field-input" id="dcb-status" type="text" value="${botStatus}">
          </div>
          <div class="dev-field-group">
            <label class="dev-field-label">Greeting Message (HTML allowed)</label>
            <textarea class="dev-field-input dev-field-textarea" id="dcb-greeting" rows="4">${greeting}</textarea>
          </div>
          <div class="dev-field-group">
            <label class="dev-field-label">Fallback Reply (HTML allowed)</label>
            <textarea class="dev-field-input dev-field-textarea" id="dcb-fallback" rows="4">${fallback}</textarea>
          </div>

          <div class="dev-faq-section-title">
            <span>Manage FAQ Topics</span>
            <button class="dev-tb-btn dev-tb-btn-add" id="dcb-add-faq-btn" style="padding: 4px 10px; font-size: 0.6rem;">＋ Add FAQ</button>
          </div>

          <div class="dev-faq-cards-container" id="dcb-faq-container">
            <!-- FAQ items will be dynamically rendered here -->
          </div>
        </div>
        <div class="dev-panel-footer">
          <button class="dev-tb-btn dev-tb-btn-save" id="dcb-save">💾 Save Chatbot Settings</button>
          <button class="dev-tb-btn" id="dcb-cancel">Cancel</button>
        </div>
      </div>
    `;

    document.body.appendChild(panel);
    requestAnimationFrame(() => panel.classList.add('dev-panel-active'));

    const container = panel.querySelector('#dcb-faq-container');

    function renderFaqCards() {
      container.innerHTML = '';
      if (faqsToEdit.length === 0) {
        container.innerHTML = '<div style="text-align:center;padding:20px;font-size:0.8rem;color:#8a8a8a;">No FAQ topics configured. Click Add FAQ to create one.</div>';
        return;
      }

      faqsToEdit.forEach((faq, idx) => {
        const card = document.createElement('div');
        card.className = 'dev-faq-card';
        card.dataset.index = idx;
        card.innerHTML = `
          <div class="dev-faq-card-header">
            <span class="dev-faq-index">FAQ Topic #${idx + 1}</span>
            <button class="dev-btn-remove-faq" data-index="${idx}">✕ Delete</button>
          </div>
          <div class="dev-panel-row">
            <div class="dev-field-group">
              <label class="dev-field-label">ID / Key (lowercase, no spaces)</label>
              <input class="dev-field-input dcb-faq-id" type="text" value="${faq.id || ''}" placeholder="e.g. shipping">
            </div>
            <div class="dev-field-group">
              <label class="dev-field-label">Keywords / Tags (comma separated)</label>
              <input class="dev-field-input dcb-faq-tags" type="text" value="${faq.tags || ''}" placeholder="e.g. ship, deliver, pack">
            </div>
          </div>
          <div class="dev-field-group">
            <label class="dev-field-label">Question Pill Text</label>
            <input class="dev-field-input dcb-faq-question" type="text" value="${faq.question || ''}" placeholder="e.g. 🚚 What is shipping cost?">
          </div>
          <div class="dev-field-group">
            <label class="dev-field-label">Answer Text (HTML allowed)</label>
            <textarea class="dev-field-input dev-field-textarea dcb-faq-answer" rows="5" placeholder="e.g. We offer free shipping on...">${faq.answer || ''}</textarea>
          </div>
        `;
        container.appendChild(card);
      });
    }

    renderFaqCards();

    // Event listener for adding an FAQ
    panel.querySelector('#dcb-add-faq-btn').addEventListener('click', () => {
      saveCurrentPanelState();
      
      faqsToEdit.push({
        id: 'new_topic_' + Date.now(),
        tags: '',
        question: '❓ New Question',
        answer: 'This is the answer.'
      });
      renderFaqCards();

      setTimeout(() => {
        container.scrollTop = container.scrollHeight;
      }, 50);
    });

    container.addEventListener('click', (e) => {
      if (e.target.classList.contains('dev-btn-remove-faq')) {
        const idx = parseInt(e.target.dataset.index, 10);
        saveCurrentPanelState();
        faqsToEdit.splice(idx, 1);
        renderFaqCards();
      }
    });

    function saveCurrentPanelState() {
      const cards = container.querySelectorAll('.dev-faq-card');
      cards.forEach(card => {
        const idx = parseInt(card.dataset.index, 10);
        if (faqsToEdit[idx]) {
          faqsToEdit[idx].id = card.querySelector('.dcb-faq-id').value.trim();
          faqsToEdit[idx].tags = card.querySelector('.dcb-faq-tags').value.trim();
          faqsToEdit[idx].question = card.querySelector('.dcb-faq-question').value.trim();
          faqsToEdit[idx].answer = card.querySelector('.dcb-faq-answer').value.trim();
        }
      });
    }

    const close = () => {
      panel.remove();
    };

    panel.querySelector('#dev-chat-editor-close').addEventListener('click', close);
    panel.querySelector('#dcb-cancel').addEventListener('click', close);

    panel.querySelector('#dcb-save').addEventListener('click', () => {
      saveCurrentPanelState();

      const validatedFaqs = faqsToEdit.map(faq => {
        const tagsArr = faq.tags.split(',')
          .map(t => t.trim().toLowerCase())
          .filter(t => t.length > 0);
        
        return {
          id: faq.id || 'topic_' + Math.random().toString(36).substring(7),
          tags: tagsArr,
          question: faq.question || 'FAQ Question',
          answer: faq.answer || 'Answer here.'
        };
      });

      const updatedChatbot = {
        name: panel.querySelector('#dcb-name').value.trim(),
        avatar: panel.querySelector('#dcb-avatar').value.trim(),
        status: panel.querySelector('#dcb-status').value.trim(),
        greeting: panel.querySelector('#dcb-greeting').value.trim(),
        fallback: panel.querySelector('#dcb-fallback').value.trim(),
        faqs: validatedFaqs
      };

      if (window.ShanayaStore) {
        window.ShanayaStore.saveDevSetting('chatbot', updatedChatbot);
      }

      window.dispatchEvent(new CustomEvent('shanaya:chatbotupdate'));
      showDevToast('✓ Chatbot Settings Saved', 'Chatbot has been reloaded with custom details.');
      panel.remove();
    });
  }

})();

