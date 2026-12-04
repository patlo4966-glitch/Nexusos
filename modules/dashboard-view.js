
(function () {
  const { D, me, mgr, adm, today, monthStart, load } = NX.dash;
  const money = (c, cur) => { try { return new Intl.NumberFormat(undefined, { style: 'currency', currency: cur }).format(c / 100); } catch (e) { return (c / 100).toFixed(2) + ' ' + cur; } };
  const ago = d => Math.max(0, Math.floor((Date.now() - new Date(d + 'T00:00:00').getTime()) / 864e5));
  const kpi = (l, v, s, bad) => '<div class="card" style="margin:0;padding:12px"><div class="sub" style="margin:0;font-size:13px">' + l + '</div><b' + (bad ? ' style="color:var(--bad)"' : '') + '>' + v + '</b>' + (s ? '<div class="sub" style="margin:0;font-size:12px">' + s + '</div>' : '') + '</div>';
  const go = (tab, title, sub) => '<button data-nxtab="' + tab + '" style="display:block;width:100%;text-align:left;background:none;color:var(--ink);border-top:1px solid var(--ln);border-radius:0;padding:8px 0"><b>' + esc(title) + '</b><small style="display:block;color:var(--mu);font-weight:400">' + esc(sub) + '</small></button>';

  function view() {
    const cur = me(); if (!cur) return '';
    if (D.biz !== S.cur && !D.loading) setTimeout(load, 0);
    if (D.loading || D.biz !== S.cur) return '<p class="sub">Loading\u2026</p>';
    const cc = cur.currency, t0 = today(), ms = monthStart(), m = x => esc(money(x, cc));
    const sum = k => D.tx.filter(t => t.currency === cc && t.kind === k).reduce((s, t) => s + Number(t.amount_cents), 0);
    const open = D.deals.filter(d => d.stage !== 'won' && d.stage !== 'lost'), mine = ds => ds.filter(d => d.currency === cc).reduce((s, d) => s + Number(d.value_cents), 0);
    const won = D.deals.filter(d => d.stage === 'won' && String(d.closed_at || '').slice(0, 10) >= ms);
    const overdue = D.tasks.filter(t => t.due_on && t.due_on < t0), low = D.prods.filter(p => p.stock_qty <= p.reorder_level);
    const stale = open.filter(d => ago(d.last_contact_on || d.created_at.slice(0, 10)) > 14);
    const att = overdue.map(t => go('tasks', t.title, 'Task overdue since ' + t.due_on)).concat(low.map(p => go('inventory', p.name, (p.stock_qty === 0 ? 'Out of stock' : 'Low stock: ' + p.stock_qty + ' left') + ', reorder at ' + p.reorder_level)), stale.map(d => go('sales', d.title, 'No contact for ' + ago(d.last_contact_on || d.created_at.slice(0, 10)) + ' days')));
    const fin = mgr() ? '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px">' + kpi('Income', m(sum('income')), 'this month') + kpi('Expenses', m(sum('expense')), 'this month') + kpi('Net', m(sum('income') - sum('expense')), 'this month', sum('income') < sum('expense')) + '</div>' : '';
    const log = adm() ? '<div class="card"><h2>Recent activity</h2>' + (D.log.length ? D.log.map(l => { const d = l.details || {}; return '<div class="sub" style="margin:0 0 6px;font-size:13px">' + esc(String(l.created_at).slice(0, 16).replace('T', ' ')) + ' \u00b7 ' + esc(l.action) + ' ' + esc(l.table_name) + (d.title || d.name || d.description ? ' \u00b7 ' + esc(d.title || d.name || d.description) : '') + '</div>'; }).join('') : '<p class="sub" style="margin:0">No activity yet.</p>') + '</div>' : '';
    return '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h2 style="margin:0">Overview</h2><button class="lnk" data-dash="refresh">Refresh</button></div>' + fin
      + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px">' + kpi('Open pipeline', m(mine(open)), open.length + ' open deal' + (open.length === 1 ? '' : 's')) + kpi('Won this month', m(mine(won)), won.length + ' sale' + (won.length === 1 ? '' : 's')) + kpi('Open tasks', String(D.tasks.length), overdue.length + ' overdue', overdue.length > 0) + kpi('Low stock', String(low.length), 'of ' + D.prods.length + ' product' + (D.prods.length === 1 ? '' : 's'), low.length > 0) + '</div>'
      + '<div class="card"><h2>Needs attention</h2>' + (att.length ? att.join('') : '<p class="sub" style="margin:0">Nothing needs attention right now.</p>') + '</div>' + log;
  }
  document.addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.dash === 'refresh') load(); });
  NX.dash.view = view;
  render();
})();


    
