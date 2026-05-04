import { getCart, getCartTotal, getCartCount, removeFromCart, updateQuantity } from './cart.js';

export function updateCartUI() {
  updateCartBadge();
  renderCartItems();
}

export function updateCartBadge() {
  const badge = document.querySelector('.cart-badge');
  const count = getCartCount();
  if (badge) {
    badge.textContent = count;
    badge.style.display = count > 0 ? 'flex' : 'none';
  }
}

export function renderCartItems() {
  const container = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total');
  const emptyMsg = document.getElementById('cart-empty');
  const checkoutBtn = document.getElementById('btn-checkout');
  const cart = getCart();

  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML = '';
    if (emptyMsg) emptyMsg.style.display = 'flex';
    if (checkoutBtn) checkoutBtn.disabled = true;
    if (totalEl) totalEl.textContent = 'R$ 0,00';
    return;
  }

  if (emptyMsg) emptyMsg.style.display = 'none';
  if (checkoutBtn) checkoutBtn.disabled = false;

  container.innerHTML = cart.map(item => {
    const sizeLabel = item.size === 'media' ? 'Média' : item.size === 'grande' ? 'Grande' : '';
    const bordaLabel = item.borda && item.borda !== 'nenhuma' ? `Borda: ${item.bordaName}` : '';
    const flavorsLabel = item.flavors ? item.flavors.join(' / ') : item.name;
    const removedLabel = item.removedIngredients && item.removedIngredients.length > 0 ? `Sem: ${item.removedIngredients.join(', ')}` : '';

    return `
      <div class="cart-item" data-id="${item.cartId}">
        <div class="cart-item-info">
          <span class="cart-item-name">${flavorsLabel}</span>
          ${sizeLabel ? `<span class="cart-item-detail">${sizeLabel}</span>` : ''}
          ${bordaLabel ? `<span class="cart-item-detail">${bordaLabel}</span>` : ''}
          ${removedLabel ? `<span class="cart-item-detail">${removedLabel}</span>` : ''}
          <span class="cart-item-price">R$ ${(item.price * item.quantity).toFixed(2).replace('.', ',')}</span>
        </div>
        <div class="cart-item-controls">
          <button class="qty-btn" data-action="dec" data-id="${item.cartId}" aria-label="Diminuir">
            <i class="bi bi-dash"></i>
          </button>
          <span class="qty-value">${item.quantity}</span>
          <button class="qty-btn" data-action="inc" data-id="${item.cartId}" aria-label="Aumentar">
            <i class="bi bi-plus"></i>
          </button>
          <button class="remove-btn" data-id="${item.cartId}" aria-label="Remover">
            <i class="bi bi-trash3"></i>
          </button>
        </div>
      </div>
    `;
  }).join('');

  container.querySelectorAll('.qty-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseFloat(btn.dataset.id);
      const delta = btn.dataset.action === 'inc' ? 1 : -1;
      updateQuantity(id, delta);
    });
  });

  container.querySelectorAll('.remove-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseFloat(btn.dataset.id);
      removeFromCart(id);
    });
  });

  if (totalEl) {
    totalEl.textContent = `R$ ${getCartTotal().toFixed(2).replace('.', ',')}`;
  }
}

export function openCart() {
  const sidebar = document.getElementById('cart-sidebar');
  const overlay = document.getElementById('cart-overlay');
  if (sidebar) sidebar.classList.add('open');
  if (overlay) overlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

export function closeCart() {
  const sidebar = document.getElementById('cart-sidebar');
  const overlay = document.getElementById('cart-overlay');
  if (sidebar) sidebar.classList.remove('open');
  if (overlay) overlay.classList.remove('active');
  document.body.style.overflow = '';
}

export function openModal(item) {
  const modal = document.getElementById('item-modal');
  if (!modal) return;

  const img = modal.querySelector('.modal-img');
  const name = modal.querySelector('.modal-name');
  const desc = modal.querySelector('.modal-desc');

  if (img) { img.src = item.image; img.alt = item.name; }
  if (name) name.textContent = item.name;
  if (desc) desc.textContent = item.description;

  const pricesEl = modal.querySelector('.modal-prices');
  if (pricesEl) {
    if (item.prices.media !== undefined) {
      pricesEl.innerHTML = `
        <span class="price-tag">Média <strong>R$ ${item.prices.media.toFixed(2).replace('.', ',')}</strong></span>
        <span class="price-tag">Grande <strong>R$ ${item.prices.grande.toFixed(2).replace('.', ',')}</strong></span>
      `;
    } else {
      pricesEl.innerHTML = `
        <span class="price-tag"><strong>R$ ${item.prices.unico.toFixed(2).replace('.', ',')}</strong></span>
      `;
    }
  }

  modal.dataset.itemId = item.id;
  modal.dataset.category = item.category;
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';

  if (window.gsap) {
    gsap.from('.modal-content', { scale: 0.9, opacity: 0, duration: 0.3, ease: 'power2.out' });
  }
}

export function closeModal() {
  const modal = document.getElementById('item-modal');
  if (modal) {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }
}

export function showToast(message) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);

  requestAnimationFrame(() => toast.classList.add('show'));
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 2500);
}
