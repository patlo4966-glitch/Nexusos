(function () {
  const { CH, ST, M, me, money, nz, cap, today, load } = NX.mkt;
  const btn = (attr, val, label, on) => '<button ' + attr + '="' + val + '" style="flex:1;min-height:44px;border:1px solid var(--ln);background:' + (on ? 'var(--as)' : 'var(--sf)') + ';color:' + (on ? 'var(--ac)' : 'var(--mu)') + '">' + label + '</button>';
  const kpi = (l, v) => '<div class="card" style="flex:1;margin:0;padding:12px"><div class="sub" style="margin:0;font-size:13px">' + l + '</div><b>' + v + '</b></div>';

  function view() {
    const cur = me(); if (!cur) return '';
    if (M.biz !== S.cur && !M.loading) setTimeout(load, 0);
    if (M.loading || M.biz !== S.cur) return '<p class="sub">Loading\u2026</p>';
    const n = s => M.items.filter(c => c.status === s).length, t0 = today();
    const active = M.items.filter(c => c.status !== 'done');
    const budget = active.filter(c => c.currency === cur.currency).reduce((s, c) => s + Number(c.budget_cents), 0);
    const list = M.items.filter(c => M.filter === 'all' || (M.filter === 'active' ? c.status !== 'done' : c.status === 'done')).sort((a, b) => String(a.starts_on || '9999').localeCompare(String(b.starts_on || '9999')));
    const form = '<div class="card"><form class="add" data-form="camp"><input name="name" placeholder="Campaign or content idea" required maxlength="120" aria-label="Campaign name"><select name="channel" aria-label="Channel">' + CH.map(c => '<option value="' + c + '">' + cap(c) + '</option>').join('') + '</select><select name="status" aria-label="Status">' + ST.map(s => '<option value="' + s + '">' + cap(s) + '</option>').join('') + '</select><input name="start" type="date" aria-label="Start date (optional)"><input name="budget" placeholder="Budget (optional)" inputmode="decimal" aria-label="Budget"><input name="goal" placeholder="Goal (optional)" maxlength="200" aria-label="Goal"><button class="pri" ' + (S.busy ? 'disabled' : '') + '>Add campaign</button></form></div>';
    const rows = list.map(c => {
      const late = (c.status === 'idea' || c.status === 'planned') && c.starts_on && c.starts_on < t0;
      const bits = [cap(c.channel), c.starts_on ? (late ? 'Start date passed: ' : 'Starts ') + c.starts_on : 'No date', Number(c.budget_cents) ? money(Number(c.budget_cents), c.currency) : ''].filter(Boolean).map(esc).join(' \u00b7 ');
      const canDelete = ['owner', 'admin', 'manager'].includes(cur.role);
      return '<div class="card"><b>' + esc(c.name) + '</b><small style="display:block;color:' + (late ? 'var(--bad)' : 'var(--mu)') + '">' + bits + '</small>' + (c.goal ? '<small style="display:block;color:var(--mu)">Goal: ' + esc(c.goal) + '</small>' : '') + '<div style="display:flex;gap:6px;margin-top:8px"><select data-mst="' + esc(c.id) + '" aria-label="Status" style="flex:1">' + ST.map(s => '<option value="' + s + '"' + (s === c.status ? ' selected' : '') + '>' + cap(s) + '</option>').join('') + '</select>' + (canDelete ? '<button class="del" data-mdel="' + esc(c.id) + '" aria-label="Delete ' + esc(c.name) + '">\u00d7</button>' : '') + '</div></div>';
    }).join('');
    return '<div style="display:flex;gap:8px;margin-bottom:12px">' + kpi('Live', String(n('live'))) + kpi('Planned', String(n('planned'))) + kpi('Ideas', String(n('idea'))) + '</div>'
      + '<p class="sub">Budget in active campaigns: ' + esc(money(budget, cur.currency)) + '</p>' + form
      + '<div style="display:flex;gap:6px;margin:0 0 10px">' + [['active', 'Active'], ['done', 'Done'], ['all', 'All']].map(f => btn('data-mf', f[0], f[1] + ' (' + (f[0] === 'all' ? M.items.length : f[0] === 'done' ? n('done') : active.length) + ')', M.filter === f[0])).join('') + '</div>'
      + (rows || '<div class="card"><p class="sub" style="margin:0">' + (M.items.length ? 'Nothing in this view.' : 'No campaigns yet. Add your first idea above.') + '</p></div>');
  }
  document.addEventListener('submit', e => {
    const f = e.target; if (!f.dataset || f.dataset.form !== 'camp') return;
    e.preventDefault();
    run(async () => {
      const raw = f.elements.budget.value.trim().replace(',', '.');
      if (raw && !/^\d+(\.\d{1,2})?$/.test(raw)) throw new Error('Enter a budget like 500 or 500.50, or leave it empty.');
      const row = { business_id: S.cur, name: f.elements.name.value.trim(), channel: f.elements.channel.value, status: f.elements.status.value, goal: nz(f.elements.goal.value), budget_cents: raw ? Math.round(parseFloat(raw) * 100) : 0, currency: me().currency, starts_on: f.elements.start.value || null };
      const { error } = await sb.from('campaigns').insert(row); if (error) throw error;
      await load();
    });
  });
  document.addEventListener('change', e => {
    const s = e.target; if (!s.dataset || !s.dataset.mst) return;
    run(async () => { const { error } = await sb.from('campaigns').update({ status: s.value }).eq('id', s.dataset.mst); if (error) throw error; await load(); });
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.mf) { M.filter = b.dataset.mf; render(); }
    else if (b.dataset.mdel) run(async () => { const { error } = await sb.from('campaigns').delete().eq('id', b.dataset.mdel); if (error) throw new Error('Could not delete. Only managers, admins and owners can delete campaigns.'); await load(); });
  });
  NX.mkt.view = view;
  render();
})();
