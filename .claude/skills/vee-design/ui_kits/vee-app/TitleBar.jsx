/* TitleBar: draggable desktop-window chrome (Windows-style, customized) that
   carries the terminal vibe: a `*.sh` path label with a blinking cursor, a faint
   boot-log readout, and custom phosphor min/max/close controls on the right. The
   whole strip is -webkit-app-region: drag (real drag in a Tauri/Electron shell);
   interactive controls opt out with no-drag. Injected CSS gated on reduced-motion. */
(function () {
  if (typeof document === 'undefined' || document.getElementById('vee-titlebar-css')) return;
  const css = `
@keyframes vee-tb-blink { 0%,49% { opacity:1; } 50%,100% { opacity:0; } }
.vee-titlebar { -webkit-app-region: drag; app-region: drag; }
.vee-titlebar button, .vee-titlebar .no-drag { -webkit-app-region: no-drag; app-region: no-drag; }
.vee-tb__cursor { animation: vee-tb-blink 1.05s step-end infinite; }

/* Custom Windows controls: flat terminal buttons with a phosphor top-edge that
   lights up on hover; close goes phosphor-red. */
.vee-tb__win {
  position:relative; width:48px; height:100%; display:grid; place-items:center;
  border:none; background:transparent; color:var(--text-dim); cursor:pointer;
  transition:background var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out);
}
.vee-tb__win::before {
  content:""; position:absolute; top:0; left:0; right:0; height:2px;
  background:var(--vee-green); box-shadow:0 0 8px var(--vee-green-glow);
  transform:scaleX(0); transform-origin:center;
  transition:transform var(--dur-fast) var(--ease-out);
}
.vee-tb__win:hover { background:var(--vee-surface-3); color:var(--vee-green); }
.vee-tb__win:hover::before { transform:scaleX(1); }
.vee-tb__win--close:hover { background:var(--vee-red); color:#1a0808; }
.vee-tb__win--close::before { background:var(--vee-red); box-shadow:0 0 8px rgba(255,107,107,.5); }
@media (prefers-reduced-motion: reduce) { .vee-tb__cursor { animation:none; } .vee-tb__win::before { transition:none; } }`;
  const el = document.createElement('style');
  el.id = 'vee-titlebar-css';
  el.textContent = css;
  document.head.appendChild(el);
})();

/* crisp pixel-style glyphs for the customized window controls */
const WinGlyph = {
  min: <svg width="12" height="12" viewBox="0 0 12 12" shapeRendering="crispEdges"><rect x="1" y="6" width="10" height="1.4" fill="currentColor" /></svg>,
  max: <svg width="12" height="12" viewBox="0 0 12 12" shapeRendering="crispEdges"><rect x="1.5" y="1.5" width="9" height="9" fill="none" stroke="currentColor" strokeWidth="1.4" /><rect x="1.5" y="1.5" width="9" height="2.6" fill="currentColor" /></svg>,
  close: <svg width="12" height="12" viewBox="0 0 12 12"><line x1="2" y1="2" x2="10" y2="10" stroke="currentColor" strokeWidth="1.5" /><line x1="10" y1="2" x2="2" y2="10" stroke="currentColor" strokeWidth="1.5" /></svg>,
};

function TitleBar({ script, boot, domain }) {
  return (
    <div className="vee-titlebar" style={{
      flex: 'none', height: 38, display: 'flex', alignItems: 'center', gap: 12,
      padding: '0 0 0 16px', background: 'var(--vee-surface-2)',
      borderBottom: '1px solid var(--vee-line)', fontFamily: 'var(--font-mono)',
      position: 'relative', zIndex: 20, userSelect: 'none',
    }}>
      {/* terminal path label */}
      <span style={{ display: 'flex', alignItems: 'baseline', gap: 8, fontSize: 11.5 }}>
        <span style={{ color: 'var(--text-dim)' }}>vee</span>
        <span style={{ color: 'var(--text-faint)' }}>·</span>
        <span style={{ color: 'var(--text-body)', letterSpacing: 'var(--tracking-wide)' }}>{script}</span>
        <span className="vee-tb__cursor" style={{ color: 'var(--vee-green)' }}>_</span>
      </span>

      {/* faint boot-log readout: the "reference to code" from the login */}
      <span className="no-drag" style={{ marginLeft: 16, fontSize: 10.5, color: 'var(--text-faint)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--vee-green)', boxShadow: '0 0 6px var(--vee-green-glow)', flex: 'none' }} />
        {boot}
      </span>

      {/* customized Windows window controls */}
      <div style={{ marginLeft: 'auto', display: 'flex', height: '100%' }}>
        <button className="vee-tb__win" aria-label="Minimize" title="Minimize" onClick={(e) => e.preventDefault()}>{WinGlyph.min}</button>
        <button className="vee-tb__win" aria-label="Maximize" title="Maximize" onClick={(e) => e.preventDefault()}>{WinGlyph.max}</button>
        <button className="vee-tb__win vee-tb__win--close" aria-label="Close" title="Close" onClick={(e) => e.preventDefault()}>{WinGlyph.close}</button>
      </div>
    </div>
  );
}

window.TitleBar = TitleBar;
