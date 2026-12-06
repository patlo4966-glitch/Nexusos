(function () {
  const { DEF, locked, MOD } = NX.ed;
  function parse(t, r, form) {
    const out = {};
    for (const f of DEF[t]) {
      if (locked(t, r, f.k)) continue;
      const raw = String(form.elements[f.k].value || '').trim();
      if (!raw) { if (f.req) throw new Error(f.label + ' is required.'); out[f.k] = f.type === 'money' ? 0 : null; continue; }
      if (f.type === 'money') {
        const m = raw.replace(',', '.');
        if (!/^\d+(\.\d{1,2})?$/.test(m)) throw new Error(f.label + ' must be an amount like 25 or 25.50.');
        out[f.k] = Math.round(parseFloat(m) * 100);
        if (f.k === 'amount_cents' && out[f.k] <= 0) throw new Error('Amount must be more than zero.');
      } else if (f.type === 'int') {
        if (!/^\d+$/.test(raw)) throw new Error(f.label + ' must be a whole number.');
        out[f.k] = parseInt(raw, 10);
        if (f.k === 'quantity' && out[f.k] < 1) throw new Error('Quantity must be 1 or more.');
      } else out[f.k] = raw;
    }
    return out;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !b.dataset.edit) return;
    const v = b.dataset.edit;
    if (v === 'cancel') { NX.edit = null; S.msg = S.ok = ''; render(); return; }
    const i = v.indexOf(':'), table = v.slice(0, i), id = v.slice(i + 1);
    if (!DEF[table]) return;
    run(async () => {
      const r = await sb.from(table).select('*').eq('id', id).limit(1); if (r.error) throw r.error;
      if (!r.data || !r.data[0]) throw new Error('That entry could not be found. It may have been deleted.');
      const ed = { table, row: r.data[0] };
      if (table === 'deals') {
        const [c, p] = await Promise.all([sb.from('customers').select('id,name').eq('business_id', S.cur).order('name').limit(500), sb.from('products').select('id,name').eq('business_id', S.cur).order('name').limit(500)]);
        ed.customers = c.data || []; ed.products = p.data || [];
      }
      NX.edit = ed; S.busy = false; render();
    });
  });
  document.addEventListener('submit', e => {
    const f = e.target; if (!f.dataset || f.dataset.form !== 'editrow') return;
    e.preventDefault();
    const ed = NX.edit; if (!ed) return;
    ed.draft = {}; DEF[ed.table].forEach(d => { if (f.elements[d.k]) ed.draft[d.k] = f.elements[d.k].value; });
    run(async () => {
      const upd = parse(ed.table, ed.row, f);
      const { data, error } = await sb.from(ed.table).update(upd).eq('id', ed.row.id).select('id');
      if (error) throw error;
      if (!data || !data.length) throw new Error('You do not have permission to change this entry.');
      NX.edit = null; S.ok = 'Saved.';
      const m = NX.mods.find(x => x.id === MOD[ed.table]); if (m && m.load) await m.load();
      S.busy = false; render();
    });
  });
})();
