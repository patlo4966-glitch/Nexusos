(function () {
  const { Z, me, nz, load } = NX.sales;
  document.addEventListener('submit', e => {
    const f = e.target, kind = f.dataset && f.dataset.form;
    if (kind !== 'deal' && kind !== 'cust') return;
    e.preventDefault();
    run(async () => {
      if (kind === 'deal') {
        const raw = f.elements.value.value.trim().replace(',', '.');
        if (!/^\d+(\.\d{1,2})?$/.test(raw)) throw new Error('Enter a value like 500 or 500.50');
        const qraw = f.elements.qty.value.trim();
        if (!/^\d+$/.test(qraw) || parseInt(qraw, 10) < 1) throw new Error('Quantity must be a whole number, 1 or more.');
        const qty = parseInt(qraw, 10);
        const row = { business_id: S.cur, title: f.elements.title.value.trim(), value_cents: Math.round(parseFloat(raw) * 100), currency: me().currency, stage: f.elements.stage.value, customer_id: f.elements.cust.value || null, product_id: f.elements.prod.value || null, quantity: qty };
        const { error } = await sb.from('deals').insert(row); if (error) throw error;
      } else {
        const row = { business_id: S.cur, name: f.elements.name.value.trim(), phone: nz(f.elements.phone.value), email: nz(f.elements.email.value) };
        const { error } = await sb.from('customers').insert(row); if (error) throw error;
      }
      await load();
    });
  });
  document.addEventListener('change', e => {
    const s = e.target; if (!s.dataset || !s.dataset.stage) return;
    run(async () => { const { error } = await sb.from('deals').update({ stage: s.value }).eq('id', s.dataset.stage); if (error) throw error; await load(); });
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.ssub) { Z.sub = d.ssub; render(); }
    else if (d.sf) { Z.filter = d.sf; render(); }
    else if (d.won) {
      if (!confirm('Mark this deal as won? This records the income in Finance and cannot be undone here.')) return;
      run(async () => { const { error } = await sb.rpc('complete_sale', { p_deal: d.won }); if (error) throw new Error(/violates check|stock_qty/.test(error.message) ? 'Not enough stock to complete this sale. Add stock in Inventory first.' : error.message); S.ok = 'Sale completed. The income was recorded in Finance and any stock was reduced.'; await load(); });
    }
    else if (d.contact) run(async () => { const { error } = await sb.from('deals').update({ last_contact_on: new Date().toLocaleDateString('en-CA') }).eq('id', d.contact); if (error) throw error; await load(); });
    else if (d.sdel) run(async () => { const { error } = await sb.from('deals').delete().eq('id', d.sdel); if (error) throw new Error('Could not delete. Only managers, admins and owners can delete deals.'); await load(); });
    else if (d.cdel) run(async () => { const { error } = await sb.from('customers').delete().eq('id', d.cdel); if (error) throw new Error('Could not delete. Only managers, admins and owners can delete customers.'); await load(); });
  });
})();
