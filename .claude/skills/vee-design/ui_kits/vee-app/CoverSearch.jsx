/* CoverSearch: "crawl the web for cover art" picker.
   Mocks an image crawl: types a query, shows a fake crawl log, then a grid of
   candidate posters. Posters are generated on a <canvas> so a picked result is a
   real data-URL image that flows straight through MediaCard's `cover` prop. */
(function () {
  if (typeof document === 'undefined' || document.getElementById('vee-cover-css')) return;
  const css = `
@keyframes vee-cv-pop { from { opacity:0; transform:translateY(10px) scale(.97); } to { opacity:1; transform:none; } }
@keyframes vee-cv-line { from { opacity:0; transform:translateX(-5px); } to { opacity:1; transform:none; } }
@keyframes vee-cv-sweep { 0% { transform:translateX(-120%); } 100% { transform:translateX(120%); } }
.vee-cv__grid > * { animation: vee-cv-pop .42s var(--ease-out) both; }
.vee-cv__log > div { animation: vee-cv-line .3s var(--ease-out) both; }
.vee-cv__res { position:relative; cursor:pointer; border-radius:var(--radius-md); overflow:hidden; border:1px solid var(--vee-line); background:var(--vee-surface-3); transition:border-color var(--dur-med) var(--ease-out), transform var(--dur-med) var(--ease-out); }
.vee-cv__res:hover { transform:translateY(-3px); border-color:var(--vee-green-dim); box-shadow:var(--shadow-md); }
.vee-cv__res.is-sel { border-color:var(--vee-green); box-shadow:0 0 0 2px var(--vee-green), 0 0 18px var(--vee-green-glow); }
.vee-cv__res img { width:100%; aspect-ratio:2/3; object-fit:cover; display:block; }
.vee-cv__bar { position:relative; height:3px; overflow:hidden; background:var(--vee-surface-3); border-radius:var(--radius-full); }
.vee-cv__bar::after { content:""; position:absolute; inset:0; width:40%; background:linear-gradient(90deg,transparent,var(--vee-green),transparent); animation:vee-cv-sweep 1s var(--ease-in-out) infinite; }
@media (prefers-reduced-motion: reduce) {
  .vee-cv__grid > *, .vee-cv__log > div { animation:none !important; opacity:1 !important; }
  .vee-cv__bar::after { animation:none !important; }
}`;
  const el = document.createElement('style'); el.id = 'vee-cover-css'; el.textContent = css; document.head.appendChild(el);
})();

/* ── deterministic poster generator (canvas → dataURL) ── */
const VEE_HUES = [150, 178, 312, 40, 265, 8, 200, 96];
function veeHash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

function makePoster(title, seed) {
  const W = 360, H = 540;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  const hue = VEE_HUES[seed % VEE_HUES.length];
  const layout = seed % 4;
  const hue2 = (hue + 28) % 360;

  // base gradient
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, `hsl(${hue} 42% 16%)`);
  g.addColorStop(0.55, `hsl(${hue} 30% 9%)`);
  g.addColorStop(1, `hsl(${hue2} 24% 6%)`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  // accent glow blob
  const bx = layout % 2 ? W * 0.7 : W * 0.3, by = layout < 2 ? H * 0.3 : H * 0.7;
  const rg = ctx.createRadialGradient(bx, by, 0, bx, by, W * 0.85);
  rg.addColorStop(0, `hsla(${hue} 80% 55% / .42)`); rg.addColorStop(1, 'hsla(0 0% 0% / 0)');
  ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);

  // geometric motif varies by layout
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.strokeStyle = `hsl(${hue} 70% 60%)`;
  if (layout === 0) { ctx.lineWidth = 2; for (let i = 1; i < 7; i++) { ctx.beginPath(); ctx.arc(W / 2, H * 0.4, i * 34, 0, Math.PI * 2); ctx.globalAlpha = 0.06 + (7 - i) * 0.02; ctx.stroke(); } }
  else if (layout === 1) { ctx.lineWidth = 1.5; ctx.globalAlpha = 0.16; for (let x = -H; x < W; x += 22) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + H, H); ctx.stroke(); } }
  else if (layout === 2) { ctx.globalAlpha = 0.14; ctx.fillStyle = `hsl(${hue} 70% 55%)`; for (let i = 0; i < 5; i++) ctx.fillRect(0, H * (0.12 + i * 0.13), W, 5); }
  else { ctx.globalAlpha = 0.12; ctx.lineWidth = 1; for (let y = 0; y < H; y += 5) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } }
  ctx.restore();

  // bottom scrim
  const sg = ctx.createLinearGradient(0, H * 0.45, 0, H);
  sg.addColorStop(0, 'hsla(0 0% 3% / 0)'); sg.addColorStop(1, 'hsla(0 0% 3% / .9)');
  ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);

  // title
  const words = (title || 'Untitled').toUpperCase().split(/\s+/);
  ctx.fillStyle = 'rgba(255,255,255,.96)';
  ctx.textAlign = 'left';
  let fs = words.length > 2 ? 40 : 50;
  ctx.font = `700 ${fs}px "Space Grotesk", system-ui, sans-serif`;
  // wrap
  const lines = []; let line = '';
  for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > W - 48 && line) { lines.push(line); line = w; } else line = t; }
  if (line) lines.push(line);
  let ly = H - 34 - (lines.length - 1) * (fs + 4);
  for (const l of lines) { ctx.fillText(l, 24, ly); ly += fs + 4; }

  // top accent tag
  ctx.fillStyle = `hsl(${hue} 78% 58%)`;
  ctx.fillRect(24, 26, 30, 4);

  return c.toDataURL('image/jpeg', 0.82);
}

