import { menuData } from './data.js';
import { addToCart } from './cart.js';
import { openModal, showToast } from './ui.js';

let activeCategory = 'promocionais';

export function initMenu() {
  renderMenu(activeCategory);
  setupCategoryTabs();
}

export function setupCategoryTabs() {
  const tabs = document.querySelectorAll('.category-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      activeCategory = tab.dataset.category;
      renderMenu(activeCategory);
    });
  });
}

export function renderMenu(category, items = null) {
  const grid = document.getElementById('menu-grid');
  if (!grid) return;

  const data = items || menuData[category] || [];

  if (data.length === 0) {
    grid.innerHTML = '<div class="no-results"><i class="bi bi-search"></i><p>Nenhum item encontrado.</p></div>';
    return;
  }

  grid.innerHTML = data.map(item => createCardHTML(item)).join('');

  grid.querySelectorAll('.btn-details').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const item = findItemById(id);
      if (item) openModal(item);
    });
  });

  grid.querySelectorAll('.btn-add').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const item = findItemById(id);
      if (!item) return;

      if (item.category === 'bebidas') {
        addToCart({
          id: item.id,
          name: item.name,
          price: item.prices.unico,
          size: null,
          borda: null,
          bordaName: null,
          flavors: [item.name],
          image: item.image,
          category: item.category,
        });
        showToast(`${item.name} adicionado ao carrinho.`);
        return;
      }

      openCustomizeModal(item);
    });
  });

  animateCards();
}

function createCardHTML(item) {
  const isPizza = item.category !== 'bebidas';
  const priceDisplay = item.prices.unico !== undefined
    ? `R$ ${item.prices.unico.toFixed(2).replace('.', ',')}`
    : `A partir de R$ ${item.prices.media.toFixed(2).replace('.', ',')}`;

  const badge = item.category === 'promocionais'
    ? '<span class="card-badge">Promocional</span>'
    : '';

  return `
    <article class="menu-card" data-id="${item.id}">
      <div class="card-img-wrap">
        ${badge}
        <img src="${item.image}" alt="${item.name}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&q=80'">
      </div>
      <div class="card-body">
        <h3 class="card-title">${item.name}</h3>
        <p class="card-desc">${item.description}</p>
        <div class="card-footer">
          <span class="card-price">${priceDisplay}</span>
          <div class="card-actions">
            <button class="btn-details btn-outline" data-id="${item.id}">Ver mais</button>
            <button class="btn-add btn-primary" data-id="${item.id}">
              <i class="bi bi-plus-lg"></i>
            </button>
          </div>
        </div>
      </div>
    </article>
  `;
}

function animateCards() {
  if (!window.gsap) return;
  gsap.from('.menu-card', {
    opacity: 0,
    y: 30,
    duration: 0.4,
    stagger: 0.06,
    ease: 'power2.out',
    clearProps: 'all',
  });
}

function findItemById(id) {
  const all = [
    ...menuData.promocionais,
    ...menuData.salgadas,
    ...menuData.doces,
    ...menuData.bebidas,
  ];
  return all.find(i => i.id === id) || null;
}

export function openCustomizeModal(item) {
  const modal = document.getElementById('customize-modal');
  if (!modal) return;

  modal.innerHTML = buildCustomizeHTML(item);
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';

  setupCustomizeLogic(modal, item);

  if (window.gsap) {
    gsap.from(modal.querySelector('.modal-content'), {
      scale: 0.9,
      opacity: 0,
      duration: 0.3,
      ease: 'power2.out',
    });
  }
}

