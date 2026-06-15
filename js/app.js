/* ============================================================
   SHANAYA FASHION — Main JavaScript
   Cinematic animations, custom cursor, scroll effects,
   cart drawer, size modal, and all microinteractions
   ============================================================ */

'use strict';

/* ── DOM refs ── */
const $  = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

/* ============================================================
   1. CUSTOM CURSOR
   ============================================================ */
(function initCursor () {
  const dot   = $('#cursor-dot');
  const ring  = $('#cursor-ring');
  const label = $('#cursor-label');
  if (!dot || !ring) return;

  let mx = 0, my = 0;   // mouse
  let rx = 0, ry = 0;   // ring actual position
  let raf;

  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
    dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
  });

  function lerp(a, b, t) { return a + (b - a) * t; }

  function loop () {
    rx = lerp(rx, mx, 0.1);
    ry = lerp(ry, my, 0.1);
    ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
    raf = requestAnimationFrame(loop);
  }
  loop();

  /* Hover states */
  function setHover(el) {
    const action = el.dataset.cursor || 'View';
    label.textContent = action;
    document.body.classList.add('cursor-hover');
    document.body.classList.remove('cursor-link');
  }
  function clearHover() {
    document.body.classList.remove('cursor-hover', 'cursor-link');
  }
  function setLink() {
    document.body.classList.add('cursor-link');
    document.body.classList.remove('cursor-hover');
  }

  $$('[data-cursor]').forEach(el => {
    el.addEventListener('mouseenter', () => setHover(el));
    el.addEventListener('mouseleave', clearHover);
  });
  $$('a, button').forEach(el => {
    if (!el.dataset.cursor) {
      el.addEventListener('mouseenter', setLink);
      el.addEventListener('mouseleave', clearHover);
    }
  });

  document.addEventListener('mouseleave', () => { dot.style.opacity = '0'; ring.style.opacity = '0'; });
  document.addEventListener('mouseenter', () => { dot.style.opacity = '1'; ring.style.opacity = '1'; });
})();

/* ============================================================
   2. SCROLL PROGRESS
   ============================================================ */
(function initScrollProgress() {
  const bar = $('#scroll-progress');
  if (!bar) return;
  window.addEventListener('scroll', () => {
    const max  = document.documentElement.scrollHeight - window.innerHeight;
    const pct  = max > 0 ? window.scrollY / max : 0;
    bar.style.transform = `scaleX(${pct})`;
  }, { passive: true });
})();

/* ============================================================
   3. NAV SCROLL EFFECT
   ============================================================ */
(function initNav() {
  const nav = $('#main-nav');
  if (!nav) return;
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });
})();

/* ============================================================
   4. HERO CANVAS — particles + gradient animation
   ============================================================ */
