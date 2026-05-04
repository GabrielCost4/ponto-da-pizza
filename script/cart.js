import { updateCartUI } from './ui.js';

const CART_KEY = 'pontodapizza_cart';

let cart = loadCart();

function loadCart() {
  try {
    const stored = localStorage.getItem(CART_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

export function getCart() {
  return cart;
}

export function addToCart(item) {
  const existing = cart.find(c =>
    c.id === item.id &&
    c.size === item.size &&
    c.borda === item.borda &&
    JSON.stringify(c.flavors) === JSON.stringify(item.flavors)
  );

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ ...item, quantity: 1, cartId: Date.now() + Math.random() });
  }

  saveCart();
  updateCartUI();
  showCartFeedback();
}

export function removeFromCart(cartId) {
  cart = cart.filter(c => c.cartId !== cartId);
  saveCart();
  updateCartUI();
}

export function updateQuantity(cartId, delta) {
  const item = cart.find(c => c.cartId === cartId);
  if (!item) return;

  item.quantity += delta;
  if (item.quantity <= 0) {
    removeFromCart(cartId);
    return;
  }

  saveCart();
  updateCartUI();
}

export function clearCart() {
  cart = [];
  saveCart();
  updateCartUI();
}

export function getCartTotal() {
  return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

export function getCartCount() {
  return cart.reduce((count, item) => count + item.quantity, 0);
}

function showCartFeedback() {
  const badge = document.querySelector('.cart-badge');
  if (badge) {
    badge.classList.add('pulse');
    setTimeout(() => badge.classList.remove('pulse'), 400);
  }
}
