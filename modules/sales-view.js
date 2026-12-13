(function () {
  const { Z, me, btn, load } = NX.sales;
  function custView() {
    const canDelete = ['owner', 'admin', 'manager'].includes(me().role);
    const rows = Z.custs.map(c => '<div class="row"><div class="t"><b>' + esc(c.name) + '</b><small>' + esc([c.phone, c.email].filter(Boolean).join(' \u00b7 ') || 'No contact details') + '</small></div>' + (canDelete ? '<button class="del" data-cdel="' + esc(c.id) + '" aria-label="Delete ' + esc(c.name) + '">\u00d7</button>' : '') + '</div>').join('');
    return '<div class="card"><form class="add" data-form="cust"><input name="name" placeholder="Customer name" required maxlength="120" aria-label="Customer name"><input name="phone" placeholder="Phone" maxlength="40" inputmode="tel" aria-label="Phone"><input name="email" type="email" placeholder="Email" maxlength="120" aria-label="Email"><button class="pri" ' + (S.busy ? 'disabled' : '') + '>Add customer</button></form></div><div class="card">' + (rows || '<p class="sub" style="margin:0">No customers yet. Add your first one above.</p>') + '</div>';
  }
  NX.sales.view = function () {
    const cur = me(); if (!cur) return '';
    if (Z.biz !== S.cur && !Z.loading) setTimeout(load, 0);
    if (Z.loading || Z.biz !== S.cur) return '<p class="sub">Loading\u2026</p>';
    return '<div style="display:flex;gap:6px;margin-bottom:10px">' + btn('data-ssub', 'deals', 'Deals', Z.sub === 'deals') + btn('data-ssub', 'custs', 'Customers', Z.sub === 'custs') + '</div>' + (Z.sub === 'deals' ? NX.sales.dealsView(cur) : custView());
  };
  render();
})();
