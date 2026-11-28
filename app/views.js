// DealBeacon views: pure HTML builders for the deal overview and deal detail pages.
// Every value that comes from the data is escaped before it reaches the page.
// Discount % = round((1 - price / was) * 100). Savings = was - price.

export function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function money(n) {
  return '$' + (Number.isInteger(n) ? String(n) : n.toFixed(2));
}

export function discountPct(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function savings(deal) {
  return deal.was - deal.price;
}

export const VERDICT_LABEL = {
  strong: 'Strong deal',
  good: 'Good deal',
  routine: 'Routine sale',
};

export function verdictLabel(verdict) {
  return VERDICT_LABEL[verdict] ?? 'Sale';
}

export function checkedLabel(checked) {
  // "2026-11-28T16:38:00Z" -> "Nov 28, 2026, 16:38 UTC"
  const d = new Date(checked);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const pad = (n) => String(n).padStart(2, '0');
  return `${months[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}, ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} UTC`;
}

export function uniqueSorted(values) {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b));
}

export function filterDeals(deals, state) {
  const q = (state.q ?? '').trim().toLowerCase();
  const min = Number(state.minDiscount ?? 0);
  return deals.filter((d) => {
    if (state.category && state.category !== 'All' && d.category !== state.category) return false;
    if (state.store && state.store !== 'All' && d.store !== state.store) return false;
    if (min > 0 && discountPct(d) < min) return false;
    if (q) {
      const hay = `${d.title} ${d.store} ${d.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

const VERDICT_RANK = { strong: 0, good: 1, routine: 2 };

export function sortDeals(deals, sort) {
  const list = [...deals];
  switch (sort) {
    case 'price-asc':
      return list.sort((a, b) => a.price - b.price || a.title.localeCompare(b.title));
    case 'verdict':
      return list.sort((a, b) => VERDICT_RANK[a.verdict] - VERDICT_RANK[b.verdict] || discountPct(b) - discountPct(a));
    case 'az':
      return list.sort((a, b) => a.title.localeCompare(b.title));
    case 'discount':
    default:
      return list.sort((a, b) => discountPct(b) - discountPct(a) || savings(b) - savings(a));
  }
}

export function statsStrip(deals) {
  const stores = new Set(deals.map((d) => d.store)).size;
  const best = Math.max(...deals.map(discountPct));
  const strong = deals.filter((d) => d.verdict === 'strong').length;
  return `<section class="stats" aria-label="Deal summary">
    <div class="stat"><span class="stat-num">${deals.length}</span><span class="stat-label">verified deals</span></div>
    <div class="stat"><span class="stat-num">${stores}</span><span class="stat-label">stores</span></div>
    <div class="stat"><span class="stat-num">${best}%</span><span class="stat-label">best discount</span></div>
    <div class="stat"><span class="stat-num">${strong}</span><span class="stat-label">strong deals</span></div>
  </section>`;
}

function option(value, current, label) {
  const text = label ?? value;
  return `<option value="${esc(value)}"${value === current ? ' selected' : ''}>${esc(text)}</option>`;
}

export function toolbar(deals, state) {
  const categories = uniqueSorted(deals.map((d) => d.category));
  const stores = uniqueSorted(deals.map((d) => d.store));
  return `<section class="toolbar" aria-label="Search and filter deals">
    <div class="toolbar-row">
      <label class="field search-field">Search deals
        <input id="search" type="search" value="${esc(state.q ?? '')}" placeholder="Search by product, store, or category&hellip;" autocomplete="off">
      </label>
      <label class="field">Category
        <select id="category">${option('All', state.category ?? 'All')}${categories.map((c) => option(c, state.category ?? 'All')).join('')}</select>
      </label>
      <label class="field">Store
        <select id="store">${option('All', state.store ?? 'All')}${stores.map((s) => option(s, state.store ?? 'All')).join('')}</select>
      </label>
      <label class="field">Minimum discount
        <select id="minDiscount">
          ${option('0', String(state.minDiscount ?? 0), 'All discounts')}
          ${option('25', String(state.minDiscount ?? 0), '25%+ off')}
          ${option('40', String(state.minDiscount ?? 0), '40%+ off')}
          ${option('50', String(state.minDiscount ?? 0), '50%+ off')}
        </select>
      </label>
      <label class="field">Sort by
        <select id="sort">
          ${option('discount', state.sort ?? 'discount', 'Biggest discount')}
          ${option('price-asc', state.sort ?? 'discount', 'Lowest price')}
          ${option('verdict', state.sort ?? 'discount', 'Best verdict')}
          ${option('az', state.sort ?? 'discount', 'A&ndash;Z')}
        </select>
      </label>
    </div>
  </section>`;
}

export function dealCard(deal) {
  const pct = discountPct(deal);
  return `<article class="deal-card verdict-${esc(deal.verdict)}">
    <div class="card-top">
      <span class="badge discount-badge">&minus;${pct}%</span>
      <span class="badge verdict-badge">${esc(verdictLabel(deal.verdict))}</span>
    </div>
    <h2 class="deal-title"><a href="#/deal/${esc(deal.id)}">${esc(deal.title)}</a></h2>
    <p class="deal-meta">${esc(deal.store)} &middot; ${esc(deal.category)}</p>
    <p class="deal-price"><span class="price-now">${money(deal.price)}</span> <s class="price-was">${money(deal.was)}</s> <span class="price-save">save ${money(savings(deal))}</span></p>
    <p class="verdict-note">${esc(deal.verdict_note)}</p>
    <p class="deal-checked">Checked ${esc(checkedLabel(deal.checked))} &middot; ${esc(deal.source)}</p>
    <p class="deal-actions"><a class="store-link" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)} &nearr;</a></p>
  </article>`;
}

export function listView(deals, state) {
  const filtered = sortDeals(filterDeals(deals, state), state.sort ?? 'discount');
  const countLine = filtered.length === deals.length
    ? `<p class="count-line">Showing all ${deals.length} deals, sorted by ${esc(sortLabel(state.sort ?? 'discount'))}.</p>`
    : `<p class="count-line">Showing ${filtered.length} of ${deals.length} deals.</p>`;
  const body = filtered.length === 0
    ? `<p class="empty-state">No deal matches. Try clearing the search or lowering the minimum discount.</p>`
    : `<div class="deal-grid">${filtered.map(dealCard).join('')}</div>`;
  return `${statsStrip(deals)}
${toolbar(deals, state)}
${countLine}
${body}`;
}

function sortLabel(sort) {
  return { discount: 'biggest discount', 'price-asc': 'lowest price', verdict: 'best verdict', az: 'A–Z' }[sort] ?? 'biggest discount';
}

export function detailView(deal) {
  const pct = discountPct(deal);
  return `<p class="back-link"><a href="#/">&larr; All deals</a></p>
<article class="deal-detail verdict-${esc(deal.verdict)}">
  <div class="card-top">
    <span class="badge discount-badge">&minus;${pct}%</span>
    <span class="badge verdict-badge">${esc(verdictLabel(deal.verdict))}</span>
  </div>
  <h1 class="detail-title">${esc(deal.title)}</h1>
  <p class="deal-meta">${esc(deal.store)} &middot; ${esc(deal.category)}</p>
  <p class="detail-price"><span class="price-now">${money(deal.price)}</span> <s class="price-was">${money(deal.was)}</s></p>
  <dl class="detail-facts">
    <div><dt>Discount</dt><dd>${pct}% off</dd></div>
    <div><dt>You save</dt><dd>${money(savings(deal))}</dd></div>
    <div><dt>Usual price</dt><dd>${money(deal.was)}</dd></div>
    <div><dt>Sale price</dt><dd>${money(deal.price)}</dd></div>
  </dl>
  <h2 class="detail-heading">Why this deal is rated ${esc(verdictLabel(deal.verdict).toLowerCase())}</h2>
  <p class="verdict-note">${esc(deal.verdict_note)}</p>
  <h2 class="detail-heading">How it was checked</h2>
  <p class="deal-checked">Checked ${esc(checkedLabel(deal.checked))}. Source: ${esc(deal.source)}</p>
  <p class="deal-actions"><a class="store-link big" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)} &nearr;</a></p>
</article>`;
}

export function notFoundView(id) {
  return `<p class="back-link"><a href="#/">&larr; All deals</a></p>
<p class="empty-state">No deal with the id &ldquo;${esc(id)}&rdquo; was found.</p>`;
}
