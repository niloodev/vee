import React from 'react';

/* Vee brand mark: a frog-shaped play button.
   A rounded arcade-button body (gamer/retro) with a play triangle carved out
   of the negative space (play), two frog eyes on top (frog), phosphor green (Vee).
   Optional idle animation: blink + hop + glow. Built from a pixel grid, theme-driven. */
function buildMark() {
  const G = 'var(--vee-green)', HI = 'var(--vee-green-bright)', SH = 'var(--vee-green-dim)', W = '#eafff3', P = 'var(--vee-black)';
  const base = new Map(), whites = new Map(), lids = [];
  const set = (m, x, y, c) => m.set(x + ',' + y, c);

  // body: rounded square
  const bx0 = 2, bx1 = 15, by0 = 5, by1 = 16;
  const cutCorners = [[bx0, by0], [bx0 + 1, by0], [bx0, by0 + 1], [bx1, by0], [bx1 - 1, by0], [bx1, by0 + 1],
    [bx0, by1], [bx0 + 1, by1], [bx0, by1 - 1], [bx1, by1], [bx1 - 1, by1], [bx1, by1 - 1]];
  const isCorner = (x, y) => cutCorners.some((p) => p[0] === x && p[1] === y);
  const body = new Set();
  for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (!isCorner(x, y)) body.add(x + ',' + y);

  // play triangle cut out of the body (transparent: shows the tile behind)
  const cut = new Set();
  const pax = 12, pby0 = 7, pby1 = 13, pcy = 10, pbx = 6, ph = 3;
  for (let y = pby0; y <= pby1; y++) { const dy = Math.abs(y - pcy); const xEnd = pax - Math.round(((pax - pbx) * dy) / ph); for (let x = pbx; x <= xEnd; x++) cut.add(x + ',' + y); }

  // faceted shading (highlight top + left, dark bottom)
  const cols = {};
  body.forEach((k) => { const [x, y] = k.split(',').map(Number); (cols[x] = cols[x] || [99, -1]); cols[x][0] = Math.min(cols[x][0], y); cols[x][1] = Math.max(cols[x][1], y); });
  body.forEach((k) => { if (cut.has(k)) return; const [x, y] = k.split(',').map(Number); let c = G; if (y === cols[x][1]) c = SH; if (y === cols[x][0] || x === bx0) c = HI; set(base, x, y, c); });

  // two frog eyes on top
  [5, 12].forEach((ex) => {
    const dome = [[ex - 1, 1], [ex, 1], [ex + 1, 1], [ex - 2, 2], [ex - 1, 2], [ex, 2], [ex + 1, 2], [ex + 2, 2],
      [ex - 2, 3], [ex - 1, 3], [ex, 3], [ex + 1, 3], [ex + 2, 3], [ex - 2, 4], [ex - 1, 4], [ex, 4], [ex + 1, 4], [ex + 2, 4]];
    dome.forEach(([x, y]) => set(base, x, y, y <= 1 ? HI : G));
    [[ex - 1, 2], [ex, 2], [ex - 1, 3], [ex, 3]].forEach(([x, y]) => set(whites, x, y, W));
    set(whites, ex, 2, P); set(whites, ex, 3, P);
    [[ex - 2, 2], [ex - 1, 2], [ex, 2], [ex + 1, 2], [ex - 2, 3], [ex - 1, 3], [ex, 3], [ex + 1, 3]].forEach(([x, y]) => lids.push([x, y]));
  });

  return { base, whites, lids };
}

let injected = false;
function injectCSS() {
  if (typeof document === 'undefined' || injected || document.getElementById('vee-mark-css')) { injected = true; return; }
  const el = document.createElement('style');
  el.id = 'vee-mark-css';
  el.textContent = `
@keyframes vee-mark-hop { 0%,72%,100%{transform:translateY(0);} 80%{transform:translateY(-7%);} 88%{transform:translateY(0);} }
@keyframes vee-mark-blink { 0%,92%,100%{opacity:0;} 95%,98%{opacity:1;} }
@keyframes vee-mark-glow { 0%,100%{filter:drop-shadow(0 0 2px var(--vee-green-glow));} 50%{filter:drop-shadow(0 0 8px var(--vee-green-glow));} }
.vee-mark--anim{ animation:vee-mark-hop 3.4s var(--ease-in-out) infinite, vee-mark-glow 2.8s var(--ease-in-out) infinite; transform-origin:center bottom; }
.vee-mark--anim .vee-mark__lid{ animation:vee-mark-blink 4.2s var(--ease-in-out) infinite; }
@media (prefers-reduced-motion: reduce){ .vee-mark--anim{ animation:none; } .vee-mark--anim .vee-mark__lid{ animation:none; } }`;
  document.head.appendChild(el);
  injected = true;
}

/** PlayMark: the Vee frog-play brand mark. Scales to `size` (px); `animated` adds blink + hop + glow. */
export function PlayMark({ size = 32, animated = false, glow = false, className = '', style, ...rest }) {
  injectCSS();
  const { base, whites, lids } = buildMark();
  const rect = (k, c) => { const [x, y] = k.split(',').map(Number); return <rect key={c + k} x={x} y={y} width="1.04" height="1.04" fill={c} />; };
  const rects = [];
  base.forEach((c, k) => rects.push(rect(k, c)));
  whites.forEach((c, k) => rects.push(rect(k, c)));
  return (
    <svg
      width={size} height={size} viewBox="0 0 18 18" shapeRendering="crispEdges"
      className={['vee-mark', animated ? 'vee-mark--anim' : '', className].filter(Boolean).join(' ')}
      style={{ display: 'block', flex: 'none', filter: glow && !animated ? 'drop-shadow(0 0 7px var(--vee-green-glow))' : undefined, ...style }}
      role="img" aria-label="Vee mark"
      {...rest}
    >
      {rects}
      <g className="vee-mark__lid">
        {lids.map(([x, y], i) => <rect key={'l' + i} x={x} y={y} width="1.04" height="1.04" fill="var(--vee-green)" />)}
      </g>
    </svg>
  );
}

if (typeof window !== 'undefined') window.VeePlayMark = PlayMark;