(function initHeroCanvas() {
  const canvas = $('#hero-canvas');
  if (!canvas) return;
  const ctx    = canvas.getContext('2d');
  let W, H, particles = [], trail = [], gradAngle = 0;
  let mandalaAngle = 0;

  let mouse = { x: undefined, y: undefined, targetX: undefined, targetY: undefined };

  const heroEl = $('#hero');
  if (heroEl) {
    heroEl.addEventListener('mousemove', e => {
      const rect = heroEl.getBoundingClientRect();
      mouse.targetX = e.clientX - rect.left;
      mouse.targetY = e.clientY - rect.top;

      // Spawn trail gold stardust particles
      for (let i = 0; i < 2; i++) {
        if (Math.random() < 0.6) {
          trail.push(new TrailParticle(mouse.targetX, mouse.targetY));
        }
      }
    });
    heroEl.addEventListener('mouseleave', () => {
      mouse.targetX = undefined;
      mouse.targetY = undefined;
    });
  }

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  /* Vector Mandala Heritage Watermark Outline */
  function drawMandala(cx, cy, maxRadius) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(mandalaAngle);
    ctx.strokeStyle = 'rgba(201, 169, 110, 0.055)';
    ctx.lineWidth = 0.8;

    // Center circle
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.stroke();

    // Concentric layers
    for (let r = 40; r <= maxRadius; r += 50) {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();

      // Dashed accent rings
      if (r === 90 || r === 190) {
        ctx.save();
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.arc(0, 0, r - 12, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Repeating petal/leaf details
      const count = 12 + Math.floor(r / 10);
      ctx.beginPath();
      for (let i = 0; i < count; i++) {
        const a1 = (Math.PI * 2 / count) * i;
        const a2 = (Math.PI * 2 / count) * (i + 1);
        const midA = (a1 + a2) / 2;

        const x1 = Math.cos(a1) * r;
        const y1 = Math.sin(a1) * r;
        const x2 = Math.cos(a2) * r;
        const y2 = Math.sin(a2) * r;
        const cpX = Math.cos(midA) * (r + 16);
        const cpY = Math.sin(midA) * (r + 16);

        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo(cpX, cpY, x2, y2);

        // Inner scallop lines
        ctx.moveTo(x1 * 0.9, y1 * 0.9);
        ctx.quadraticCurveTo(Math.cos(midA) * (r * 0.9 - 8), Math.sin(midA) * (r * 0.9 - 8), x2 * 0.9, y2 * 0.9);
      }
      ctx.stroke();
    }

    // Radial spokes/rays
    const rays = 24;
    ctx.beginPath();
    for (let i = 0; i < rays; i++) {
      const a = (Math.PI * 2 / rays) * i;
      ctx.moveTo(Math.cos(a) * 20, Math.sin(a) * 20);
      ctx.lineTo(Math.cos(a) * maxRadius, Math.sin(a) * maxRadius);
      // tiny loop endpoints
      ctx.moveTo(Math.cos(a) * maxRadius + 1.5, Math.sin(a) * maxRadius + 1.5);
      ctx.arc(Math.cos(a) * (maxRadius + 4), Math.sin(a) * (maxRadius + 4), 1.5, 0, Math.PI * 2);
    }
    ctx.stroke();

    ctx.restore();
    mandalaAngle += 0.0003; // extremely slow rotation
  }

  /* Connecting lines representing fabric weave (constellations) */
  function drawConstellations() {
    ctx.lineWidth = 0.5;
    const len = particles.length;
    for (let i = 0; i < len; i++) {
      for (let j = i + 1; j < len; j++) {
        const p1 = particles[i];
        const p2 = particles[j];
        const dx = p1.x - p2.x;
        const dy = p1.y - p2.y;
        const dist = Math.sqrt(dx*dx + dy*dy);

        if (dist < 85) {
          const alpha = (85 - dist) / 85;
          ctx.strokeStyle = `rgba(201, 169, 110, ${alpha * 0.065})`;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
      }
    }
  }

  /* Trail gold stardust particles */
  class TrailParticle {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      this.r = Math.random() * 2.2 + 0.6;
      this.vx = (Math.random() - 0.5) * 1.6;
      this.vy = (Math.random() - 0.5) * 1.6 - 0.2;
      this.alpha = 1.0;
      this.decay = Math.random() * 0.025 + 0.015;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.alpha -= this.decay;
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(201, 169, 110, ${this.alpha * 0.85})`;
      ctx.fill();
    }
  }

  /* Particles (Gold Stars and Teal Dust) */
  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x   = Math.random() * W;
      this.y   = Math.random() * H;
      this.r   = Math.random() * 1.5 + 0.3;
      this.a   = Math.random() * Math.PI * 2;
      this.spd = Math.random() * 0.3 + 0.05;
      this.opc = Math.random() * 0.55 + 0.1;
      this.dx  = Math.cos(this.a) * this.spd;
      this.dy  = Math.sin(this.a) * this.spd - 0.12; // gentle float up

      // Twinkling stars properties
      this.isStar = Math.random() < 0.25; // 25% of particles are gold stars
      this.twinkleSpeed = Math.random() * 0.015 + 0.005;
      this.phase = Math.random() * Math.PI * 2;
    }
    update(t) {
      this.x += this.dx;
      this.y += this.dy;

      // Twinkle opacity oscillation
      if (this.isStar) {
        this.opc = 0.15 + Math.abs(Math.sin(t * this.twinkleSpeed + this.phase)) * 0.7;
      }

      // Magnetic pull to mouse
      if (mouse.x !== undefined && mouse.y !== undefined) {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < 220) {
          const force = (220 - dist) / 220; // 0 to 1
          this.x += (dx / dist) * force * 0.9;
          this.y += (dy / dist) * force * 0.9;
        }
      }

      if (this.y < -4 || this.x < -4 || this.x > W + 4) this.reset();
    }
    draw() {
      if (this.isStar) {
        // Draw ✦ four-point star glare
        ctx.strokeStyle = `rgba(201, 169, 110, ${this.opc})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        // vertical
        ctx.moveTo(this.x, this.y - this.r * 2.5);
        ctx.lineTo(this.x, this.y + this.r * 2.5);
        // horizontal
        ctx.moveTo(this.x - this.r * 2.5, this.y);
        ctx.lineTo(this.x + this.r * 2.5, this.y);
        ctx.stroke();

        // center glow
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r * 0.7, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 235, 200, ${this.opc})`;
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200, 235, 225, ${this.opc})`;
        ctx.fill();
      }
    }
  }

  // Increased density from 120 to 180 particles
  for (let i = 0; i < 180; i++) particles.push(new Particle());

  /* Wave lines */
  class WaveLine {
    constructor(i) {
      this.i     = i;
      this.phase = Math.random() * Math.PI * 2;
      this.speed = 0.004 + Math.random() * 0.004;
      this.amp   = 20 + Math.random() * 40;
      this.y     = H * (0.25 + i * 0.15);
    }
    draw(t) {
      ctx.beginPath();
      for (let x = 0; x <= W; x += 4) {
        // Rippling wave based on mouse cursor distance
        let mouseRipple = 0;
        if (mouse.x !== undefined && mouse.y !== undefined) {
          const dx = mouse.x - x;
          const dy = mouse.y - this.y;
          const dist = Math.sqrt(dx*dx + dy*dy);
          if (dist < 180) {
            mouseRipple = Math.sin(x / 30 - t * 0.05) * ((180 - dist) * 0.18);
          }
        }
        const y = this.y + Math.sin(x / 120 + t * this.speed + this.phase) * this.amp
                         + Math.sin(x / 60  + t * this.speed * 1.3) * (this.amp * 0.3)
                         + mouseRipple;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `rgba(100, 200, 180, ${0.04 + this.i * 0.015})`;
      ctx.lineWidth   = 1;
      ctx.stroke();
    }
  }

  const waves = [0, 1, 2, 3].map(i => new WaveLine(i));
  let t = 0;

  function draw() {
    ctx.clearRect(0, 0, W, H);

    /* Smooth mouse interpolation */
    gradAngle += 0.003;
    const targetCenterX = W/2 + Math.cos(gradAngle) * W * 0.15;
    const targetCenterY = H/2 + Math.sin(gradAngle) * H * 0.15;

    if (mouse.targetX !== undefined) {
      if (mouse.x === undefined) {
        mouse.x = mouse.targetX;
        mouse.y = mouse.targetY;
      } else {
        mouse.x += (mouse.targetX - mouse.x) * 0.08;
        mouse.y += (mouse.targetY - mouse.y) * 0.08;
      }
    } else {
      if (mouse.x === undefined) {
        mouse.x = targetCenterX;
        mouse.y = targetCenterY;
      } else {
        mouse.x += (targetCenterX - mouse.x) * 0.05;
        mouse.y += (targetCenterY - mouse.y) * 0.05;
      }
    }

    /* Animated dark-to-teal gradient bg */
    const gx1 = W/2 + Math.cos(gradAngle) * W * 0.35;
    const gy1 = H/2 + Math.sin(gradAngle) * H * 0.25;
    const grad = ctx.createRadialGradient(gx1, gy1, 0, W/2, H/2, Math.max(W, H));
    grad.addColorStop(0,   'rgba(42,124,111,0.55)');
    grad.addColorStop(0.5, 'rgba(20,70,60,0.35)');
    grad.addColorStop(1,   'rgba(8,28,22,0.15)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Draw rotating mandala watermark in the background (center-right)
    drawMandala(W * 0.68, H * 0.5, Math.min(W, H) * 0.38);

    /* Interactive ambient glow following mouse */
    const glowX = mouse.x;
    const glowY = mouse.y;
    const glow  = ctx.createRadialGradient(glowX, glowY, 0, glowX, glowY, 420);
    glow.addColorStop(0,   'rgba(201,169,110,0.16)');
    glow.addColorStop(0.5, 'rgba(201,169,110,0.05)');
    glow.addColorStop(1,   'transparent');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    /* Waves */
    t++;
    waves.forEach(w => w.draw(t));

    /* Constellation threads */
    drawConstellations();

    /* Trail particles */
    for (let i = trail.length - 1; i >= 0; i--) {
      trail[i].update();
      if (trail[i].alpha <= 0) {
        trail.splice(i, 1);
      } else {
        trail[i].draw();
      }
    }

    /* Particles */
    particles.forEach(p => { p.update(t); p.draw(); });

    requestAnimationFrame(draw);
  }
  draw();
})();

/* ============================================================
   5. HERO LOAD ANIMATION
   ============================================================ */
(function initHeroReveal() {
  const hero   = $('#hero');
  const words  = $$('.hero-word');
  if (!hero) return;

  requestAnimationFrame(() => {
    hero.classList.add('loaded');
    words.forEach((w, i) => {
      w.style.transitionDelay = `${0.6 + i * 0.15}s`;
    });
  });
})();

/* ============================================================
   6. SCROLL REVEAL
   ============================================================ */
(function initReveal() {
  const els = $$('.reveal');
  if (!els.length) return;
  const io  = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  els.forEach(el => io.observe(el));
})();

/* ============================================================
   7. PRODUCT CARDS — 3D TILT
   ============================================================ */
(function initCardTilt() {
  $$('.product-card').forEach(card => {
    const wrap = $('.card-image-wrap', card);
    if (!wrap) return;
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const cx   = rect.left + rect.width / 2;
      const cy   = rect.top  + rect.height / 2;
      const dx   = (e.clientX - cx) / (rect.width  / 2);
      const dy   = (e.clientY - cy) / (rect.height / 2);
      wrap.style.transform = `perspective(600px) rotateY(${dx * 4}deg) rotateX(${-dy * 3}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      wrap.style.transform = 'perspective(600px) rotateY(0deg) rotateX(0deg)';
      wrap.style.transition = 'transform 0.7s cubic-bezier(0.25,0.46,0.45,0.94)';
    });
    card.addEventListener('mouseenter', () => {
      wrap.style.transition = 'transform 0.15s linear';
    });
  });
})();

/* ============================================================
   8. PARALLAX — campaign image
   ============================================================ */
(function initParallax() {
  const campaignImg = $('.campaign-image');
  if (!campaignImg) return;
  window.addEventListener('scroll', () => {
    const section = $('#campaign');
    if (!section) return;
    const rect = section.getBoundingClientRect();
    if (rect.top > window.innerHeight || rect.bottom < 0) return;
    const pct = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
    campaignImg.style.transform = `translateY(${(pct - 0.5) * 60}px)`;
  }, { passive: true });
})();

/* ============================================================
   9. ANIMATED COUNTER (philosophy stats)
   ============================================================ */
(function initCounters() {
  const counters = $$('.stat-number[data-count]');
  if (!counters.length) return;
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el     = e.target;
      const target = +el.dataset.count;
      const suffix = el.dataset.suffix || '';
      let start = 0;
      const dur = 1800;
      const step = timestamp => {
        if (!start) start = timestamp;
        const prog = Math.min((timestamp - start) / dur, 1);
        const ease = 1 - Math.pow(1 - prog, 3);
        el.textContent = Math.round(ease * target) + suffix;
        if (prog < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      io.unobserve(el);
    });
  }, { threshold: 0.5 });
  counters.forEach(el => io.observe(el));
})();

/* ============================================================
   10. MARQUEE — duplicate for seamless loop
   ============================================================ */
(function initMarquee() {
  const track = $('.marquee-track');
  if (!track) return;
  track.innerHTML += track.innerHTML; // double for infinite scroll
})();

/* ============================================================
   11. CART SYSTEM
   ============================================================ */
const Cart = (function () {
  let items = [];

  const drawer   = $('#cart-drawer');
  const overlay  = $('#overlay-bg');
  const cartBody = $('.cart-items');
  const badgeEl  = $('#cart-badge');
  const totalEl  = $('#cart-total-value');
  const emptyEl  = $('.cart-empty');

  function formatPrice(n) {
    return '₹' + n.toLocaleString('en-IN');
  }

  function open() {
    drawer.classList.add('open');
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function close() {
    drawer.classList.remove('open');
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  function updateBadge() {
    const count = items.reduce((a, b) => a + b.qty, 0);
    badgeEl.textContent = count;
    badgeEl.classList.add('bounce');
    setTimeout(() => badgeEl.classList.remove('bounce'), 400);
  }

  function render() {
    if (items.length === 0) {
      cartBody.innerHTML = '';
      emptyEl && (emptyEl.style.display = 'block');
      totalEl && (totalEl.textContent = '₹0');
      return;
    }
    emptyEl && (emptyEl.style.display = 'none');

    cartBody.innerHTML = items.map((item, i) => `
      <div class="cart-item" data-index="${i}">
        <img class="cart-item-img" src="${item.img}" alt="${item.name}">
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-size">Size: ${item.size}</div>
          <div class="cart-item-price">${formatPrice(item.price)}</div>
          <div class="cart-qty">
            <button class="qty-btn" data-action="dec" data-index="${i}">−</button>
            <span class="qty-num">${item.qty}</span>
            <button class="qty-btn" data-action="inc" data-index="${i}">+</button>
          </div>
        </div>
      </div>
    `).join('');

    const total = items.reduce((a, b) => a + b.price * b.qty, 0);
    totalEl && (totalEl.textContent = formatPrice(total));
  }

  function add(product) {
    const existing = items.find(i => i.id === product.id && i.size === product.size);
    if (existing) {
      existing.qty++;
    } else {
      items.push({ ...product, qty: 1 });
    }
    updateBadge();
    render();
    showToast(product.name);
  }

  function changeQty(index, delta) {
    items[index].qty += delta;
    if (items[index].qty < 1) items.splice(index, 1);
    updateBadge();
    render();
  }

  /* Event delegation for qty buttons */
  cartBody && cartBody.addEventListener('click', e => {
    const btn = e.target.closest('.qty-btn');
    if (!btn) return;
    const idx  = +btn.dataset.index;
    const delta = btn.dataset.action === 'inc' ? 1 : -1;
    changeQty(idx, delta);
  });

  /* Cart open/close */
  $$('[data-cart-open]').forEach(el => el.addEventListener('click', open));
  $('#cart-close') && $('#cart-close').addEventListener('click', close);
  overlay && overlay.addEventListener('click', close);

  return { add, open, close };
})();

/* ============================================================
   12. TOAST NOTIFICATION
   ============================================================ */
function showToast(productName) {
  const toast = $('#toast');
  if (!toast) return;
  const nameEl = $('.toast-name', toast);
  if (nameEl) nameEl.textContent = productName;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3200);
}

/* ============================================================
   13. SIZE MODAL
   ============================================================ */
const SizeModal = (function () {
  const modal   = $('#size-modal');
  const overlay = $('#overlay-bg');

  let currentProduct = null;
  let selectedSize   = null;

  function open(product) {
    currentProduct = product;
    selectedSize   = null;

    /* Populate modal */
    const img   = $('.modal-img',   modal);
    const name  = $('.modal-name',  modal);
    const price = $('.modal-price', modal);
    if (img)   img.src        = product.img;
    if (name)  name.textContent  = product.name;
    if (price) price.textContent = '₹' + product.price.toLocaleString('en-IN');

    /* Sizes */
    const sizeGrid = $('.size-grid', modal);
    if (sizeGrid) {
      sizeGrid.innerHTML = product.sizes.map(s => `
        <button class="size-btn ${s.available ? '' : 'unavailable'}" data-size="${s.label}">
          ${s.label}
        </button>
      `).join('');

      $$('.size-btn', sizeGrid).forEach(btn => {
        btn.addEventListener('click', () => {
          $$('.size-btn', sizeGrid).forEach(b => b.classList.remove('selected'));
          btn.classList.add('selected');
          selectedSize = btn.dataset.size;
          updateAddBtn();
        });
      });
    }

    updateAddBtn();
    modal.classList.add('open');
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function close() {
    modal.classList.remove('open');
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  function updateAddBtn() {
    const btn = $('#btn-add-to-cart');
    if (!btn) return;
    btn.disabled = !selectedSize;
    btn.textContent = selectedSize ? `Add to Cart — ${selectedSize}` : 'Select a Size';
  }

  $('#btn-add-to-cart') && $('#btn-add-to-cart').addEventListener('click', () => {
    if (!currentProduct || !selectedSize) return;
    Cart.add({ ...currentProduct, size: selectedSize });
    close();
    Cart.open();
  });

  $$('[data-modal-close]').forEach(el => el.addEventListener('click', close));

  return { open, close };
})();

/* ============================================================
   14. PRODUCT DATA & QUICK-ADD
   ============================================================ */
const PRODUCTS = [
  {
    id: 1,
    name: 'Teal Garden Bloom',
    price: 2999,
    oldPrice: 3799,
    material: 'Cotton Cambric',
    badge: 'Bestseller',
    img: 'images/kurti1.png',
    sizes: [
      { label: 'XS', available: true },
      { label: 'S',  available: true },
      { label: 'M',  available: true },
      { label: 'L',  available: true },
      { label: 'XL', available: false },
    ]
  },
  {
    id: 2,
    name: 'Mint Shimmer Silk',
    price: 3499,
    oldPrice: null,
    material: 'Tissue Silk',
    badge: 'New',
    img: 'images/kurti2.png',
    sizes: [
      { label: 'XS', available: true },
      { label: 'S',  available: true },
      { label: 'M',  available: true },
      { label: 'L',  available: true },
      { label: 'XL', available: true },
    ]
  },
  {
    id: 3,
    name: 'Rust Bandhani Wrap',
    price: 3199,
    oldPrice: 3999,
    material: 'Georgette',
    badge: 'Limited',
    img: 'images/kurti3.png',
    sizes: [
      { label: 'XS', available: false },
      { label: 'S',  available: true },
      { label: 'M',  available: true },
      { label: 'L',  available: true },
      { label: 'XL', available: true },
    ]
  },
  {
    id: 4,
    name: 'Dusty Rose Linen',
    price: 2799,
    oldPrice: null,
    material: 'Pure Linen',
    badge: null,
    img: 'images/kurti4.png',
    sizes: [
      { label: 'XS', available: true },
      { label: 'S',  available: true },
      { label: 'M',  available: true },
      { label: 'L',  available: false },
      { label: 'XL', available: false },
    ]
  },
  {
    id: 5,
    name: 'Marigold Anarkali',
    price: 4299,
    oldPrice: 4999,
    material: 'Rayon Chanderi',
    badge: 'Editor\'s Pick',
    img: 'images/kurti5.png',
    sizes: [
      { label: 'XS', available: true },
      { label: 'S',  available: true },
      { label: 'M',  available: true },
      { label: 'L',  available: true },
      { label: 'XL', available: true },
    ]
  }
];

/* Wire up quick-add & wishlist buttons */
(function wireProductCards() {
  $$('.btn-quick-add').forEach(btn => {
    const index = +btn.dataset.product;
    const p     = PRODUCTS[index];
    if (!p) return;
    btn.addEventListener('click', e => {
      e.stopPropagation();
      SizeModal.open(p);
    });
  });

  $$('.btn-wishlist').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      btn.classList.toggle('wishlisted');
      btn.classList.add('heart-pop');
      btn.textContent = btn.classList.contains('wishlisted') ? '♥' : '♡';
      setTimeout(() => btn.classList.remove('heart-pop'), 450);
    });
  });
})();

/* ============================================================
   15. NEWSLETTER FORM
   ============================================================ */
(function initNewsletter() {
  const form    = $('#newsletter-form');
  const success = $('#newsletter-success');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    form.style.opacity = '0';
    form.style.transform = 'translateY(-8px)';
    setTimeout(() => {
      form.style.display = 'none';
      if (success) {
        success.style.display = 'block';
        success.style.animation = 'none';
        success.offsetHeight; // reflow
        success.style.animation = '';
      }
    }, 400);
  });
})();

/* ============================================================
   16. SMOOTH HOVER TEXT EFFECTS
   ============================================================ */
(function initHoverEffects() {
  /* Animated underline for nav items — already handled in CSS */

  /* Btn hover ripple */
  $$('.btn-primary, .btn-secondary, .btn-checkout, .btn-add-to-cart').forEach(btn => {
    btn.addEventListener('click', function (e) {
      const rect = this.getBoundingClientRect();
      const x    = e.clientX - rect.left;
      const y    = e.clientY - rect.top;
      const rip  = document.createElement('span');
      rip.style.cssText = `
        position:absolute; border-radius:50%; background:rgba(255,255,255,0.25);
        width:0; height:0;
        left:${x}px; top:${y}px;
        transform:translate(-50%,-50%);
        animation:ripple 0.6s linear forwards;
        pointer-events:none;
      `;
      this.style.position = 'relative';
      this.style.overflow = 'hidden';
      this.appendChild(rip);
      setTimeout(() => rip.remove(), 700);
    });
  });

  /* Inject ripple keyframes */
  const style = document.createElement('style');
  style.textContent = `
    @keyframes ripple {
      to { width: 300px; height: 300px; opacity: 0; }
    }
  `;
  document.head.appendChild(style);
})();

/* ============================================================
   17. SCROLL MAGNETIC NAV INDICATOR
   ============================================================ */
(function initNavActive() {
  const sections = $$('section[id], div[id]');
  const navLinks = $$('.nav-links a');
  if (!navLinks.length) return;

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        navLinks.forEach(a => a.classList.remove('active'));
        const link = navLinks.find(a => a.getAttribute('href') === '#' + e.target.id);
        link && link.classList.add('active');
      }
    });
  }, { threshold: 0.4 });
  sections.forEach(s => io.observe(s));
})();

/* ============================================================
   18. STORE CART BADGE SYNC
   Updates badge from shared store if available
   ============================================================ */
(function syncCartBadge() {
  function update() {
    const badge = $('#cart-badge');
    if (!badge) return;
    if (window.ShanayaStore) {
      badge.textContent = window.ShanayaStore.getCartCount();
    }
  }
  update();
  window.addEventListener('cart:updated', update);
  let tries = 0;
  const iv = setInterval(() => {
    update();
    if (++tries > 10) clearInterval(iv);
  }, 200);
})();

/* ============================================================
   19. MOBILE HAMBURGER MENU
   ============================================================ */
(function initMobileNav() {
  const hamburger = document.getElementById('nav-hamburger');
  const drawer    = document.getElementById('nav-mobile-drawer');
  if (!hamburger || !drawer) return;

  function openMenu() {
    hamburger.classList.add('open');
    drawer.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden'; // prevent scroll behind
  }

  function closeMenu() {
    hamburger.classList.remove('open');
    drawer.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', (e) => {
    e.stopPropagation();
    drawer.classList.contains('open') ? closeMenu() : openMenu();
  });

  /* Close on link tap */
  drawer.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  /* Close on outside click */
  document.addEventListener('click', (e) => {
    if (drawer.classList.contains('open') && !drawer.contains(e.target) && e.target !== hamburger) {
      closeMenu();
    }
  });

  /* Close on escape key */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('open')) closeMenu();
  });
})();

console.log('%c✦ SHANAYA FASHION ✦', 'font-family:serif;font-size:20px;color:#2a7c6f;font-style:italic;');
console.log('%cCrafted with love. Every thread tells a story.', 'font-size:11px;color:#8a8a8a;letter-spacing:2px');
