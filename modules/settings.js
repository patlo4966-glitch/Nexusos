(function () {
  const St = { name: '', country: '', forBiz: null, loaded: false };
  const CUR = ['BWP', 'USD', 'EUR', 'GBP', 'ZAR', 'KES', 'NGN', 'GHS', 'TZS', 'ZMW', 'NAD', 'MWK', 'MZN', 'AUD', 'CAD', 'INR', 'AED', 'SAR', 'CNY', 'JPY'];
  const me = () => S.biz.find(b => b.id === S.cur);
  const isAdm = () => { const c = me(); return !!c && ['owner', 'admin'].includes(c.role); };
  const nz = s => (s && s.trim() ? s.trim() : null);
  const field = (label, inner) => '<label>' + label + '</label>' + inner;

  async function load() {
    if (!S.user) return;
    try {
      const [p, b] = await Promise.all([sb.from('profiles').select('full_name').eq('id', S.user.id).limit(1), sb.from('businesses').select('country').eq('id', S.cur).limit(1)]);
      if (p.error) throw p.error; if (b.error) throw b.error;
      St.name = (p.data && p.data[0] && p.data[0].full_name) || ''; St.country = (b.data && b.data[0] && b.data[0].country) || ''; St.forBiz = S.cur; St.loaded = true; S.busy = false; render();
    } catch (e) { St.loaded = true; St.forBiz = S.cur; fail(e); }
  }
  function view() {
    const cur = me(); if (!cur) return '';
    if (!St.loaded || St.forBiz !== S.cur) { if (!St.loading) { St.loading = true; setTimeout(() => { St.loading = false; load(); }, 0); } return '<p class="sub">Loading\u2026</p>'; }
    const list = CUR.includes(cur.currency) ? CUR : [cur.currency].concat(CUR);
    const btn = '<button class="pri" ' + (S.busy ? 'disabled' : '') + '>';
    const biz = isAdm()
      ? '<form data-form="bizedit">' + field('Business name', '<input name="name" required maxlength="100" value="' + esc(cur.name) + '">') + field('Country', '<input name="country" maxlength="60" value="' + esc(St.country) + '">') + field('Currency', '<select name="currency">' + list.map(c => '<option' + (c === cur.currency ? ' selected' : '') + '>' + esc(c) + '</option>').join('') + '</select>') + '<p class="sub" style="margin:8px 0 0;font-size:12px">Changing the currency affects new entries only. Existing entries keep the currency they were saved in, and totals only add up entries in the current currency.</p>' + btn + 'Save business</button></form>'
      : '<p class="sub" style="margin:0">' + esc(cur.name) + ' \u00b7 ' + esc(cur.currency) + '. Only owners and admins can change business details.</p>';
    return '<div class="card"><h2>Your account</h2><p class="sub" style="margin:0 0 4px">' + esc(S.user.email) + ' \u00b7 ' + esc(cur.role) + '</p><form data-form="profile">' + field('Your name', '<input name="name" maxlength="80" value="' + esc(St.name) + '">') + btn + 'Save name</button></form></div>'
      + '<div class="card"><h2>Business</h2>' + biz + '</div>'
      + '<div class="card"><h2>Change password</h2><form data-form="pw">' + field('New password (at least 8 characters)', '<input name="p1" type="password" required minlength="8" autocomplete="new-password">') + field('Repeat new password', '<input name="p2" type="password" required minlength="8" autocomplete="new-password">') + btn + 'Change password</button></form></div>';
  }
  document.addEventListener('submit', e => {
    const f = e.target, k = f.dataset && f.dataset.form;
    if (k !== 'profile' && k !== 'bizedit' && k !== 'pw') return;
    e.preventDefault();
    run(async () => {
      if (k === 'profile') {
        const { error } = await sb.from('profiles').update({ full_name: f.elements.name.value.trim() }).eq('id', S.user.id); if (error) throw error;
        St.name = f.elements.name.value.trim(); S.ok = 'Name saved.'; S.busy = false; render();
      } else if (k === 'bizedit') {
        const { data, error } = await sb.from('businesses').update({ name: f.elements.name.value.trim(), country: nz(f.elements.country.value), currency: f.elements.currency.value }).eq('id', S.cur).select('id');
        if (error) throw error;
        if (!data || !data.length) throw new Error('You do not have permission to change this business.');
        St.country = f.elements.country.value.trim(); await loadBiz(); S.ok = 'Business saved.'; S.busy = false; render();
      } else {
        if (f.elements.p1.value !== f.elements.p2.value) throw new Error('The two passwords do not match.');
        const { error } = await sb.auth.updateUser({ password: f.elements.p1.value }); if (error) throw error;
        S.ok = 'Password changed.'; S.busy = false; render();
      }
    });
  });
  NX.mods.push({ id: 'settings', label: 'Settings', view, load });
  render();
})();
