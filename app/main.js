// DealBeacon router: #/ is the deal overview, #/deal/<id> is one deal's page.
// Renders through views.js, keeps window.__shotReady false while rendering and
// true once the page is on screen, and re-renders on hashchange.

import { deals } from './data.js';
import { listView, detailView, notFoundView } from './views.js';

const app = document.getElementById('app');

const state = {
  q: '',
  category: 'All',
  store: 'All',
  minDiscount: 0,
  sort: 'discount',
};

function render() {
  window.__shotReady = false;
  const hash = window.location.hash || '#/';
  const match = hash.match(/^#\/deal\/([A-Za-z0-9-]+)\/?$/);
  if (match) {
    const deal = deals.find((d) => d.id === match[1]);
    app.innerHTML = deal ? detailView(deal) : notFoundView(match[1]);
  } else {
    app.innerHTML = listView(deals, state);
    bindToolbar();
  }
  window.__shotReady = true;
}

function bindToolbar() {
  const search = document.getElementById('search');
  const category = document.getElementById('category');
  const store = document.getElementById('store');
  const minDiscount = document.getElementById('minDiscount');
  const sort = document.getElementById('sort');
  if (!search || !category || !store || !minDiscount || !sort) return;

  search.addEventListener('input', () => {
    state.q = search.value;
    refreshResults();
  });
  category.addEventListener('change', () => {
    state.category = category.value;
    refreshResults();
  });
  store.addEventListener('change', () => {
    state.store = store.value;
    refreshResults();
  });
  minDiscount.addEventListener('change', () => {
    state.minDiscount = Number(minDiscount.value);
    refreshResults();
  });
  sort.addEventListener('change', () => {
    state.sort = sort.value;
    refreshResults();
  });
}

// Re-renders only the count line and the deal grid, so the search box keeps
// focus (and the caret) while typing.
function refreshResults() {
  const html = listView(deals, state);
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html');
  const freshCount = doc.querySelector('.count-line');
  const freshBody = doc.querySelector('.deal-grid, .empty-state');
  const liveCount = app.querySelector('.count-line');
  const liveBody = app.querySelector('.deal-grid, .empty-state');
  if (freshCount && liveCount) liveCount.replaceWith(freshCount);
  if (freshBody && liveBody) liveBody.replaceWith(freshBody);
}

window.addEventListener('hashchange', render);
render();
