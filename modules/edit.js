(function () {
  const MOD = { transactions: 'finance', deals: 'sales', customers: 'sales', products: 'inventory', campaigns: 'marketing' };
  const BTN = { fdel: 'transactions', sdel: 'deals', cdel: 'customers', idel: 'products', mdel: 'campaigns' };
  const WHAT = { transactions: 'entry', deals: 'deal', customers: 'customer', products: 'product', campaigns: 'campaign' };
  const CH = ['social', 'email', 'ads', 'website', 'event', 'other'], ST = ['idea', 'planned', 'live', 'done'];
  const F = (k, label, type, o) => Object.assign({ k, label, type }, o || {});
  const DEF = {
    transactions: [F('description', 'Description', 'text', { req: 1, max: 200 }), F('amount_cents', 'Amount', 'money', { req: 1 }), F('category', 'Category', 'text', { max: 60 }), F('occurred_on', 'Date', 'date', { req: 1 })],
    deals: [F('title', 'Deal name', 'text', { req: 1, max: 200 }), F('value_cents', 'Value', 'money', { req: 1 }), F('quantity', 'Quantity', 'int', { req: 1 }), F('customer_id', 'Customer', 'sel', { from: 'customers' }), F('product_id', 'Product', 'sel', { from: 'products' })],
    customers: [F('name', 'Name', 'text', { req: 1, max: 120 }), F('phone', 'Phone', 'text', { max: 40 }), F('email', 'Email', 'text', { max: 120 }), F('notes', 'Notes', 'text', { max: 500 })],
    products: [F('name', 'Name', 'text', { req: 1, max: 120 }), F('sku', 'SKU', 'text', { max: 60 }), F('price_cents', 'Price', 'money', { req: 1 }), F('reorder_level', 'Reorder at', 'int', { req: 1 })],
    campaigns: [F('name', 'Name', 'text', { req: 1, max: 120 }), F('channel', 'Channel', 'sel', { list: CH, req: 1 }), F('status', 'Status', 'sel', { list: ST, req: 1 }), F('goal', 'Goal', 'text', { max: 200 }), F('budget_cents', 'Budget', 'money'), F('starts_on', 'Start date', 'date')]
  };
  const locked = (t, r, k) => (t === 'transactions' && k === 'amount_cents' && !!r.deal_id) || (t === 'deals' && r.stage === 'won' && ['value_cents', 'quantity', 'product_id'].includes(k));

  function field(f, ed) {
    const r = ed.row, v = r[f.k], dis = locked(ed.table, r, f.k) ? ' disabled' : '', dv = ed.draft && ed.draft[f.k];
    let inner;
    if (f.type === 'sel') {
      const opts = f.list ? f.list.map(x => [x, x[0].toUpperCase() + x.slice(1)]) : [['', 'None']].concat((ed[f.from] || []).map(x => [x.id, x.name]));
      const cur = dv !== undefined ? dv : (v == null ? '' : v);
      inner = '<select name="' + f.k + '"' + dis + '>' + opts.map(o => '<option value="' + esc(o[0]) + '"' + (String(cur) === String(o[0]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select>';
    } else {
      const val = dv !== undefined ? dv : (v == null ? '' : f.type === 'money' ? (Number(v) / 100).toFixed(2) : v);
      inner = '<input name="' + f.k + '" type="' + (f.type === 'date' ? 'date' : 'text') + '"' + (f.type === 'money' || f.type === 'int' ? ' inputmode="decimal"' : '') + (f.max ? ' maxlength="' + f.max + '"' : '') + ' value="' + esc(val) + '"' + dis + '>';
    }
    return '<label>' + esc(f.label) + (dis ? ' (locked)' : '') + '</label>' + inner;
  }
  function modal() {
    const ed = NX.edit; if (!ed) return '';
    const note = ed.table === 'transactions' && ed.row.deal_id ? 'This income came from a won deal, so its amount is locked.' : ed.table === 'deals' && ed.row.stage === 'won' ? 'This deal is won, so its value, quantity and product are locked.' : '';
    return '<div style="position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.6);overflow-y:auto"><div style="max-width:560px;margin:24px auto;padding:16px"><div class="card"><h2>Edit ' + WHAT[ed.table] + '</h2>' + notice() + (note ? '<p class="sub">' + note + '</p>' : '') + '<form data-form="editrow">' + DEF[ed.table].map(f => field(f, ed)).join('') + '<button class="pri" ' + (S.busy ? 'disabled' : '') + '>Save changes</button></form><button class="lnk" data-edit="cancel" style="margin-top:6px">Cancel</button></div></div></div>';
  }
  const prev = appView;
  appView = function () {
    let html = prev();
    if (!S.user || !S.biz.find(b => b.id === S.cur)) return html;
    html = html.replace(/<button class="del" data-(fdel|sdel|cdel|idel|mdel)="([^"]+)"/g, (m, k, id) => '<button class="del" data-edit="' + BTN[k] + ':' + id + '" aria-label="Edit" style="color:var(--ac)">\u270e</button>' + m);
    return html + modal();
  };
  NX.ed = { DEF, locked, MOD };
  const s = document.createElement('script'); s.src = 'modules/edit-actions.js'; document.body.appendChild(s);
  render();
})();
