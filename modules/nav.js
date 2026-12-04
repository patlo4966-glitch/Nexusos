(function () {
  const ICON = {
    dashboard: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
    sales: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.5 3.2-5.5 6.5-5.5s5.9 2 6.5 5.5"/><path d="M17 5.5a3 3 0 0 1 0 5.8M18.5 14.7c1.8.7 2.8 2.4 3 5.3"/>',
    finance: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    inventory: '<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8M12 13v8"/>',
    tasks: '<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9"/>',
    marketing: '<path d="M3 11v3l12 5V6L3 11z"/><path d="M18 9a4 4 0 0 1 0 6"/>',
    team: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.8-4 3.5-6 7-6s6.2 2 7 6"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
    export: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 20h16"/>',
    more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>'
  };
  const PRIMARY = ['dashboard', 'sales', 'finance', 'inventory'];
  const TAB_BAR = /<div style="display:flex;gap:6px;margin:0 0 12px;overflow-x:auto">[\s\S]*?<\/div>/;
  NX.more = false;
  const st = document.createElement('style');
  st.textContent = 'main{padding-bottom:calc(92px + env(safe-area-inset-bottom,0px)) !important}';
  document.head.appendChild(st);
  const svg = id => '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICON[id] || ICON.more) + '</svg>';
  const all = () => [{ id: 'tasks', label: 'Tasks' }].concat(NX.mods);
  const barBtn = (id, label, on, attr) => '<button ' + attr + ' aria-label="' + esc(label) + '"' + (on ? ' aria-current="page"' : '') + ' style="flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;background:none;border:0;border-radius:12px;min-height:52px;padding:4px 0;font-size:11px;font-weight:' + (on ? 700 : 500) + ';color:var(--' + (on ? 'ac' : 'mu') + ')">' + svg(id) + esc(label) + '</button>';
  const tile = m => '<button data-nxtab="' + esc(m.id) + '" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-height:76px;border:1px solid var(--ln);background:var(--sf);border-radius:16px;font-size:13px;font-weight:600;color:var(--' + (NX.tab === m.id ? 'ac' : 'ink') + ')">' + svg(m.id) + esc(m.label) + '</button>';

  const prev = appView;
  appView = function () {
    const html = prev();
    if (!S.biz.find(b => b.id === S.cur) || !NX.mods.length) return html;
    const prim = PRIMARY.map(id => all().find(m => m.id === id)).filter(Boolean), rest = all().filter(m => !PRIMARY.includes(m.id));
    const inMore = rest.some(m => m.id === NX.tab);
    const nav = '<nav aria-label="Main" style="position:fixed;left:50%;transform:translateX(-50%);bottom:0;width:100%;max-width:720px;z-index:40;display:flex;background:var(--sf);border-top:1px solid var(--ln);padding:6px 4px calc(6px + env(safe-area-inset-bottom,0px))">' + prim.map(m => barBtn(m.id, m.label, NX.tab === m.id && !NX.more, 'data-nxtab="' + esc(m.id) + '"')).join('') + barBtn('more', 'More', inMore || NX.more, 'data-nxmore="toggle"') + '</nav>';
    const sheet = NX.more ? '<div data-nxmore="close" style="position:fixed;inset:0;z-index:30;background:rgba(0,0,0,.55);display:flex;align-items:flex-end"><div style="width:100%;max-width:720px;margin:0 auto;background:var(--bg);border-radius:20px 20px 0 0;padding:16px 16px calc(88px + env(safe-area-inset-bottom,0px));border-top:1px solid var(--ln)"><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">' + rest.map(tile).join('') + '</div></div></div>' : '';
    return html.replace(TAB_BAR, '') + nav + sheet;
  };
  document.addEventListener('click', e => {
    const t = e.target;
    if (t.dataset && t.dataset.nxmore === 'close') { NX.more = false; render(); return; }
    const b = t.closest('button'); if (!b) return;
    if (b.dataset.nxmore === 'toggle') { NX.more = !NX.more; render(); }
    else if (b.dataset.nxtab && NX.more) { NX.more = false; render(); }
  });
  render();
})();
