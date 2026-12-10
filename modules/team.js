(function () {
  const T = { biz: null, list: [], loading: false };
  const me = () => S.biz.find(b => b.id === S.cur);
  const isAdm = () => { const c = me(); return !!c && ['owner', 'admin'].includes(c.role); };
  const cap = s => s[0].toUpperCase() + s.slice(1);

  async function load() {
    if (!S.cur) return;
    if (!isAdm()) { T.biz = S.cur; T.list = []; render(); return; }
    T.loading = true; render();
    try {
      const { data, error } = await sb.rpc('list_members', { p_business: S.cur });
      if (error) throw error;
      T.list = data || []; T.biz = S.cur; T.loading = false; S.busy = false; render();
    } catch (e) { T.loading = false; T.biz = S.cur; fail(e); }
  }
  function view() {
    const cur = me(); if (!cur) return '';
    if (!isAdm()) return '<div class="card"><p class="sub" style="margin:0">Only owners and admins can manage the team. Your role here is ' + esc(cur.role) + '.</p></div>';
    if (T.biz !== S.cur && !T.loading) setTimeout(load, 0);
    if (T.loading || T.biz !== S.cur) return '<p class="sub">Loading\u2026</p>';
    const owner = cur.role === 'owner', roles = owner ? ['admin', 'manager', 'staff'] : ['manager', 'staff'];
    const rows = T.list.map(m => {
      const canEdit = owner && m.role !== 'owner', canRemove = (owner && m.role !== 'owner') || (cur.role === 'admin' && ['manager', 'staff'].includes(m.role));
      return '<div class="card" style="padding:10px 12px"><div style="display:flex;justify-content:space-between;gap:8px"><div class="t" style="min-width:0;word-break:break-word"><b>' + esc(m.full_name || m.email) + '</b><small style="display:block;color:var(--mu)">' + esc(m.email) + '</small></div>' + (canEdit ? '' : '<b style="color:var(--ac)">' + esc(cap(m.role)) + '</b>') + '</div>'
        + (canEdit || canRemove ? '<div style="display:flex;gap:6px;margin-top:8px">' + (canEdit ? '<select data-trole="' + esc(m.user_id) + '" aria-label="Role" style="flex:1">' + ['admin', 'manager', 'staff'].map(r => '<option value="' + r + '"' + (r === m.role ? ' selected' : '') + '>' + cap(r) + '</option>').join('') + '</select>' : '<span style="flex:1"></span>') + (canRemove ? '<button class="del" data-tdel="' + esc(m.user_id) + '" aria-label="Remove ' + esc(m.email) + '">\u00d7</button>' : '') + '</div>' : '') + '</div>';
    }).join('');
    return '<div class="card"><form class="add" data-form="member"><input name="email" type="email" placeholder="Their email (they must have signed up)" required maxlength="200" aria-label="Email"><select name="role" aria-label="Role">' + roles.map(r => '<option value="' + r + '"' + (r === 'staff' ? ' selected' : '') + '>' + cap(r) + '</option>').join('') + '</select><button class="pri" ' + (S.busy ? 'disabled' : '') + '>Add to team</button></form><p class="sub" style="margin:8px 0 0;font-size:12px">Staff see deals, tasks, stock and campaigns but not money. Managers also see Finance. Admins can manage the team.</p></div>' + rows;
  }
  document.addEventListener('submit', e => {
    const f = e.target; if (!f.dataset || f.dataset.form !== 'member') return;
    e.preventDefault();
    run(async () => {
      const { error } = await sb.rpc('add_member', { p_business: S.cur, p_email: f.elements.email.value.trim(), p_role: f.elements.role.value });
      if (error) throw error;
      S.ok = 'Added to the team.'; await load();
    });
  });
  document.addEventListener('change', e => {
    const s = e.target; if (!s.dataset || !s.dataset.trole) return;
    run(async () => { const { error } = await sb.rpc('set_member_role', { p_business: S.cur, p_user: s.dataset.trole, p_role: s.value }); if (error) throw error; S.ok = 'Role updated.'; await load(); });
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !b.dataset.tdel) return;
    if (!confirm('Remove this person from the business? They lose access immediately.')) return;
    run(async () => { const { error } = await sb.rpc('remove_member', { p_business: S.cur, p_user: b.dataset.tdel }); if (error) throw error; S.ok = 'Removed from the team.'; await load(); });
  });
  NX.mods.push({ id: 'team', label: 'Team', view, load });
  render();
})();
