(function () {
  const { C, ST, CH, me, nz, cap, today, load } = NX.ct;
  const btn = (attr, val, label, on) => '<button ' + attr + '="' + val + '" style="flex:1;min-height:44px;border:1px solid var(--ln);background:' + (on ? 'var(--as)' : 'var(--sf)') + ';color:' + (on ? 'var(--ac)' : 'var(--mu)') + '">' + label + '</button>';
  const kpi = (l, v) => '<div class="card" style="flex:1;margin:0;padding:8px 10px;border-radius:14px"><div class="sub" style="margin:0;font-size:11px">' + l + '</div><b style="font-size:15px">' + v + '</b></div>';
  const day = d => d ? new Date(d + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' }) : 'No date set';

  function card(c, t0) {
    const late = c.status !== 'published' && c.scheduled_on && c.scheduled_on < t0, camp = C.camps.find(x => x.id === c.campaign_id);
    const bits = [cap(c.channel), camp ? 'Campaign: ' + camp.name : ''].filter(Boolean).map(esc).join(' \u00b7 ');
    return '<div class="card" style="padding:10px 12px;margin:0 0 8px"><b>' + esc(c.title) + '</b>' + (late ? ' <small style="color:var(--bad);font-weight:700">Overdue</small>' : '') + '<small style="display:block;color:var(--mu)">' + bits + '</small>' + (c.notes ? '<small style="display:block;color:var(--mu)">' + esc(c.notes) + '</small>' : '')
      + '<div style="display:flex;gap:6px;margin-top:8px"><select data-ctst="' + esc(c.id) + '" aria-label="Status" style="flex:1">' + ST.map(s => '<option value="' + s + '"' + (s === c.status ? ' selected' : '') + '>' + cap(s) + '</option>').join('') + '</select>' + (['owner', 'admin', 'manager'].includes(me().role) ? '<button class="del" data-ctdel="' + esc(c.id) + '" aria-label="Delete ' + esc(c.title) + '">\u00d7</button>' : '') + '</div></div>';
  }
  function view() {
    const cur = me(); if (!cur) return '';
    if (C.biz !== S.cur && !C.loading) setTimeout(load, 0);
    if (C.loading || C.biz !== S.cur) return '<p class="sub">Loading\u2026</p>';
    const t0 = today(), n = s => C.items.filter(c => c.status === s).length;
    const list = C.items.filter(c => C.filter === 'all' || (C.filter === 'upcoming' ? c.status !== 'published' : c.status === 'published')).sort((a, b) => String(a.scheduled_on || '9999').localeCompare(String(b.scheduled_on || '9999')));
    const groups = []; list.forEach(c => { const k = c.scheduled_on || ''; let g = groups[groups.length - 1]; if (!g || g.k !== k) { g = { k, items: [] }; groups.push(g); } g.items.push(c); });
    const form = '<div class="card"><form class="add" data-form="content"><input name="title" placeholder="Post, email or idea" required maxlength="200" aria-label="Title"><select name="channel" aria-label="Channel">' + CH.map(c => '<option value="' + c + '">' + cap(c) + '</option>').join('') + '</select><select name="status" aria-label="Status">' + ST.map(s => '<option value="' + s + '">' + cap(s) + '</option>').join('') + '</select><input name="date" type="date" aria-label="Date (optional)"><select name="camp" aria-label="Campaign (optional)"><option value="">No campaign</option>' + C.camps.map(c => '<option value="' + esc(c.id) + '">' + esc(c.name) + '</option>').join('') + '</select><input name="notes" placeholder="Notes (optional)" maxlength="500" aria-label="Notes"><button class="pri" ' + (S.busy ? 'disabled' : '') + '>Add to calendar</button></form></div>';
    return '<div style="display:flex;gap:8px;margin-bottom:8px">' + kpi('Ideas', String(n('idea'))) + kpi('In progress', String(n('drafting') + n('scheduled'))) + kpi('Published', String(n('published'))) + '</div>' + form
      + '<div style="display:flex;gap:6px;margin:0 0 10px">' + [['upcoming', 'Upcoming'], ['published', 'Published'], ['all', 'All']].map(f => btn('data-ctf', f[0], f[1], C.filter === f[0])).join('') + '</div>'
      + (groups.length ? groups.map(g => '<div class="sub" style="margin:8px 0 4px;font-weight:700;color:' + (g.k && g.k < t0 ? 'var(--bad)' : 'var(--ac)') + '">' + esc(day(g.k)) + (g.k === t0 ? ' \u00b7 Today' : '') + '</div>' + g.items.map(c => card(c, t0)).join('')).join('') : '<div class="card"><p class="sub" style="margin:0">' + (C.items.length ? 'Nothing in this view.' : 'No content planned yet. Add your first post or idea above.') + '</p></div>');
  }
  NX.ct.view = view;
  render();
})();
