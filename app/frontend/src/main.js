const apiBase = import.meta.env.VITE_API_BASE || '/api';

const root = document.getElementById('app');

async function load() {
  root.innerHTML = '<p>Loading catalog…</p>';
  try {
    const [h, p] = await Promise.all([
      fetch(`${apiBase}/health`).then((r) => r.json()),
      fetch(`${apiBase}/products`).then((r) => r.json()),
    ]);
    const rows = Array.isArray(p)
      ? p
          .map(
            (x) =>
              `<tr><td>${escapeHtml(x.sku)}</td><td>${escapeHtml(x.name)}</td><td>${escapeHtml(x.unit)}</td><td>${(x.price_cents / 100).toFixed(2)} SEK</td><td>${x.stock_units}</td></tr>`
          )
          .join('')
      : '';
    root.innerHTML = `
      <main style="font-family: system-ui, sans-serif; max-width: 960px; margin: 2rem auto;">
        <h1>NordicMart B2B Storefront</h1>
        <p style="color:#444">API: <code>${escapeHtml(JSON.stringify(h))}</code></p>
        <table border="1" cellpadding="8" cellspacing="0" style="border-collapse:collapse;width:100%">
          <thead><tr><th>SKU</th><th>Product</th><th>Unit</th><th>Price</th><th>Stock</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </main>`;
  } catch (e) {
    root.innerHTML = `<p style="color:brown">Failed to load: ${escapeHtml(String(e))}</p>`;
  }
}

function escapeHtml(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

load();
