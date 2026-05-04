import { bordas } from './data.js';
import { initMenu } from './menu.js';
import { initSearch } from './search.js';
import { initAnimations } from './animations.js';
import { updateCartUI, openCart, closeCart } from './ui.js';
import { getCart, getCartTotal, clearCart } from './cart.js';

window.__PizzaApp__ = { bordas };

initMenu();
initSearch();
initAnimations();
updateCartUI();
setupCartSidebar();
setupMobileMenu();
setupSmoothScroll();
setupCheckout();
setupModals();

function setupCartSidebar() {
  const cartBtn = document.getElementById('cart-btn');
  const closeBtn = document.getElementById('close-cart');
  const overlay = document.getElementById('cart-overlay');

  if (cartBtn) cartBtn.addEventListener('click', openCart);
  if (closeBtn) closeBtn.addEventListener('click', closeCart);
  if (overlay) overlay.addEventListener('click', closeCart);
}

function setupMobileMenu() {
  const toggle = document.getElementById('menu-toggle');
  const nav = document.getElementById('nav-links');

  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', isOpen);
    toggle.querySelector('i').className = isOpen ? 'bi bi-x-lg' : 'bi bi-list';
  });

  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.querySelector('i').className = 'bi bi-list';
    });
  });
}

function setupSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = 80;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });
}

function setupModals() {
  const itemModal = document.getElementById('item-modal');
  if (itemModal) {
    const closeBtn = itemModal.querySelector('.modal-close');
    if (closeBtn) closeBtn.addEventListener('click', () => {
      itemModal.classList.remove('open');
      document.body.style.overflow = '';
    });
    itemModal.addEventListener('click', e => {
      if (e.target === itemModal) {
        itemModal.classList.remove('open');
        document.body.style.overflow = '';
      }
    });
  }

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal.open').forEach(m => {
        m.classList.remove('open');
      });
      document.body.style.overflow = '';
    }
  });
}

function setupCheckout() {
  const checkoutBtn = document.getElementById('btn-checkout');
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', openCheckout);
  }

  const checkoutModal = document.getElementById('checkout-modal');
  if (checkoutModal) {
    const closeBtn = checkoutModal.querySelector('.modal-close');
    if (closeBtn) closeBtn.addEventListener('click', () => {
      checkoutModal.classList.remove('open');
      document.body.style.overflow = '';
    });
    checkoutModal.addEventListener('click', e => {
      if (e.target === checkoutModal) {
        checkoutModal.classList.remove('open');
        document.body.style.overflow = '';
      }
    });
  }

  const paymentInputs = document.querySelectorAll('input[name="payment"]');
  paymentInputs.forEach(input => {
    input.addEventListener('change', () => {
      const trocoGroup = document.getElementById('troco-group');
      if (trocoGroup) {
        trocoGroup.style.display = input.value === 'dinheiro' ? 'block' : 'none';
      }
    });
  });

  const form = document.getElementById('checkout-form');
  if (form) {
    form.addEventListener('submit', handleCheckoutSubmit);
  }
}

function openCheckout() {
  const modal = document.getElementById('checkout-modal');
  if (!modal) return;

  const cart = getCart();
  if (cart.length === 0) return;

  const summary = modal.querySelector('#checkout-summary');
  if (summary) {
    summary.innerHTML = cart.map(item => {
      const sizeLabel = item.size === 'media' ? 'Média' : item.size === 'grande' ? 'Grande' : '';
      const bordaLabel = item.borda && item.borda !== 'nenhuma' ? ` | Borda: ${item.bordaName}` : '';
      const label = `${item.flavors ? item.flavors.join(' / ') : item.name}${sizeLabel ? ` (${sizeLabel})` : ''}${bordaLabel}`;
      return `<div class="summary-item"><span>${item.quantity}x ${label}</span><span>R$ ${(item.price * item.quantity).toFixed(2).replace('.', ',')}</span></div>`;
    }).join('') + `<div class="summary-total"><strong>Total</strong><strong>R$ ${getCartTotal().toFixed(2).replace('.', ',')}</strong></div>`;
  }

  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
  closeCart();
}

function handleCheckoutSubmit(e) {
  e.preventDefault();

  const form = e.target;
  const name = form.querySelector('#field-name')?.value.trim();
  const address = form.querySelector('#field-address')?.value.trim();
  const number = form.querySelector('#field-number')?.value.trim();
  const neighborhood = form.querySelector('#field-neighborhood')?.value.trim();
  const payment = form.querySelector('input[name="payment"]:checked')?.value;
  const troco = form.querySelector('#field-troco')?.value.trim();

  const cart = getCart();
  const total = getCartTotal();

  // Validações
  if (!name) {
    alert('Por favor, preencha o nome.');
    return;
  }
  if (!address) {
    alert('Por favor, preencha o endereço.');
    return;
  }
  if (!number) {
    alert('Por favor, preencha o número da casa.');
    return;
  }
  if (!/^\d+$/.test(number)) {
    alert('O número da casa deve conter apenas números.');
    return;
  }
  if (!neighborhood) {
    alert('Por favor, preencha o bairro.');
    return;
  }
  if (!payment) {
    alert('Por favor, selecione uma forma de pagamento.');
    return;
  }
  if ((payment === 'dinheiro' || payment === 'dinheiro-sem-troco') && troco) {
    const trocoValue = parseFloat(troco.replace('R$ ', '').replace(',', '.'));
    if (!/^\d+([,.]\d{1,2})?$/.test(troco.replace('R$ ', '').replace(',', '.'))) {
      alert('Por favor, insira um valor válido para o troco (ex: 50 ou 50,00).');
      return;
    }
    if (trocoValue < total) {
      alert('O valor do troco deve ser maior ou igual ao total da compra.');
      return;
    }
  }

  const paymentLabels = { pix: 'PIX', dinheiro: 'Dinheiro', 'dinheiro-sem-troco': 'Dinheiro (não precisa de troco)', cartao: 'Cartão' };

  let orderText = '*Pedido - Ponto da Pizza*\n\n';
  orderText += '*Itens:*\n';

  cart.forEach((item, i) => {
    const sizeLabel = item.size === 'media' ? 'Média' : item.size === 'grande' ? 'Grande' : '';
    const bordaLabel = item.borda && item.borda !== 'nenhuma' ? `\nBorda: ${item.bordaName}` : '';
    const flavors = item.flavors ? item.flavors.join(' / ') : item.name;
    orderText += `${i + 1}. ${item.quantity}x ${sizeLabel ? `Pizza ${sizeLabel} - ` : ''}${flavors}${bordaLabel}\n`;
  });

  orderText += `\n*Total: R$ ${total.toFixed(2).replace('.', ',')}*\n`;
  orderText += `\n*Dados do Cliente:*\n`;
  orderText += `Nome: ${name}\n`;
  orderText += `Endereço: ${address}, ${number}\n`;
  orderText += `Bairro: ${neighborhood}\n`;
  orderText += `Pagamento: ${paymentLabels[payment] || payment}\n`;

  if (payment === 'dinheiro' && troco) {
    orderText += `Troco para: R$ ${troco}\n`;
  }

  const encoded = encodeURIComponent(orderText);
  const whatsappNumber = '5514991402378';
  window.open(`https://wa.me/${whatsappNumber}?text=${encoded}`, '_blank');

  clearCart();
  document.getElementById('checkout-modal').classList.remove('open');
  document.body.style.overflow = '';
  form.reset();
}