function buildCustomizeHTML(item) {
  const { bordas } = window.__PizzaApp__ || {};
  const bordaOptions = bordas ? bordas.map(b => `
    <label class="borda-option">
      <input type="radio" name="borda" value="${b.id}" ${b.id === 'nenhuma' ? 'checked' : ''}>
      <span>${b.name}${b.price > 0 ? ` <em>+R$ ${b.price.toFixed(2).replace('.', ',')}</em>` : ''}</span>
    </label>
  `).join('') : '';

  const sizeOpts = item.prices.media !== undefined ? `
    <div class="size-selector">
      <label class="size-opt">
        <input type="radio" name="size" value="media" checked>
        <span>Média <em>R$ ${item.prices.media.toFixed(2).replace('.', ',')}</em></span>
      </label>
      <label class="size-opt">
        <input type="radio" name="size" value="grande">
        <span>Grande <em>R$ ${item.prices.grande.toFixed(2).replace('.', ',')}</em></span>
      </label>
    </div>
  ` : `<input type="hidden" name="size" value="unico">`;

  const isPizzaSalgadaOuDoce = item.category === 'salgadas' || item.category === 'doces' || item.category === 'promocionais';
  const flavorSection = isPizzaSalgadaOuDoce ? buildFlavorSection(item) : '';

  return `
    <div class="modal-content customize-content">
      <button class="modal-close" id="close-customize"><i class="bi bi-x-lg"></i></button>
      <div class="customize-header">
        <img src="${item.image}" alt="${item.name}" class="customize-img" onerror="this.src='https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&q=80'">
        <div>
          <h2>${item.name}</h2>
          <p>${item.description}</p>
        </div>
      </div>

      <div class="customize-body">
        <div class="customize-section">
          <h4>Tamanho</h4>
          ${sizeOpts}
        </div>

        ${flavorSection}

        ${bordaOptions ? `
        <div class="customize-section">
          <h4>Borda Recheada</h4>
          <div class="borda-list">${bordaOptions}</div>
        </div>` : ''}
      </div>

      <div class="customize-footer">
        <span class="customize-total" id="customize-total">R$ ${(item.prices.media || item.prices.unico || 0).toFixed(2).replace('.', ',')}</span>
        <button class="btn-primary btn-confirm" id="btn-confirm-add">Adicionar ao Carrinho</button>
      </div>
    </div>
  `;
}

function buildFlavorSection(item) {
  const allPizzas = [
    ...menuData.promocionais,
    ...menuData.salgadas,
    ...menuData.doces,
  ];

  const pizzaList = allPizzas.map(p => `<option value="${p.id}">${p.name}</option>`).join('');

  return `
    <div class="customize-section">
      <h4>Sabores</h4>
      <div class="flavor-count-selector">
        <label class="flavor-count-opt">
          <input type="radio" name="flavorCount" value="1" checked> 1 Sabor
        </label>
        <label class="flavor-count-opt">
          <input type="radio" name="flavorCount" value="2"> Meia a Meia
        </label>
        <label class="flavor-count-opt">
          <input type="radio" name="flavorCount" value="3"> 3 Sabores
        </label>
      </div>
      <div id="flavor-selects" class="flavor-selects"></div>
    </div>
  `;
}

