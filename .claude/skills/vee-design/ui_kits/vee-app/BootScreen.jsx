/* BootScreen: the animated loading splash shown every time Vee launches.
   Full CRT power-on aesthetic: blueprint grid, drifting phosphor glow,
   scanlines, the frog mark glowing, a boot log that types itself out line by
   line, and a phosphor progress bar. Calls onDone when the sequence finishes.
   Honors prefers-reduced-motion (skips straight to ready + a quick fade). */
(function () {
  if (typeof document === 'undefined' || document.getElementById('vee-boot-css')) return;
  const css = `
@keyframes vee-bs-power   { 0%{opacity:0;transform:scaleY(.004) scaleX(.5);filter:brightness(3);} 7%{opacity:1;transform:scaleY(.02) scaleX(1);} 14%{transform:scaleY(1) scaleX(1);filter:brightness(1.6);} 22%{filter:brightness(1);} 100%{opacity:1;transform:none;filter:none;} }
@keyframes vee-bs-orb     { 0%,100%{transform:translate(0,0) scale(1);opacity:.4;} 50%{transform:translate(26px,-18px) scale(1.1);opacity:.62;} }
@keyframes vee-bs-blink   { 0%,49%{opacity:1;} 50%,100%{opacity:0;} }
@keyframes vee-bs-line    { from{opacity:0;transform:translateX(-6px);} to{opacity:1;transform:none;} }
@keyframes vee-bs-logo    { 0%,100%{filter:drop-shadow(0 0 6px var(--vee-green-glow));} 50%{filter:drop-shadow(0 0 20px var(--vee-green-glow));} }
@keyframes vee-bs-scan    { from{background-position:0 0;} to{background-position:0 6px;} }
@keyframes vee-bs-flicker { 0%,100%{opacity:1;} 92%{opacity:1;} 94%{opacity:.82;} 96%{opacity:1;} 97%{opacity:.9;} }

.vee-bs            { animation: vee-bs-power 1s var(--ease-out) both, vee-bs-flicker 6s linear 1s infinite; }
.vee-bs--exit      { opacity:0; transform:scale(1.015); transition:opacity .5s var(--ease-in-out), transform .5s var(--ease-in-out); }
.vee-bs__orb       { animation: vee-bs-orb 8s var(--ease-in-out) infinite; }
.vee-bs__logo      { animation: vee-bs-logo 2.6s var(--ease-in-out) infinite; }
.vee-bs__cursor    { animation: vee-bs-blink 1.05s step-end infinite; }
.vee-bs__line      { animation: vee-bs-line .34s var(--ease-out) both; }
.vee-bs__scan::before{ content:"";position:absolute;inset:0;pointer-events:none;z-index:5;
  background:repeating-linear-gradient(to bottom,transparent 0,transparent 2px,rgba(0,0,0,.16) 2px,rgba(0,0,0,.16) 3px);
  animation:vee-bs-scan 1s linear infinite;opacity:.45;mix-blend-mode:multiply; }
@media (prefers-reduced-motion: reduce){
  .vee-bs,.vee-bs__orb,.vee-bs__logo,.vee-bs__cursor,.vee-bs__line,.vee-bs__scan::before{ animation:none !important; }
  .vee-bs--exit{ transition:opacity .3s linear; }
}`;
  const el = document.createElement('style');
  el.id = 'vee-boot-css';
  el.textContent = css;
  document.head.appendChild(el);
})();

