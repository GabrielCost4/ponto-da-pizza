import { getAllItems } from './data.js';
import { renderMenu } from './menu.js';

let debounceTimer = null;

export function initSearch() {
  const input = document.getElementById('search-input');
  if (!input) return;

  input.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      const query = input.value.trim().toLowerCase();
      performSearch(query);
    }, 250);
  });

  const clearBtn = document.getElementById('search-clear');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      input.value = '';
      performSearch('');
      input.focus();
    });
  }
}

function performSearch(query) {
  const clearBtn = document.getElementById('search-clear');
  if (clearBtn) {
    clearBtn.style.display = query ? 'flex' : 'none';
  }

  const tabs = document.querySelectorAll('.category-tab');

  if (!query) {
    const activeTab = document.querySelector('.category-tab.active');
    const category = activeTab ? activeTab.dataset.category : 'promocionais';
    renderMenu(category);
    tabs.forEach(t => t.style.pointerEvents = '');
    return;
  }

  tabs.forEach(t => t.style.pointerEvents = 'none');

  const all = getAllItems();
  const results = all.filter(item =>
    item.name.toLowerCase().includes(query) ||
    item.description.toLowerCase().includes(query)
  );

  renderMenu(null, results);
}
