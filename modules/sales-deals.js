(function () {
  const { Z, STAGES, me, money, isOpen, days, btn, mini } = NX.sales;
  function dealsView(cur) {
    const canDelete = ['owner', 'admin', 'manager'].includes(cur.role);
    const op = Z.deals.filter(isOpen), won = Z.deals.filter(d => d.stage === 'won'), lost = Z.deals.filter(d => d.stage === 'lost');
    const mine = ds => ds.filter(d => d.currency === cur.currency).reduce((s, d) => s + Number(d.value_cents), 0);
    const stale = op.filter(d => days(d.last_contact_on || d.created_at.slice(0, 10)) > 14).length;
    const cnt = { open: op.length, won: won.length, lost: lost.length, all: Z.deals.length };
    const list = Z.deals.filter(d => Z.filter === 'all' || (Z.filter === 'open' ? isOpen(d) : d.stage === Z.filter));
    const cname = id => { const c = Z.custs.find(x => x.id === id); return c ? c.name : ''; };
    const kpi = (l, v, bad) => '<div class="card" style="flex:1;margin:0;padding:12px"><div class="sub" style="margin:0;font-size:13px">' + l + '</div><b' + (bad ? ' style="color:var(--bad)"' : '') + '>' + v + '</b></div>';
    const form = '<div class="card"><form class="add" data-form="deal"><input name="title" placeholder="Deal name" required maxlength="200" aria-label="Deal name"><input name="value" placeholder="Value" inputmode="decimal" required aria-label="Deal value"><select name="cust" aria-label="Customer"><option value="">No customer</option>' + Z.custs.map(c => '<option value="' + esc(c.id) + '">' + esc(c.name) + '</option>').join('') + '</select><select name="prod" aria-label="Product sold (optional)"><option value="">No product</option>' + Z.prods.map(x => '<option value="' + esc(x.id) + '">' + esc(x.name) + '</option>').join('') + '</select><input name="qty" value="1" inputmode="numeric" aria-label="Quantity" style="max-width:90px"><select name="stage" aria-label="Stage"><option value="lead">Lead</option><option value="proposal">Proposal</option><option value="negotiation">Negotiation</option></select><button class="pri" ' + (S.busy ? 'disabled' : '') + '>Add deal</button></form></div>';
    const rows = list.map(d => {
      const dd = days(d.last_contact_on || d.created_at.slice(0, 10)), late = isOpen(d) && dd > 14, cn = cname(d.customer_id), pr = Z.prods.find(x => x.id === d.product_id), ptxt = pr ? d.quantity + ' \u00d7 ' + esc(pr.name) + ' \u00b7 ' : '';
      const sub = (cn ? esc(cn) + ' \u00b7 ' : '') + ptxt + (isOpen(d) ? (late ? '<span style="color:var(--bad)">No contact for ' + dd + ' days</span>' : 'Last contact ' + (dd === 0 ? 'today' : dd + ' day' + (dd === 1 ? '' : 's') + ' ago')) : (d.stage === 'won' ? 'Won \u00b7 income recorded in Finance' + (pr ? ', stock reduced' : '') : 'Lost'));
      const ctl = isOpen(d)
        ? '<div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap"><select data-stage="' + esc(d.id) + '" aria-label="Stage" style="flex:1;min-width:120px">' + STAGES.map(s => '<option value="' + s + '"' + (s === d.stage ? ' selected' : '') + '>' + s[0].toUpperCase() + s.slice(1) + '</option>').join('') + '</select>' + mini('data-won', d.id, 'Mark won') + mini('data-contact', d.id, 'Contacted today') + (canDelete ? '<button class="del" data-sdel="' + esc(d.id) + '" aria-label="Delete ' + esc(d.title) + '">\u00d7</button>' : '') + '</div>'
        : (d.stage === 'lost' && canDelete ? '<div style="display:flex;justify-content:flex-end"><button class="del" data-sdel="' + esc(d.id) + '" aria-label="Delete ' + esc(d.title) + '">\u00d7</button></div>' : '');
      return '<div class="card"><div style="display:flex;justify-content:space-between;gap:8px"><div class="t" style="min-width:0;word-break:break-word"><b>' + esc(d.title) + '</b><small style="display:block;color:var(--mu)">' + sub + '</small></div><b style="white-space:nowrap">' + esc(money(Number(d.value_cents), d.currency)) + '</b></div>' + ctl + '</div>';
    }).join('');
    return '<div style="display:flex;gap:8px;margin-bottom:12px">' + kpi('Open pipeline', esc(money(mine(op), cur.currency))) + kpi('Won', esc(money(mine(won), cur.currency))) + kpi('To follow up', String(stale), stale > 0) + '</div>'
      + form + '<div style="display:flex;gap:6px;margin:0 0 10px">' + [['open', 'Open'], ['won', 'Won'], ['lost', 'Lost'], ['all', 'All']].map(f => btn('data-sf', f[0], f[1] + ' (' + cnt[f[0]] + ')', Z.filter === f[0])).join('') + '</div>'
      + (rows || '<div class="card"><p class="sub" style="margin:0">' + (Z.deals.length ? 'No deals in this view.' : 'No deals yet. Add your first lead above.') + '</p></div>');
  }
  NX.sales.dealsView = dealsView;
})();
