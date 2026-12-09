(function () {
  const { C, nz, load } = NX.ct;
  document.addEventListener('submit', e => {
    const f = e.target; if (!f.dataset || f.dataset.form !== 'content') return;
    e.preventDefault();
    run(async () => {
      const row = { business_id: S.cur, title: f.elements.title.value.trim(), channel: f.elements.channel.value, status: f.elements.status.value, scheduled_on: f.elements.date.value || null, campaign_id: f.elements.camp.value || null, notes: nz(f.elements.notes.value) };
      const { error } = await sb.from('content_items').insert(row); if (error) throw error;
      await load();
    });
  });
  document.addEventListener('change', e => {
    const s = e.target; if (!s.dataset || !s.dataset.ctst) return;
    run(async () => { const { error } = await sb.from('content_items').update({ status: s.value }).eq('id', s.dataset.ctst); if (error) throw error; await load(); });
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.ctf) { C.filter = b.dataset.ctf; render(); }
    else if (b.dataset.ctdel) run(async () => { const { error } = await sb.from('content_items').delete().eq('id', b.dataset.ctdel); if (error) throw new Error('Could not delete. Only managers, admins and owners can delete content.'); await load(); });
  });
})();
