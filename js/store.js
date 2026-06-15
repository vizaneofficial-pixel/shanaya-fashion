/* ============================================================
   SHANAYA FASHION — Shared Store
   Product catalog + cart state persisted in localStorage
   ============================================================ */
'use strict';

const STORAGE_KEY   = 'shanayafashion_store';
const CART_KEY      = 'shanayafashion_cart';
const DEV_DATA_KEY  = 'shanayafashion_devdata';

/* ── Default product catalog ── */
const DEFAULT_PRODUCTS = [
  {
    id: 0,
    name: 'Teal Garden Bloom',
    badge: 'Bestseller',
    badgeColor: '#2a7c6f',
    price: 2999,
    priceOld: 3799,
    material: 'Cotton Cambric',
    description: 'A breathtaking floral symphony in fresh mint teal — this kurti blends block-print artistry with a relaxed, flowing silhouette. Perfect for daytime festivities or casual outings, the all-over garden print is rendered in natural dyes on premium cotton cambric.',
    details: ['Block-print floral motif', 'Natural dye cotton', 'Straight cut with side slits', 'Machine washable', 'Length: 48 inches'],
    images: ['images/kurti1.png', 'images/kurti2.png', 'images/kurti3.png'],
    sizes: ['XS','S','M','L','XL','XXL']
  },
  {
    id: 1,
    name: 'Mint Shimmer Silk',
    badge: 'New',
    badgeColor: '#2a7c6f',
    price: 3499,
    priceOld: null,
    material: 'Tissue Silk',
    description: 'Luminescent tissue silk meets delicate hand-embroidery in this ethereal mint kurta. Each thread catches light differently, creating an ever-shifting shimmer. Designed for evenings that deserve something extraordinary.',
    details: ['Tissue silk with zari work', 'Hand-embroidered borders', 'A-line silhouette', 'Dry clean only', 'Length: 50 inches'],
    images: ['images/kurti2.png', 'images/kurti1.png', 'images/kurti4.png'],
    sizes: ['XS','S','M','L','XL','XXL']
  },
  {
    id: 2,
    name: 'Rust Bandhani Wrap',
    badge: 'Limited',
    badgeColor: '#b5431a',
    price: 3199,
    priceOld: 3999,
    material: 'Georgette',
    description: 'Ancient tie-dye artistry from Rajasthan meets contemporary drape in this stunning rust bandhani wrap. Each piece is unique — the pattern formed by hand-tied threads creates an irreplicable texture that tells the story of Gujarati craft traditions.',
    details: ['Hand-tied bandhani technique', 'Premium georgette', 'Wrap silhouette with tie', 'Gentle hand wash', 'Length: 52 inches'],
    images: ['images/kurti3.png', 'images/kurti5.png', 'images/kurti1.png'],
    sizes: ['S','M','L','XL','XXL']
  },
  {
    id: 3,
    name: 'Dusty Rose Linen',
    badge: null,
    badgeColor: null,
    price: 2799,
    priceOld: null,
    material: 'Pure Linen',
    description: 'Understated luxury in blush. This pure linen kurta embodies minimalist elegance — subtle pintuck detailing at the yoke, clean lines, and a soft dusty rose tone that flatters every skin tone. For the woman who knows that quiet sophistication speaks loudest.',
    details: ['100% pure linen', 'Pintuck yoke detail', 'Straight silhouette', 'Machine washable', 'Length: 46 inches'],
    images: ['images/kurti4.png', 'images/kurti2.png', 'images/kurti5.png'],
    sizes: ['XS','S','M','L','XL','XXL']
  },
  {
    id: 4,
    name: 'Marigold Anarkali',
    badge: "Editor's Pick",
    badgeColor: '#d4890a',
    price: 4299,
    priceOld: 4999,
    material: 'Rayon Chanderi',
    description: "Inspired by Mughal garden frescoes, this floor-sweeping Anarkali celebrates India's love for the marigold — the flower of festivals and auspicious beginnings. Intricate chanderi weave with golden zari thread borders make this a statement piece for any celebration.",
    details: ['Rayon Chanderi blend', 'Gold zari border', 'Anarkali flared cut', 'Inner lining included', 'Length: 56 inches'],
    images: ['images/kurti5.png', 'images/kurti3.png', 'images/kurti2.png'],
    sizes: ['XS','S','M','L','XL','XXL']
  }
];

