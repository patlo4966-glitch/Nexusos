(function () {
  const REASONS = [['purchase', 'Received stock (+)'], ['return', 'Customer return (+)'], ['damage', 'Damaged or lost (\u2212)'], ['correction', 'Count correction (+ or \u2212)']];
  const I = { biz: null, items: [], filter: 'all', loading: false, open: null, hist: [] };
  const me = () => S.biz.find(b => b.id === S.cur);
  const canEdit = () => { const c = me(); return !!c && ['owner', 'admin', 'manager'].includes(c.role); };
  const canDelete = () => { const c = me(); return !!c && ['owner', 'admin'].includes(c.role); };
  const money = (c, cur) => { try { return new Intl.NumberFormat(undefined, { style: 'currency', currency: cur }).format(c / 100); } catch (e) { return (c / 100).toFixed(2) + ' ' + cur; } };
  const low = p => p.stock_qty <= p.reorder_level;
  const nz = s => (s && s.trim() ? s.trim() : null);

  async function load() {
    if (!S.cur) return;
    I.loading = true; render();
    try {
      const { data, error } = await sb.from('products').select('*').eq('business_id', S.cur).order('name').limit(500);
      if (error) throw error;
      I.items = data || []; I.biz = S.cur; I.loading = false; S.busy = false; render();
    } catch (e) { I.loading = false; I.biz = S.cur; fail(e); }
  }
  async function loadHist(pid) {
    const { data, error } = await sb.from('stock_movements').select('*').eq('product_id', pid).order('created_at', { ascending: false }).limit(10);
    if (error) throw error;
    I.hist = data || []; I.open = pid; S.busy = false; render();
  }
  const btn = (attr, val, label, on) => '<button ' + attr + '="' + val + '" style="flex:1;min-height:44px;border:1px solid var(--ln);background:' + (on ? 'var(--as)' : 'var(--sf)') + ';color:' + (on ? 'var(--ac)' : 'var(--mu)') + '">' + label + '</button>';
  const mini = (attr, val, label) => '<button ' + attr + '="' + esc(val) + '" style="min-height:44px;border:1px solid var(--ln);background:var(--as);color:var(--ac);padding:0 12px">' + label + '</button>';

  function view() {
    const cur = me(); if (!cur) return '';
    if (I.biz !== S.cur && !I.loading) setTimeout(load, 0);
    if (I.loading || I.biz !== S.cur) return '<p class="sub">Loading\u2026</p>';
    const lows = I.items.filter(low), units = I.items.reduce((s, p) => s + p.stock_qty, 0);
    const list = I.items.filter(p => I.filter === 'all' || low(p)).sort((a, b) => (a.stock_qty - a.reorder_level) - (b.stock_qty - b.reorder_level));
    const kpi = (l, v, bad) => '<div class="card" style="flex:1;margin:0;padding:12px"><div class="sub" style="margin:0;font-size:13px">' + l + '</div><b' + (bad ? ' style="color:var(--bad)"' : '') + '>' + v + '</b></div>';
    const add = canEdit()
      ? '<div class="card"><form class="add" data-form="prod"><input name="name" placeholder="Product name" required maxlength="120" aria-label="Product name"><input name="sku" placeholder="SKU (optional)" maxlength="60" aria-label="SKU"><input name="price" placeholder="Price" inputmode="decimal" required aria-label="Price"><input name="stock" placeholder="Opening stock" inputmode="numeric" required aria-label="Opening stock"><input name="reorder" placeholder="Reorder at" inputmode="numeric" required aria-label="Reorder level"><button class="pri" ' + (S.busy ? 'disabled' : '') + '>Add product</button></form></div>'
      : '<div class="card"><p class="sub" style="margin:0">Only managers, admins and owners can add products. You can still adjust stock.</p></div>';
    const rows = list.map(p => {
      const bad = low(p), op = I.open === p.id;
      const adj = op ? '<form class="add" data-form="adj" data-pid="' + esc(p.id) + '" style="margin-top:8px"><input name="qty" placeholder="Quantity" inputmode="numeric" required aria-label="Quantity"><select name="reason" aria-label="Reason">' + REASONS.map(r => '<option value="' + r[0] + '">' + r[1] + '</option>').join('') + '</select><input name="note" placeholder="Note (optional)" maxlength="120" aria-label="Note"><button class="pri" ' + (S.busy ? 'disabled' : '') + '>Save change</button></form>'
        + '<div style="margin-top:8px">' + (I.hist.length ? I.hist.map(h => '<div class="sub" style="margin:0;font-size:13px">' + esc(String(h.created_at).slice(0, 10)) + ' \u00b7 ' + (h.change > 0 ? '+' : '') + h.change + ' \u00b7 ' + esc(h.reason) + (h.note ? ' \u00b7 ' + esc(h.note) : '') + '</div>').join('') : '<div class="sub" style="margin:0;font-size:13px">No stock changes recorded yet.</div>') + '</div>' : '';
      return '<div class="card"><div style="display:flex;justify-content:space-between;gap:8px"><div class="t" style="min-width:0;word-break:break-word"><b>' + esc(p.name) + '</b><small style="display:block;color:var(--mu)">' + (p.sku ? esc(p.sku) + ' \u00b7 ' : '') + esc(money(Number(p.price_cents), p.currency)) + ' \u00b7 reorder at ' + p.reorder_level + '</small>' + (bad ? '<small style="display:block;color:var(--bad);font-weight:700">' + (p.stock_qty === 0 ? 'Out of stock' : 'Low stock') + '</small>' : '') + '</div><b style="white-space:nowrap">' + p.stock_qty + ' in stock</b></div><div style="display:flex;gap:6px;margin-top:8px">' + mini('data-ihist', p.id, op ? 'Close' : 'Adjust stock / history') + '<span style="flex:1"></span>' + (canDelete() ? '<button class="del" data-idel="' + esc(p.id) + '" aria-label="Delete ' + esc(p.name) + '">\u00d7</button>' : '') + '</div>' + adj + '</div>';
    }).join('');
    return '<div style="display:flex;gap:8px;margin-bottom:12px">' + kpi('Products', String(I.items.length)) + kpi('Low stock', String(lows.length), lows.length > 0) + kpi('Units', String(units)) + '</div>' + add
      + '<div style="display:flex;gap:6px;margin:0 0 10px">' + btn('data-if', 'all', 'All (' + I.items.length + ')', I.filter === 'all') + btn('data-if', 'low', 'Low stock (' + lows.length + ')', I.filter === 'low') + '</div>'
      + (rows || '<div class="card"><p class="sub" style="margin:0">' + (I.items.length ? 'Nothing is low on stock.' : 'No products yet.') + '</p></div>');
  }
  document.addEventListener('submit', e => {
    const f = e.target, kind = f.dataset && f.dataset.form;
    if (kind !== 'prod' && kind !== 'adj') return;
    e.preventDefault();
    run(async () => {
      if (kind === 'prod') {
        const price = f.elements.price.value.trim().replace(',', '.'), stock = f.elements.stock.value.trim(), re = f.elements.reorder.value.trim();
        if (!/^\d+(\.\d{1,2})?$/.test(price)) throw new Error('Enter a price like 25 or 25.50');
        if (!/^\d+$/.test(stock) || !/^\d+$/.test(re)) throw new Error('Stock and reorder level must be whole numbers.');
        const row = { business_id: S.cur, name: f.elements.name.value.trim(), sku: nz(f.elements.sku.value), price_cents: Math.round(parseFloat(price) * 100), currency: me().currency, reorder_level: parseInt(re, 10) };
        const { data, error } = await sb.from('products').insert(row).select('id').single(); if (error) throw error;
        if (parseInt(stock, 10) > 0) { const r = await sb.rpc('adjust_stock', { p_product: data.id, p_change: parseInt(stock, 10), p_reason: 'initial', p_note: 'Opening stock' }); if (r.error) throw new Error('Product added, but opening stock failed: ' + r.error.message); }
        await load();
      } else {
        const q = f.elements.qty.value.trim(), reason = f.elements.reason.value;
        if (!/^-?\d+$/.test(q) || parseInt(q, 10) === 0) throw new Error('Enter a whole number, not zero.');
        let n = parseInt(q, 10);
        if (reason !== 'correction') { if (n < 0) throw new Error('Enter a positive number for this reason.'); if (reason === 'damage') n = -n; }
        const { error } = await sb.rpc('adjust_stock', { p_product: f.dataset.pid, p_change: n, p_reason: reason, p_note: nz(f.elements.note.value) });
        if (error) throw new Error(/violates check|stock_qty/.test(error.message) ? 'That would take stock below zero.' : error.message);
        await load(); await loadHist(f.dataset.pid);
      }
    });
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.if) { I.filter = d.if; render(); }
    else if (d.ihist) { if (I.open === d.ihist) { I.open = null; render(); } else run(() => loadHist(d.ihist)); }
    else if (d.idel) run(async () => { const { error } = await sb.from('products').delete().eq('id', d.idel); if (error) throw new Error('Could not delete. Only admins and owners can delete products.'); I.open = null; await load(); });
  });
  NX.mods.push({ id: 'inventory', label: 'Inventory', view, load });
  render();
})();
