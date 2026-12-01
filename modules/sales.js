(function () {
  const STAGES = ['lead', 'proposal', 'negotiation', 'lost'];
  const Z = { biz: null, deals: [], custs: [], sub: 'deals', filter: 'open', loading: false };
  const me = () => S.biz.find(b => b.id === S.cur);
  const money = (c, cur) => { try { return new Intl.NumberFormat(undefined, { style: 'currency', currency: cur }).format(c / 100); } catch (e) { return (c / 100).toFixed(2) + ' ' + cur; } };
  const isOpen = d => d.stage !== 'won' && d.stage !== 'lost';
  const days = d => Math.max(0, Math.floor((Date.now() - new Date(d + 'T00:00:00').getTime()) / 864e5));
  const nz = s => (s && s.trim() ? s.trim() : null);

  async function load() {
    if (!S.cur) return;
    Z.loading = true; render();
    try {
      const [d, c] = await Promise.all([
        sb.from('deals').select('*').eq('business_id', S.cur).order('created_at', { ascending: false }).limit(500),
        sb.from('customers').select('*').eq('business_id', S.cur).order('name').limit(500)
      ]);
      if (d.error) throw d.error; if (c.error) throw c.error;
      Z.deals = d.data || []; Z.custs = c.data || []; Z.biz = S.cur; Z.loading = false; S.busy = false; render();
    } catch (e) { Z.loading = false; Z.biz = S.cur; fail(e); }
  }
  const btn = (attr, val, label, on) => '<button ' + attr + '="' + val + '" style="flex:1;min-height:44px;border:1px solid var(--ln);background:' + (on ? 'var(--as)' : 'var(--sf)') + ';color:' + (on ? 'var(--ac)' : 'var(--mu)') + '">' + label + '</button>';
  const mini = (attr, val, label) => '<button ' + attr + '="' + esc(val) + '" style="min-height:44px;border:1px solid var(--ln);background:var(--as);color:var(--ac);padding:0 12px">' + label + '</button>';

  function dealsView(cur) {
    const op = Z.deals.filter(isOpen), won = Z.deals.filter(d => d.stage === 'won'), lost = Z.deals.filter(d => d.stage === 'lost');
    const mine = ds => ds.filter(d => d.currency === cur.currency).reduce((s, d) => s + Number(d.value_cents), 0);
    const stale = op.filter(d => days(d.last_contact_on || d.created_at.slice(0, 10)) > 14).length;
    const cnt = { open: op.length, won: won.length, lost: lost.length, all: Z.deals.length };
    const list = Z.deals.filter(d => Z.filter === 'all' || (Z.filter === 'open' ? isOpen(d) : d.stage === Z.filter));
    const cname = id => { const c = Z.custs.find(x => x.id === id); return c ? c.name : ''; };
    const kpi = (l, v, bad) => '<div class="card" style="flex:1;margin:0;padding:12px"><div class="sub" style="margin:0;font-size:13px">' + l + '</div><b' + (bad ? ' style="color:var(--bad)"' : '') + '>' + v + '</b></div>';
    const form = '<div class="card"><form class="add" data-form="deal"><input name="title" placeholder="Deal name" required maxlength="200" aria-label="Deal name"><input name="value" placeholder="Value" inputmode="decimal" required aria-label="Deal value"><select name="cust" aria-label="Customer"><option value="">No customer</option>' + Z.custs.map(c => '<option value="' + esc(c.id) + '">' + esc(c.name) + '</option>').join('') + '</select><select name="stage" aria-label="Stage"><option value="lead">Lead</option><option value="proposal">Proposal</option><option value="negotiation">Negotiation</option></select><button class="pri" ' + (S.busy ? 'disabled' : '') + '>Add deal</button></form></div>';
    const rows = list.map(d => {
      const dd = days(d.last_contact_on || d.created_at.slice(0, 10)), late = isOpen(d) && dd > 14, cn = cname(d.customer_id);
      const sub = (cn ? esc(cn) + ' \u00b7 ' : '') + (isOpen(d) ? (late ? '<span style="color:var(--bad)">No contact for ' + dd + ' days</span>' : 'Last contact ' + (dd === 0 ? 'today' : dd + ' day' + (dd === 1 ? '' : 's') + ' ago')) : (d.stage === 'won' ? 'Won \u00b7 recorded as income in Finance' : 'Lost'));
      const ctl = isOpen(d)
        ? '<div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap"><select data-stage="' + esc(d.id) + '" aria-label="Stage" style="flex:1;min-width:120px">' + STAGES.map(s => '<option value="' + s + '"' + (s === d.stage ? ' selected' : '') + '>' + s[0].toUpperCase() + s.slice(1) + '</option>').join('') + '</select>' + mini('data-won', d.id, 'Mark won') + mini('data-contact', d.id, 'Contacted today') + '<button class="del" data-sdel="' + esc(d.id) + '" aria-label="Delete ' + esc(d.title) + '">\u00d7</button></div>'
        : (d.stage === 'lost' ? '<div style="display:flex;justify-content:flex-end"><button class="del" data-sdel="' + esc(d.id) + '" aria-label="Delete ' + esc(d.title) + '">\u00d7</button></div>' : '');
      return '<div class="card"><div style="display:flex;justify-content:space-between;gap:8px"><div class="t" style="min-width:0;word-break:break-word"><b>' + esc(d.title) + '</b><small style="display:block;color:var(--mu)">' + sub + '</small></div><b style="white-space:nowrap">' + esc(money(Number(d.value_cents), d.currency)) + '</b></div>' + ctl + '</div>';
    }).join('');
    return '<div style="display:flex;gap:8px;margin-bottom:12px">' + kpi('Open pipeline', esc(money(mine(op), cur.currency))) + kpi('Won', esc(money(mine(won), cur.currency))) + kpi('To follow up', String(stale), stale > 0) + '</div>'
      + form + '<div style="display:flex;gap:6px;margin:0 0 10px">' + [['open', 'Open'], ['won', 'Won'], ['lost', 'Lost'], ['all', 'All']].map(f => btn('data-sf', f[0], f[1] + ' (' + cnt[f[0]] + ')', Z.filter === f[0])).join('') + '</div>'
      + (rows || '<div class="card"><p class="sub" style="margin:0">' + (Z.deals.length ? 'No deals in this view.' : 'No deals yet. Add your first lead above.') + '</p></div>');
  }
  function custView() {
    const rows = Z.custs.map(c => '<div class="row"><div class="t"><b>' + esc(c.name) + '</b><small>' + esc([c.phone, c.email].filter(Boolean).join(' \u00b7 ') || 'No contact details') + '</small></div><button class="del" data-cdel="' + esc(c.id) + '" aria-label="Delete ' + esc(c.name) + '">\u00d7</button></div>').join('');
    return '<div class="card"><form class="add" data-form="cust"><input name="name" placeholder="Customer name" required maxlength="120" aria-label="Customer name"><input name="phone" placeholder="Phone" maxlength="40" inputmode="tel" aria-label="Phone"><input name="email" type="email" placeholder="Email" maxlength="120" aria-label="Email"><button class="pri" ' + (S.busy ? 'disabled' : '') + '>Add customer</button></form></div><div class="card">' + (rows || '<p class="sub" style="margin:0">No customers yet. Add your first one above.</p>') + '</div>';
  }
  function view() {
    const cur = me(); if (!cur) return '';
    if (Z.biz !== S.cur && !Z.loading) setTimeout(load, 0);
    if (Z.loading || Z.biz !== S.cur) return '<p class="sub">Loading\u2026</p>';
    return '<div style="display:flex;gap:6px;margin-bottom:10px">' + btn('data-ssub', 'deals', 'Deals', Z.sub === 'deals') + btn('data-ssub', 'custs', 'Customers', Z.sub === 'custs') + '</div>' + (Z.sub === 'deals' ? dealsView(cur) : custView());
  }
  document.addEventListener('submit', e => {
    const f = e.target, kind = f.dataset && f.dataset.form;
    if (kind !== 'deal' && kind !== 'cust') return;
    e.preventDefault();
    run(async () => {
      if (kind === 'deal') {
        const raw = f.elements.value.value.trim().replace(',', '.');
        if (!/^\d+(\.\d{1,2})?$/.test(raw)) throw new Error('Enter a value like 500 or 500.50');
        const row = { business_id: S.cur, title: f.elements.title.value.trim(), value_cents: Math.round(parseFloat(raw) * 100), currency: me().currency, stage: f.elements.stage.value, customer_id: f.elements.cust.value || null };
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
      run(async () => { const { error } = await sb.rpc('complete_sale', { p_deal: d.won }); if (error) throw error; S.ok = 'Sale completed. The income was recorded in Finance.'; await load(); });
    }
    else if (d.contact) run(async () => { const { error } = await sb.from('deals').update({ last_contact_on: new Date().toLocaleDateString('en-CA') }).eq('id', d.contact); if (error) throw error; await load(); });
    else if (d.sdel) run(async () => { const { error } = await sb.from('deals').delete().eq('id', d.sdel); if (error) throw new Error('Could not delete. Only managers, admins and owners can delete deals.'); await load(); });
    else if (d.cdel) run(async () => { const { error } = await sb.from('customers').delete().eq('id', d.cdel); if (error) throw new Error('Could not delete. Only managers, admins and owners can delete customers.'); await load(); });
  });
  NX.mods.push({ id: 'sales', label: 'Sales', view, load });
  render();
})();