function setupCustomizeLogic(modal, item) {
  const closeBtn = modal.querySelector('#close-customize');
  if (closeBtn) closeBtn.addEventListener('click', () => closeCustomizeModal());

  modal.addEventListener('click', e => {
    if (e.target === modal) closeCustomizeModal();
  });

  const allPizzas = [
    ...menuData.promocionais,
    ...menuData.salgadas,
    ...menuData.doces,
  ];

  const flavorCountInputs = modal.querySelectorAll('input[name="flavorCount"]');
  const flavorSelects = modal.querySelector('#flavor-selects');

  const updateFlavorOptions = () => {
    const selects = flavorSelects.querySelectorAll('.flavor-select');
    const selectedValues = Array.from(selects).map(sel => sel.value);

    selects.forEach((sel, index) => {
      if (sel.disabled) return; // Não atualizar o primeiro se estiver disabled
      const options = sel.querySelectorAll('option');
      options.forEach(option => {
        const isSelectedInOther = selectedValues.some((val, i) => i !== index && val === option.value);
        option.disabled = isSelectedInOther;
      });
    });
  };

  flavorCountInputs.forEach(input => {
    input.addEventListener('change', () => {
      const count = parseInt(input.value);
      if (!flavorSelects) return;

      let html = '';
      if (count > 1) {
        for (let i = 1; i <= count; i++) {
          const isFirst = i === 1;
          const disabled = count > 1 && isFirst ? 'disabled' : '';
          html += `
            <div class="flavor-select-wrap">
              <label>Sabor ${i}</label>
              <select name="flavor${i}" class="flavor-select" ${disabled}>
                ${allPizzas.map(p => `<option value="${p.id}" ${p.id === item.id && isFirst ? 'selected' : ''}>${p.name}</option>`).join('')}
              </select>
            </div>
          `;
        }
      }
      flavorSelects.innerHTML = html;
      updateFlavorOptions();
      flavorSelects.querySelectorAll('.flavor-select').forEach(sel => {
        sel.addEventListener('change', updateFlavorOptions);
      });
      updateTotal();
    });
  });

  const updateTotal = () => {
    const sizeInput = modal.querySelector('input[name="size"]:checked') || modal.querySelector('input[name="size"]');
    const bordaInput = modal.querySelector('input[name="borda"]:checked');
    const flavorCountInput = modal.querySelector('input[name="flavorCount"]:checked');
    const size = sizeInput ? sizeInput.value : 'media';
    const count = flavorCountInput ? parseInt(flavorCountInput.value) : 1;

    let basePrice = 0;
    if (count > 1) {
      const selectedPizzas = [];
      const selects = modal.querySelectorAll('.flavor-select');
      selects.forEach(sel => {
        const pizza = allPizzas.find(p => p.id === sel.value);
        if (pizza) selectedPizzas.push(pizza);
      });
      const prices = selectedPizzas.map(p => {
        if (size === 'grande' && p.prices.grande !== undefined) {
          return p.prices.grande;
        } else if (p.prices.media !== undefined) {
          return p.prices.media;
        } else if (p.prices.unico !== undefined) {
          return p.prices.unico;
        }
        return 0;
      });
      basePrice = Math.max(...prices);
    } else {
      if (item.prices.unico !== undefined) {
        basePrice = item.prices.unico;
      } else if (size === 'grande') {
        basePrice = item.prices.grande;
      } else {
        basePrice = item.prices.media;
      }
    }

    const bordaPrice = bordaInput ? (window.__PizzaApp__.bordas.find(b => b.id === bordaInput.value)?.price || 0) : 0;
    const total = basePrice + bordaPrice;

    const totalEl = modal.querySelector('#customize-total');
    if (totalEl) totalEl.textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;
  };

  modal.querySelectorAll('input[name="size"], input[name="borda"]').forEach(el => {
    el.addEventListener('change', updateTotal);
  });

  const confirmBtn = modal.querySelector('#btn-confirm-add');
  if (confirmBtn) {
    confirmBtn.addEventListener('click', () => {
      const sizeInput = modal.querySelector('input[name="size"]:checked') || modal.querySelector('input[name="size"]');
      const bordaInput = modal.querySelector('input[name="borda"]:checked');
      const flavorCountInput = modal.querySelector('input[name="flavorCount"]:checked');
      const flavorSelects = modal.querySelectorAll('.flavor-select');

      const size = sizeInput ? sizeInput.value : 'media';
      const bordaId = bordaInput ? bordaInput.value : 'nenhuma';
      const bordaData = window.__PizzaApp__.bordas.find(b => b.id === bordaId);
      const bordaPrice = bordaData ? bordaData.price : 0;
      const bordaName = bordaData ? bordaData.name : '';
      const count = flavorCountInput ? parseInt(flavorCountInput.value) : 1;

      const flavors = [];
      const flavorIds = [];
      flavorSelects.forEach(sel => {
        const pizza = allPizzas.find(p => p.id === sel.value);
        if (pizza) {
          flavors.push(pizza.name);
          flavorIds.push(pizza.id);
        }
      });

      let basePrice = 0;
      if (count > 1) {
        const selectedPizzas = [];
        flavorSelects.forEach(sel => {
          const pizza = allPizzas.find(p => p.id === sel.value);
          if (pizza) selectedPizzas.push(pizza);
        });
        const prices = selectedPizzas.map(p => {
          if (size === 'grande' && p.prices.grande !== undefined) {
            return p.prices.grande;
          } else if (p.prices.media !== undefined) {
            return p.prices.media;
          } else if (p.prices.unico !== undefined) {
            return p.prices.unico;
          }
          return 0;
        });
        basePrice = Math.max(...prices);
      } else {
        if (item.prices.unico !== undefined) {
          basePrice = item.prices.unico;
        } else if (size === 'grande') {
          basePrice = item.prices.grande;
        } else {
          basePrice = item.prices.media;
        }
      }

      const totalPrice = basePrice + bordaPrice;

      addToCart({
        id: item.id + '_' + size + '_' + bordaId + '_' + flavorIds.join('_'),
        name: item.name,
        price: totalPrice,
        size,
        borda: bordaId,
        bordaName,
        flavors: flavors.length > 0 ? flavors : [item.name],
        image: item.image,
        category: item.category,
      });

      const allPizzas2 = [
        ...menuData.promocionais,
        ...menuData.salgadas,
        ...menuData.doces,
      ];

      showToast('Item adicionado ao carrinho.');
      closeCustomizeModal();
    });
  }

  updateTotal();
  updateFlavorOptions();
}

function closeCustomizeModal() {
  const modal = document.getElementById('customize-modal');
  if (modal) {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }
}
