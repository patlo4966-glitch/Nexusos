(function () {
  const CATS = { income: ['Sales', 'Services', 'Other income'], expense: ['Rent', 'Salaries', 'Supplies', 'Marketing', 'Utilities', 'Transport', 'Other'] };
  const F = { biz: null, tx: [], range: 'month', kind: 'expense', loading: false };
  const me = () => S.biz.find(b => b.id === S.cur);
  const canSee = () => { const c = me(); return !!c && ['owner', 'admin', 'manager'].includes(c.role); };
  const money = (c, cur) => { try { return new Intl.NumberFormat(undefined, { style: 'currency', currency: cur }).format(c / 100); } catch (e) { return (c / 100).toFixed(2) + ' ' + cur; } };
  const mkey = k => { const d = new Date(), x = new Date(d.getFullYear(), d.getMonth() - k, 1); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0'); };
  const sum = (ts, kind) => ts.filter(t => t.kind === kind).reduce((s, t) => s + Number(t.amount_cents), 0);

  async function load() {
    if (!S.cur || !canSee()) { F.biz = S.cur; F.tx = []; render(); return; }
    F.loading = true; render();
    try {
      const { data, error } = await sb.from('transactions').select('*').eq('business_id', S.cur).order('occurred_on', { ascending: false }).limit(500);
      if (error) throw error;
      F.tx = data || []; F.biz = S.cur; F.loading = false; render();
    } catch (e) { F.loading = false; F.biz = S.cur; fail(e); }
  }
  function view() {
    const cur = me();
    if (!canSee()) return '<div class="card"><p class="sub" style="margin:0">Finance is available to managers, admins and owners.</p></div>';
    const canDelete = ['owner', 'admin'].includes(cur.role);
    if (F.biz !== S.cur && !F.loading) setTimeout(load, 0);
    if (F.loading || F.biz !== S.cur) return '<p class="sub">Loading\u2026</p>';
    const cc = cur.currency, key = F.range === 'all' ? null : mkey(F.range === 'last' ? 1 : 0);
    const list = F.tx.filter(t => !key || String(t.occurred_on).slice(0, 7) === key);
    const own = list.filter(t => t.currency === cc), inc = sum(own, 'income'), exp = sum(own, 'expense'), other = list.length - own.length;
    const btn = (attr, val, label, on) => '<button ' + attr + '="' + val + '" style="flex:1;min-height:44px;border:1px solid var(--ln);background:' + (on ? 'var(--as)' : 'var(--sf)') + ';color:' + (on ? 'var(--ac)' : 'var(--mu)') + '">' + label + '</button>';
    const today = new Date().toLocaleDateString('en-CA');
    const kpi = (l, v) => '<div class="card" style="flex:1;margin:0;padding:12px"><div class="sub" style="margin:0;font-size:13px">' + l + '</div><b>' + esc(money(v, cc)) + '</b></div>';
    return '<div style="display:flex;gap:6px;margin-bottom:10px">' + [['month', 'This month'], ['last', 'Last month'], ['all', 'All time']].map(r => btn('data-fr', r[0], r[1], F.range === r[0])).join('') + '</div>'
      + '<div style="display:flex;gap:8px;margin-bottom:12px">' + kpi('Income', inc) + kpi('Expenses', exp) + kpi('Net', inc - exp) + '</div>'
      + (other ? '<p class="sub">' + other + ' entr' + (other === 1 ? 'y uses' : 'ies use') + ' another currency and ' + (other === 1 ? 'is' : 'are') + ' not in the totals.</p>' : '')
      + '<div class="card"><div style="display:flex;gap:6px;margin-bottom:8px">' + btn('data-fk', 'income', 'Income', F.kind === 'income') + btn('data-fk', 'expense', 'Expense', F.kind === 'expense') + '</div>'
      + '<form class="add" data-form="txn"><input name="desc" placeholder="' + (F.kind === 'income' ? 'Where did it come from?' : 'What was it for?') + '" required maxlength="200" aria-label="Description"><input name="amount" placeholder="Amount" inputmode="decimal" required aria-label="Amount"><select name="cat" aria-label="Category">' + CATS[F.kind].map(c => '<option>' + c + '</option>').join('') + '</select><input name="date" type="date" value="' + today + '" required aria-label="Date"><button class="pri" ' + (S.busy ? 'disabled' : '') + '>Add ' + F.kind + '</button></form></div>'
      + '<div class="card">' + (list.length ? list.map(t => '<div class="row"><div class="t"><b>' + esc(t.description) + '</b><small>' + esc(t.occurred_on) + (t.category ? ' \u00b7 ' + esc(t.category) : '') + '</small></div><b style="color:' + (t.kind === 'income' ? 'var(--ok)' : 'var(--ink)') + '">' + (t.kind === 'income' ? '+' : '\u2212') + esc(money(Number(t.amount_cents), t.currency)) + '</b>' + (canDelete ? '<button class="del" data-fdel="' + esc(t.id) + '" aria-label="Delete ' + esc(t.description) + '">\u00d7</button>' : '') + '</div>').join('') : '<p class="sub" style="margin:0">No entries in this period. Add your first income or expense above.</p>') + '</div>';
  }
  document.addEventListener('submit', e => {
    const f = e.target; if (!f.dataset || f.dataset.form !== 'txn') return;
    e.preventDefault();
    run(async () => {
      const raw = f.elements.amount.value.trim().replace(',', '.');
      if (!/^\d+(\.\d{1,2})?$/.test(raw) || !(parseFloat(raw) > 0)) throw new Error('Enter an amount like 150 or 150.50');
      const row = { business_id: S.cur, kind: F.kind, amount_cents: Math.round(parseFloat(raw) * 100), currency: me().currency, category: f.elements.cat.value, description: f.elements.desc.value.trim(), occurred_on: f.elements.date.value };
      const { error } = await sb.from('transactions').insert(row); if (error) throw error;
      await load();
    });
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.fr) { F.range = b.dataset.fr; render(); }
    else if (b.dataset.fk) { F.kind = b.dataset.fk; render(); }
    else if (b.dataset.fdel) run(async () => { const { error } = await sb.from('transactions').delete().eq('id', b.dataset.fdel); if (error) throw new Error('Could not delete. Only admins and owners can delete money records.'); await load(); });
  });
  NX.mods.push({ id: 'finance', label: 'Finance', view, load });
  render();
})();
/* fix: re-enable buttons after any action finishes */
(function () { const r = run; run = async function (fn) { await r(fn); S.busy = false; render(); }; })();