function CoverSearch({ open, title = '', onPick, onClose }) {
  const DS = window.VeeDesignSystem_330a50;
  const { Dialog, Input, Button } = DS;
  const { Icon } = window;
  const [query, setQuery] = React.useState(title);
  const [phase, setPhase] = React.useState('idle'); // idle | crawling | done
  const [results, setResults] = React.useState([]);
  const [sel, setSel] = React.useState(null);
  const [log, setLog] = React.useState([]);
  const timers = React.useRef([]);

  React.useEffect(() => {
    if (open) { setQuery(title); setPhase('idle'); setResults([]); setSel(null); setLog([]); }
    return () => { timers.current.forEach(clearTimeout); timers.current = []; };
  }, [open, title]);

  React.useEffect(() => { if (open && title.trim()) crawl(title); /* auto-run when opened with a title */ }, [open]); // eslint-disable-line

  const SOURCES = ['tmdb.org', 'fanart.tv', 'imdb.com', 'wikimedia.org', 'thetvdb.com', 'rottentomatoes.com'];
  const RES_W = ['1000×1500', '680×1000', '2000×3000', '500×750', '1200×1800'];

  const crawl = (q) => {
    timers.current.forEach(clearTimeout); timers.current = [];
    const term = (q ?? query).trim() || 'cover art';
    setPhase('crawling'); setResults([]); setSel(null);
    const steps = [
      `> crawl --query "${term}" cover poster`,
      '> resolving image hosts ............ 6',
      '> fetching candidates ............. ░░░',
      '> ranking by resolution + match',
    ];
    setLog([]);
    steps.forEach((s, i) => timers.current.push(setTimeout(() => setLog((p) => [...p, s]), 150 + i * 230)));
    const base = veeHash(term);
    const out = Array.from({ length: 12 }, (_, i) => ({
      id: i,
      src: makePoster(term, (base + i * 7) % 997),
      source: SOURCES[(base + i) % SOURCES.length],
      dim: RES_W[(base + i * 3) % RES_W.length],
      match: 99 - i * 3 - ((base >> i) & 3),
    }));
    timers.current.push(setTimeout(() => { setResults(out); setPhase('done'); }, 150 + steps.length * 230 + 240));
  };

  const confirm = (id) => { const r = results.find((x) => x.id === (id != null ? id : sel)); if (r && onPick) onPick(r.src); };

  return (
    <Dialog open={open} onClose={onClose} width={760} title="crawl-covers.sh"
      footer={<>
        <span style={{ marginRight: 'auto', fontSize: 11, color: 'var(--text-dim)' }}>
          {phase === 'done' ? `${results.length} results · ${sel != null ? '1 selected' : 'select a cover'}` : phase === 'crawling' ? 'crawling…' : 'enter a title to search'}
        </span>
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button variant="primary" disabled={sel == null} onClick={() => confirm()} icon={<Icon name="check" size={15} strokeWidth={2.5} />}>[ USE COVER ]</Button>
      </>}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* search row */}
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
          <div style={{ flex: 1 }}>
            <Input label="Search the web for cover art" showPrefix prefix={<Icon name="globe" size={14} />}
              value={query} placeholder="e.g. The Expanse poster"
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') crawl(); }} />
          </div>
          <Button variant="primary" icon={<Icon name="search" size={15} />} onClick={() => crawl()} style={{ height: 38 }}>Crawl</Button>
        </div>

        {/* crawl log */}
        {phase !== 'idle' && (
          <div style={{ background: 'var(--vee-surface-3)', border: '1px solid var(--vee-line)', borderRadius: 'var(--radius-sm)', padding: '12px 14px' }}>
            <div className="vee-cv__log" style={{ fontSize: 11.5, lineHeight: 1.7, color: 'var(--text-dim)' }}>
              {log.map((l, i) => (
                <div key={i} style={{ color: i === log.length - 1 && phase === 'crawling' ? 'var(--vee-green)' : 'var(--text-dim)' }}>{l}</div>
              ))}
            </div>
            {phase === 'crawling' && <div className="vee-cv__bar" style={{ marginTop: 10 }} />}
          </div>
        )}

        {/* idle empty state */}
        {phase === 'idle' && (
          <div style={{ padding: '48px 0', textAlign: 'center', color: 'var(--text-dim)', border: '1px dashed var(--vee-line-strong)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ display: 'flex', justifyContent: 'center', color: 'var(--text-faint)', marginBottom: 10 }}><Icon name="image" size={26} /></div>
            <div style={{ fontFamily: 'var(--font-pixel)', fontSize: 12, letterSpacing: 'var(--tracking-caps)', color: 'var(--text-body)', marginBottom: 6 }}>NO CRAWL YET</div>
            <div style={{ fontSize: 12 }}>Type a title and hit Crawl to pull candidate cover art from the web.</div>
          </div>
        )}

        {/* results grid */}
        {phase !== 'idle' && (
          <div className="vee-cv__grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 12, minHeight: phase === 'crawling' ? 0 : 'auto' }}>
            {(phase === 'crawling' ? Array.from({ length: 12 }) : results).map((r, i) =>
              r ? (
                <figure key={r.id} className={['vee-cv__res', sel === r.id ? 'is-sel' : ''].join(' ')} style={{ margin: 0 }}
                  onClick={() => setSel(r.id)} onDoubleClick={() => confirm(r.id)}>
                  <img src={r.src} alt="" loading="lazy" />
                  {sel === r.id && <span style={{ position: 'absolute', top: 6, right: 6, width: 20, height: 20, display: 'grid', placeItems: 'center', borderRadius: '50%', background: 'var(--vee-green)', color: 'var(--accent-on)' }}><Icon name="check" size={13} strokeWidth={3} /></span>}
                  <figcaption style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '14px 7px 5px', fontSize: 8.5, color: 'var(--text-faint)', display: 'flex', justifyContent: 'space-between', gap: 4, background: 'linear-gradient(transparent, rgba(7,8,10,.9))', pointerEvents: 'none' }}>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.source}</span>
                    <span style={{ flex: 'none', color: r.match > 90 ? 'var(--vee-green)' : 'var(--text-dim)' }}>{r.match}%</span>
                  </figcaption>
                </figure>
              ) : (
                <div key={i} style={{ aspectRatio: '2/3', borderRadius: 'var(--radius-md)', background: 'var(--vee-surface-2)', border: '1px solid var(--vee-line)', opacity: 0.5 }} />
              )
            )}
          </div>
        )}

        {phase === 'done' && (
          <div style={{ fontSize: 11, color: 'var(--text-faint)', display: 'flex', alignItems: 'center', gap: 7 }}>
            <Icon name="zap" size={12} /> Tip: double-click a result to pick it instantly. Results are mock crawl output for this demo.
          </div>
        )}
      </div>
    </Dialog>
  );
}

window.CoverSearch = CoverSearch;
window.veeMakePoster = makePoster;
