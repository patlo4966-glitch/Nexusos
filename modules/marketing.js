(function () {
  const CH = ['social', 'email', 'ads', 'website', 'event', 'other'], ST = ['idea', 'planned', 'live', 'done'];
  const M = { biz: null, items: [], filter: 'active', loading: false };
  const me = () => S.biz.find(b => b.id === S.cur);
  const money = (c, cur) => { try { return new Intl.NumberFormat(undefined, { style: 'currency', currency: cur }).format(c / 100); } catch (e) { return (c / 100).toFixed(2) + ' ' + cur; } };
  const nz = s => (s && s.trim() ? s.trim() : null);
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const today = () => new Date().toLocaleDateString('en-CA');

  async function load() {
    if (!S.cur) return;
    M.loading = true; render();
    try {
      const { data, error } = await sb.from('campaigns').select('*').eq('business_id', S.cur).order('created_at', { ascending: false }).limit(500);
      if (error) throw error;
      M.items = data || []; M.biz = S.cur; M.loading = false; S.busy = false; render();
    } catch (e) { M.loading = false; M.biz = S.cur; fail(e); }
  }
  NX.mkt = { CH, ST, M, me, money, nz, cap, today, load };
  NX.mods.push({ id: 'marketing', label: 'Marketing', view: () => (NX.mkt.view ? NX.mkt.view() : '<p class="sub">Loading\u2026</p>'), load });
  const s = document.createElement('script'); s.src = 'modules/marketing-view.js'; document.body.appendChild(s);
  render();
})();
