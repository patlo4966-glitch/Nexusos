(function () {
  const TABLES = [['tasks', 'Tasks'], ['deals', 'Deals'], ['customers', 'Customers'], ['products', 'Products'], ['stock_movements', 'Stock history'], ['transactions', 'Finance'], ['campaigns', 'Campaigns'], ['suppliers', 'Suppliers'], ['content_items', 'Content']];
  const me = () => S.biz.find(b => b.id === S.cur);

  async function fetchAll(t) {
    const out = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await sb.from(t).select('*').eq('business_id', S.cur).order('created_at').range(from, from + 999);
      if (error) throw error;
      out.push(...(data || []));
      if (!data || data.length < 1000) break;
    }
    return out;
  }
  function csv(rows) {
    if (!rows.length) return '';
    const cols = Array.from(rows.reduce((s, r) => { Object.keys(r).forEach(k => s.add(k)); return s; }, new Set()));
    const cell = v => { let s = v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
    return [cols.map(cell).join(',')].concat(rows.map(r => cols.map(c => cell(r[c])).join(','))).join('\r\n');
  }
  function save(name, text, mime) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: mime })); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
  }
  const stamp = () => (me().name.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'business') + '-' + new Date().toLocaleDateString('en-CA');
  function view() {
    if (!me()) return '';
    const b = (attr, v, label) => '<button ' + attr + '="' + v + '" style="min-height:44px;border:1px solid var(--ln);background:var(--as);color:var(--ac);padding:0 14px;margin:0 6px 6px 0">' + label + '</button>';
    return '<div class="card"><h2>Backup and export</h2><p class="sub">Your free database plan has no automatic backups, so download a backup regularly and keep it somewhere safe. You only get the data your role is allowed to see.</p><button class="pri" data-exp="all" ' + (S.busy ? 'disabled' : '') + '>Download full backup (JSON)</button></div>'
      + '<div class="card"><h2>Spreadsheet files (CSV)</h2>' + TABLES.map(t => b('data-exp', t[0], t[1])).join('') + '</div>';
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !b.dataset.exp) return;
    const k = b.dataset.exp;
    run(async () => {
      if (k === 'all') {
        const data = { app: 'NexusOS', exported_at: new Date().toISOString(), business: { id: S.cur, name: me().name, currency: me().currency, your_role: me().role } };
        for (const t of TABLES) data[t[0]] = await fetchAll(t[0]);
        save('nexusos-backup-' + stamp() + '.json', JSON.stringify(data, null, 2), 'application/json');
        S.ok = 'Backup downloaded: ' + TABLES.reduce((n, t) => n + data[t[0]].length, 0) + ' records.';
      } else {
        const rows = await fetchAll(k);
        if (!rows.length) { S.ok = 'Nothing to export for that list yet.'; }
        else { save('nexusos-' + k + '-' + stamp() + '.csv', '\ufeff' + csv(rows), 'text/csv'); S.ok = 'Downloaded ' + rows.length + ' rows.'; }
      }
      S.busy = false; render();
    });
  });
  NX.mods.push({ id: 'export', label: 'Backup', view, load: () => {} });
  render();
})();
