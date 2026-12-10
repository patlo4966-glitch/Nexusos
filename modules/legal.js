(function () {
  const foot = () => '<p class="sub" style="text-align:center;font-size:12px;margin:18px 0 0">Pilot version \u00b7 <a href="privacy.html" style="color:var(--ac)">Privacy</a> \u00b7 <a href="terms.html" style="color:var(--ac)">Terms</a><br>NexusOS is not certified accounting software.</p>';
  const pa = appView, pu = authView;
  appView = function () { return pa() + foot(); };
  authView = function () { return pu() + foot(); };
  render();
})();
