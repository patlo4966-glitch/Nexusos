(function () {
  const STAGES = ['lead', 'proposal', 'negotiation', 'lost'];
  const Z = { biz: null, deals: [], custs: [], prods: [], sub: 'deals', filter: 'open', loading: false };
  const me = () => S.biz.find(b => b.id === S.cur);
  const money = (c, cur) => { try { return new Intl.NumberFormat(undefined, { style: 'currency', currency: cur }).format(c / 100); } catch (e) { return (c / 100).toFixed(2) + ' ' + cur; } };
  const isOpen = d => d.stage !== 'won' && d.stage !== 'lost';
  const days = d => Math.max(0, Math.floor((Date.now() - new Date(d + 'T00:00:00').getTime()) / 864e5));
  const nz = s => (s && s.trim() ? s.trim() : null);

  async function load() {
    if (!S.cur) return;
    Z.loading = true; render();
    try {
      const [d, c, p] = await Promise.all([
        sb.from('deals').select('*').eq('business_id', S.cur).order('created_at', { ascending: false }).limit(500),
        sb.from('customers').select('*').eq('business_id', S.cur).order('name').limit(500),
        sb.from('products').select('id,name,stock_qty').eq('business_id', S.cur).order('name').limit(500)
      ]);
      if (d.error) throw d.error; if (c.error) throw c.error; if (p.error) throw p.error;
      Z.deals = d.data || []; Z.custs = c.data || []; Z.prods = p.data || []; Z.biz = S.cur; Z.loading = false; S.busy = false; render();
    } catch (e) { Z.loading = false; Z.biz = S.cur; fail(e); }
  }
  const btn = (attr, val, label, on) => '<button ' + attr + '="' + val + '" style="flex:1;min-height:44px;border:1px solid var(--ln);background:' + (on ? 'var(--as)' : 'var(--sf)') + ';color:' + (on ? 'var(--ac)' : 'var(--mu)') + '">' + label + '</button>';
  const mini = (attr, val, label) => '<button ' + attr + '="' + esc(val) + '" style="min-height:44px;border:1px solid var(--ln);background:var(--as);color:var(--ac);padding:0 12px">' + label + '</button>';
  const U = NX.sales = { Z, STAGES, me, money, isOpen, days, nz, btn, mini, load };
  NX.mods.push({ id: 'sales', label: 'Sales', view: () => (U.view ? U.view() : '<p class="sub">Loading\u2026</p>'), load });
  ['sales-deals', 'sales-view', 'sales-actions'].forEach(n => { const s = document.createElement('script'); s.src = 'modules/' + n + '.js'; s.async = false; document.body.appendChild(s); });
  render();
})();