/* ── Get products (merged with any dev overrides) ── */
function getProducts() {
  const devData = JSON.parse(localStorage.getItem(DEV_DATA_KEY) || '{}');
  const overrides = devData.products || {};
  return DEFAULT_PRODUCTS.map(p => {
    const o = overrides[p.id] || {};
    return {
      ...p,
      name:        o.name        || p.name,
      price:       o.price       != null ? Number(o.price) : p.price,
      priceOld:    o.priceOld    != null ? (o.priceOld === '' ? null : Number(o.priceOld)) : p.priceOld,
      material:    o.material    || p.material,
      description: o.description || p.description,
      badge:       o.badge       != null ? o.badge : p.badge,
      images:      o.images      && o.images.length ? o.images : p.images
    };
  });
}

function getProductById(id) {
  return getProducts().find(p => p.id === Number(id));
}

/* ── Cart operations ── */
function getCart() {
  return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  window.dispatchEvent(new CustomEvent('cart:updated', { detail: { cart } }));
}

function addToCart(productId, size, qty = 1) {
  const products = getProducts();
  const product  = products.find(p => p.id === Number(productId));
  if (!product) return false;

  const cart = getCart();
  const existing = cart.find(i => i.productId === product.id && i.size === size);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({
      productId: product.id,
      name:      product.name,
      price:     product.price,
      image:     product.images[0],
      size,
      qty
    });
  }
  saveCart(cart);
  return true;
}

function removeFromCart(productId, size) {
  const cart = getCart().filter(i => !(i.productId === Number(productId) && i.size === size));
  saveCart(cart);
}

function updateQty(productId, size, qty) {
  const cart = getCart();
  const item = cart.find(i => i.productId === Number(productId) && i.size === size);
  if (item) {
    item.qty = Math.max(1, qty);
    saveCart(cart);
  }
}

function clearCart() {
  saveCart([]);
}

function getCartTotal() {
  return getCart().reduce((sum, i) => sum + (i.price * i.qty), 0);
}

function getCartCount() {
  return getCart().reduce((sum, i) => sum + i.qty, 0);
}

/* ── Dev settings ── */
function getDevSettings() {
  const devData = JSON.parse(localStorage.getItem(DEV_DATA_KEY) || '{}');
  return {
    phone:       devData.phone       || '7947146084',
    confirmMsg:  devData.confirmMsg  || 'Hello! I would like to confirm my order from Shanaya Fashion.',
    shippingNote: devData.shippingNote || 'Free delivery above ₹2,000 across India. COD available.',
    ...devData
  };
}

function saveDevSetting(key, value) {
  const devData = JSON.parse(localStorage.getItem(DEV_DATA_KEY) || '{}');
  devData[key] = value;
  localStorage.setItem(DEV_DATA_KEY, JSON.stringify(devData));
}

function saveProductOverride(productId, field, value) {
  const devData = JSON.parse(localStorage.getItem(DEV_DATA_KEY) || '{}');
  if (!devData.products) devData.products = {};
  if (!devData.products[productId]) devData.products[productId] = {};
  devData.products[productId][field] = value;
  localStorage.setItem(DEV_DATA_KEY, JSON.stringify(devData));
}

/* ── Exports (attach to window for cross-file access) ── */
window.ShanayaStore = {
  getProducts,
  getProductById,
  getCart,
  addToCart,
  removeFromCart,
  updateQty,
  clearCart,
  getCartTotal,
  getCartCount,
  getDevSettings,
  saveDevSetting,
  saveProductOverride,
  DEFAULT_PRODUCTS
};
