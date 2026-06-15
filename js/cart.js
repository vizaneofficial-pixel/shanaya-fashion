/* ============================================================
   SHANAYA FASHION — Cart Page Logic
   Renders cart items, summary, handles qty changes, confirm order
   ============================================================ */
'use strict';

(function initCartPage() {
  function run() {
    if (!window.ShanayaStore) { setTimeout(run, 50); return; }
    renderCart();
    updateCartBadge();
    initWhatsAppBtn();
    initClearCart();
    initDevSettings();

    // Listen for cart updates
    window.addEventListener('cart:updated', () => {
      renderCart();
      updateCartBadge();
    });
  }

  /* ── Render entire cart ── */
  function renderCart() {
    const cart      = window.ShanayaStore.getCart();
    const listEl    = document.getElementById('cart-items-list');
    const emptyEl   = document.getElementById('cart-empty-state');
    const continueLink = document.getElementById('continue-link');

    if (cart.length === 0) {
      listEl.innerHTML = '';
      emptyEl.style.display = 'flex';
      emptyEl.style.flexDirection = 'column';
      continueLink.style.display = 'none';
    } else {
      emptyEl.style.display = 'none';
      continueLink.style.display = '';
      listEl.innerHTML = cart.map(item => renderCartItem(item)).join('');

      // Attach qty + remove events
      listEl.querySelectorAll('[data-minus]').forEach(btn => {
        btn.addEventListener('click', () => {
          const { pid, size, qty } = btn.dataset;
          if (Number(qty) <= 1) {
            window.ShanayaStore.removeFromCart(Number(pid), size);
          } else {
            window.ShanayaStore.updateQty(Number(pid), size, Number(qty) - 1);
          }
        });
      });

      listEl.querySelectorAll('[data-plus]').forEach(btn => {
        btn.addEventListener('click', () => {
          const { pid, size, qty } = btn.dataset;
          window.ShanayaStore.updateQty(Number(pid), size, Number(qty) + 1);
        });
      });

      listEl.querySelectorAll('[data-remove]').forEach(btn => {
        btn.addEventListener('click', () => {
          const { pid, size } = btn.dataset;
          window.ShanayaStore.removeFromCart(Number(pid), size);
        });
      });
    }

    updateSummary();
  }

  function renderCartItem(item) {
    return `
      <div class="cart-item-card" role="listitem">
        <a href="product.html?id=${item.productId}">
          <img class="cart-item-img" src="${item.image}" alt="${item.name}" onerror="this.src=''">
        </a>
        <div class="cart-item-body">
          <a class="cart-item-name" href="product.html?id=${item.productId}">${item.name}</a>
          <div class="cart-item-meta">Size: ${item.size}</div>
          <div class="cart-item-price">₹${(item.price * item.qty).toLocaleString('en-IN')}</div>
          <div class="cart-item-controls">
            <div class="cart-item-qty">
              <button class="cart-qty-btn" data-minus data-pid="${item.productId}" data-size="${item.size}" data-qty="${item.qty}" aria-label="Decrease quantity">−</button>
              <span class="cart-qty-val">${item.qty}</span>
              <button class="cart-qty-btn" data-plus data-pid="${item.productId}" data-size="${item.size}" data-qty="${item.qty}" aria-label="Increase quantity">+</button>
            </div>
            <button class="cart-item-remove" data-remove data-pid="${item.productId}" data-size="${item.size}" aria-label="Remove ${item.name}">Remove</button>
          </div>
        </div>
      </div>
    `;
  }

  /* ── Summary ── */
  function updateSummary() {
    const cart     = window.ShanayaStore.getCart();
    const subtotal = window.ShanayaStore.getCartTotal();
    const delivery = subtotal >= 2000 ? 0 : 80;

    document.getElementById('summary-subtotal').textContent =
      `₹${subtotal.toLocaleString('en-IN')}`;

    const deliveryEl = document.getElementById('summary-delivery');
    deliveryEl.textContent = delivery === 0 ? 'FREE ✦' : `₹${delivery}`;
    deliveryEl.style.color = delivery === 0 ? 'var(--teal)' : '';

    const total = subtotal + delivery;
    document.getElementById('summary-total').textContent =
      `₹${total.toLocaleString('en-IN')}`;

    // Update WhatsApp link
    updateWhatsAppLink(cart, subtotal);
  }

  /* ── WhatsApp Order ── */
  function initWhatsAppBtn() {
    updateWhatsAppLink(window.ShanayaStore.getCart(), window.ShanayaStore.getCartTotal());
  }

  function updateWhatsAppLink(cart, total) {
    const settings = window.ShanayaStore.getDevSettings();
    const phone    = settings.phone || '7947146084';
    const btn      = document.getElementById('btn-whatsapp');
    if (!btn) return;

    const itemLines = cart.map(i => `• ${i.name} (Size: ${i.size}, Qty: ${i.qty}) — ₹${(i.price * i.qty).toLocaleString('en-IN')}`).join('\n');
    const message   = cart.length > 0
      ? `Hello! I'd like to place an order from Shanaya Fashion:\n\n${itemLines}\n\nTotal: ₹${total.toLocaleString('en-IN')}\n\nPlease confirm my order. Thank you!`
      : `Hello! I'd like to browse Shanaya Fashion's collection. Please help me.`;

    btn.href = `https://wa.me/91${phone}?text=${encodeURIComponent(message)}`;
  }

  /* ── Clear Cart ── */
  function initClearCart() {
    const btn = document.getElementById('btn-clear-cart');
    if (!btn) return;
    btn.addEventListener('click', () => {
      if (window.ShanayaStore.getCart().length === 0) return;
      if (confirm('Clear your entire cart?')) {
        window.ShanayaStore.clearCart();
      }
    });
  }

  /* ── Dev Settings (phone number etc.) ── */
  function initDevSettings() {
    const settings = window.ShanayaStore.getDevSettings();
    const phone    = settings.phone || '7947146084';

    // Update call button href
    const callBtn = document.getElementById('btn-confirm-call');
    if (callBtn) callBtn.href = `tel:${phone}`;

    // Update displayed number
    const numEl = document.getElementById('btn-confirm-number');
    if (numEl) numEl.textContent = `+91 ${phone}`;

    // Footer phone
    const footerPhone = document.getElementById('footer-phone');
    if (footerPhone) {
      footerPhone.textContent = `+91 ${phone}`;
      footerPhone.href = `tel:${phone}`;
    }

    // Confirm message
    const msgEl = document.getElementById('confirm-instruction');
    if (msgEl && settings.confirmMsg) msgEl.textContent = settings.confirmMsg;

    // Shipping note
    const noteEl = document.getElementById('summary-shipping-note');
    if (noteEl && settings.shippingNote) noteEl.textContent = settings.shippingNote;

    // Listen for dev updates
    window.addEventListener('shanaya:devupdate', initDevSettings);
  }

  /* ── Cart Badge ── */
  function updateCartBadge() {
    const badge = document.getElementById('cart-badge');
    if (badge) badge.textContent = window.ShanayaStore.getCartCount();
  }

  run();
})();