function BootScreen({ onDone, titleCount = 18 }) {
  const { PlayMark } = window.VeeDesignSystem_330a50;
  const reduce = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const LINES = React.useMemo(() => ([
    { label: 'vee boot --local', dots: '', accent: 'var(--vee-green)', glow: 'var(--vee-green-glow)' },
    { label: 'mounting library.db', dots: ' ............ ', ok: true, accent: 'var(--vee-green)', glow: 'var(--vee-green-glow)' },
    { label: `indexing ${titleCount} titles`, dots: ' ......... ', ok: true, accent: 'var(--vee-green)', glow: 'var(--vee-green-glow)' },
    { label: 'loading media module', dots: ' .......... ', ok: true, module: true, accent: 'var(--vee-green)', glow: 'var(--vee-green-glow)' },
    { label: 'loading games module', dots: ' .......... ', ok: true, module: true, accent: 'var(--vee-azure)', glow: 'var(--vee-azure-glow)' },
    { label: 'calibrating phosphor display', dots: ' ... ', ok: true, accent: 'var(--vee-azure)', glow: 'var(--vee-azure-glow)' },
    { label: 'ready', dots: '', ready: true, accent: 'var(--vee-azure)', glow: 'var(--vee-azure-glow)' },
  ]), [titleCount]);

  const [shown, setShown] = React.useState(reduce ? LINES.length : 0);
  const [pct, setPct] = React.useState(reduce ? 100 : 0);
  const [exiting, setExiting] = React.useState(false);

  React.useEffect(() => {
    let timers = [];
    if (reduce) {
      timers.push(setTimeout(() => setExiting(true), 500));
      timers.push(setTimeout(() => onDone && onDone(), 850));
      return () => timers.forEach(clearTimeout);
    }
    const step = 300;
    LINES.forEach((_, i) => {
      timers.push(setTimeout(() => {
        setShown(i + 1);
        setPct(Math.round(((i + 1) / LINES.length) * 100));
      }, 300 + i * step));
    });
    const total = 300 + LINES.length * step;
    timers.push(setTimeout(() => setExiting(true), total + 520));
    timers.push(setTimeout(() => onDone && onDone(), total + 1040));
    return () => timers.forEach(clearTimeout);
  }, [LINES, onDone, reduce]);

  /* Current phase color: follows the last revealed line, so the splash shifts
     from green (media) to blue (games) as the boot log advances. */
  const cur = LINES[Math.min(shown, LINES.length) - 1] || LINES[0];
  const phaseAccent = (cur && cur.accent) || 'var(--vee-green)';
  const phaseGlow = (cur && cur.glow) || 'var(--vee-green-glow)';
  /* In the games phase, re-tint the green ramp to azure so the logo mark and
     the "VEE_" underscore (both read --vee-green) shift green → blue too. */
  const isGamesPhase = !!(cur && cur.accent === 'var(--vee-azure)');
  const logoRamp = isGamesPhase ? {
    '--vee-green': 'var(--vee-azure)',
    '--vee-green-bright': 'var(--vee-azure-bright)',
    '--vee-green-dim': 'var(--vee-azure-dim)',
    '--vee-green-glow': 'var(--vee-azure-glow)',
  } : {};

  return (
    <div className={`vee-bs vee-bs__scan vee-grid-bg ${exiting ? 'vee-bs--exit' : ''}`}
      style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'grid', placeItems: 'center', overflow: 'hidden', fontFamily: 'var(--font-mono)', background: 'var(--vee-bg)' }}>
      {/* ambient drifting glow */}
      <div className="vee-bs__orb" style={{ position: 'absolute', width: 560, height: 560, borderRadius: '50%', background: `radial-gradient(circle, ${phaseGlow}, transparent 65%)`, filter: 'blur(44px)', pointerEvents: 'none', transition: 'background var(--dur-slow) var(--ease-in-out)' }} />

      <div style={{ position: 'relative', zIndex: 6, width: 440, maxWidth: '88vw', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
        {/* logo lockup: recolors green→blue with the boot phase */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, ...logoRamp, transition: 'color var(--dur-slow) var(--ease-in-out)' }}>
          <span className="vee-bs__logo" style={{ width: 64, height: 64, display: 'grid', placeItems: 'center', background: 'var(--vee-surface-2)', border: '1px solid var(--vee-line-strong)', borderRadius: 'var(--radius-md)' }}>
            <PlayMark size={40} animated />
          </span>
          <span style={{ fontFamily: 'var(--font-pixel)', fontSize: 40, letterSpacing: 'var(--tracking-caps)', color: 'var(--text-strong)', lineHeight: 1 }}>
            VEE<span style={{ color: 'var(--vee-green)', transition: 'color .45s var(--ease-out)' }}>_</span>
          </span>
        </div>

        {/* boot log panel */}
        <div style={{ width: '100%', background: 'color-mix(in srgb, var(--vee-surface-1) 78%, transparent)', border: '1px solid var(--vee-line)', borderRadius: 'var(--radius-md)', padding: '16px 18px', boxShadow: 'var(--shadow-md)' }}>
          <div style={{ fontSize: 12, lineHeight: 1.85, minHeight: 156 }}>
            {LINES.slice(0, shown).map((l, i) => {
              const last = i === shown - 1;
              const ready = l.ready;
              const labelColor = (ready || l.module) ? l.accent : 'var(--text-dim)';
              const promptColor = (ready || l.module) ? l.accent : 'var(--text-faint)';
              return (
                <div key={i} className="vee-bs__line" style={{ display: 'flex', alignItems: 'baseline', color: labelColor }}>
                  <span style={{ color: promptColor, marginRight: 8 }}>{'>'}</span>
                  <span style={{ whiteSpace: 'pre' }}>{l.label}{l.dots}</span>
                  {l.ok && <span style={{ color: l.accent, marginLeft: 'auto', fontWeight: 700 }}>ok</span>}
                  {(last && (ready || shown >= LINES.length)) && <span className="vee-bs__cursor" style={{ color: l.accent }}>_</span>}
                </div>
              );
            })}
          </div>

          {/* phosphor progress bar */}
          <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ flex: 1, height: 4, background: 'var(--vee-surface-3)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${pct}%`, background: phaseAccent, boxShadow: `0 0 10px ${phaseGlow}`, borderRadius: 'var(--radius-full)', transition: 'width .3s var(--ease-out), background-color .45s var(--ease-out), box-shadow .45s var(--ease-out)' }} />
            </div>
            <span style={{ fontSize: 11, color: 'var(--text-dim)', fontVariantNumeric: 'tabular-nums', minWidth: 30, textAlign: 'right' }}>{pct}%</span>
          </div>
        </div>

        <div style={{ fontFamily: 'var(--font-pixel)', fontSize: 9, letterSpacing: 'var(--tracking-caps)', color: pct < 100 ? phaseAccent : 'var(--vee-azure)', textTransform: 'uppercase', transition: 'color var(--dur-med) var(--ease-out)' }}>
          {pct < 100 ? (cur && cur.module ? cur.label : 'Booting local library…') : 'Ready'}
        </div>
      </div>
    </div>
  );
}

window.BootScreen = BootScreen;
