
(function () {
  const D = {
    biz: null,
    loading: false,
    tasks: [],
    deals: [],
    prods: [],
    tx: [],
    log: []
  };

  const me = () => S.biz.find(b => b.id === S.cur);

  const mgr = () => {
    const c = me();
    return !!c && ['owner', 'admin', 'manager'].includes(c.role);
  };

  const adm = () => {
    const c = me();
    return !!c && ['owner', 'admin'].includes(c.role);
  };

  const today = () => new Date().toLocaleDateString('en-CA');

  const monthStart = () => {
    const d = new Date();
    return d.getFullYear() + '-' +
      String(d.getMonth() + 1).padStart(2, '0') + '-01';
  };

  const trendStart = () => {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - 5);

    return d.getFullYear() + '-' +
      String(d.getMonth() + 1).padStart(2, '0') + '-01';
  };

  const none = { data: [] };

  async function load() {
    if (!S.cur || !sb) return;

    D.loading = true;
    render();

    try {
      const b = S.cur;

      const r = await Promise.all([
        sb.from('tasks')
          .select('id,title,status,due_on')
          .eq('business_id', b)
          .neq('status', 'done')
          .limit(500),

        sb.from('deals')
          .select('id,title,stage,value_cents,currency,last_contact_on,created_at,closed_at')
          .eq('business_id', b)
          .limit(500),

        sb.from('products')
          .select('id,name,stock_qty,reorder_level')
          .eq('business_id', b)
          .limit(500),

        mgr()
          ? sb.from('transactions')
              .select('kind,amount_cents,currency,occurred_on')
              .eq('business_id', b)
              .gte('occurred_on', trendStart())
              .limit(2000)
          : none,

        adm()
          ? sb.from('activity_log')
              .select('action,table_name,details,created_at')
              .eq('business_id', b)
              .order('created_at', { ascending: false })
              .limit(8)
          : none
      ]);

      r.forEach(x => {
        if (x.error) throw x.error;
      });

      [
        D.tasks,
        D.deals,
        D.prods,
        D.tx,
        D.log
      ] = r.map(x => x.data || []);

      D.biz = b;
      D.loading = false;
      S.busy = false;
      render();

    } catch (e) {
      D.loading = false;
      D.biz = S.cur;
      fail(e);
    }
  }

  NX.dash = {
    D,
    me,
    mgr,
    adm,
    today,
    monthStart,
    trendStart,
    load
  };

  NX.mods.unshift({
    id: 'dashboard',
    label: 'Dashboard',
    view: () => (
      NX.dash.view
        ? NX.dash.view()
        : '<p class="sub">Loading...</p>'
    ),
    load
  });

  if (NX.tab === 'tasks') NX.tab = 'dashboard';

  const s = document.createElement('script');
  s.src = 'modules/dashboard-view.js';
  document.body.appendChild(s);

  render();
})();

/* sign-up emails return to this site */
(function () {
  if (!sb || !sb.auth) return;
  const o = sb.auth.signUp.bind(sb.auth);

  sb.auth.signUp = function (a) {
    a = a || {};
    a.options = Object.assign(
      { emailRedirectTo: location.origin + location.pathname },
      a.options
    );
    return o(a);
  };
})();

/* more modules */
['settings', 'export'].forEach(n => {
  const s = document.createElement('script');
  s.src = 'modules/' + n + '.js';
  document.body.appendChild(s);
});

/* navigation */
['nav'].forEach(n => {
  const s = document.createElement('script');
  s.src = 'modules/' + n + '.js';
  document.body.appendChild(s);
});
/* content calendar */
['content', 'legal'].forEach(n => { const s = document.createElement('script'); s.src = 'modules/' + n + '.js'; document.body.appendChild(s); });

    
