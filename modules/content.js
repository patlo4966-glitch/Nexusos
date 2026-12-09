(function () {
  const CH = ['social', 'email', 'ads', 'website', 'event', 'other'], ST = ['idea', 'drafting', 'scheduled', 'published'];
  const C = { biz: null, items: [], camps: [], filter: 'upcoming', loading: false };
  const me = () => S.biz.find(b => b.id === S.cur);
  const nz = s => (s && s.trim() ? s.trim() : null);
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const today = () => new Date().toLocaleDateString('en-CA');

  async function load() {
    if (!S.cur) return;
    C.loading = true; render();
    try {
      const [i, c] = await Promise.all([
        sb.from('content_items').select('*').eq('business_id', S.cur).order('scheduled_on', { ascending: true }).limit(500),
        sb.from('campaigns').select('id,name').eq('business_id', S.cur).order('name').limit(200)
      ]);
      if (i.error) throw i.error; if (c.error) throw c.error;
      C.items = i.data || []; C.camps = c.data || []; C.biz = S.cur; C.loading = false; S.busy = false; render();
    } catch (e) { C.loading = false; C.biz = S.cur; fail(e); }
  }
  NX.ct = { C, ST, CH, me, nz, cap, today, load };
  NX.mods.push({ id: 'content', label: 'Content', view: () => (NX.ct.view ? NX.ct.view() : '<p class="sub">Loading\u2026</p>'), load });
  ['content-view', 'content-actions'].forEach(n => { const s = document.createElement('script'); s.src = 'modules/' + n + '.js'; s.async = false; document.body.appendChild(s); });
  render();
})();
