/* @ds-bundle: {"format":3,"namespace":"VeeDesignSystem_330a50","components":[{"name":"PlayMark","sourcePath":"components/brand/PlayMark.jsx"},{"name":"Badge","sourcePath":"components/core/Badge.jsx"},{"name":"Button","sourcePath":"components/core/Button.jsx"},{"name":"IconButton","sourcePath":"components/core/IconButton.jsx"},{"name":"Tag","sourcePath":"components/core/Tag.jsx"},{"name":"Dialog","sourcePath":"components/feedback/Dialog.jsx"},{"name":"Input","sourcePath":"components/forms/Input.jsx"},{"name":"Select","sourcePath":"components/forms/Select.jsx"},{"name":"Switch","sourcePath":"components/forms/Switch.jsx"},{"name":"Textarea","sourcePath":"components/forms/Textarea.jsx"},{"name":"GameCard","sourcePath":"components/media/GameCard.jsx"},{"name":"MediaCard","sourcePath":"components/media/MediaCard.jsx"},{"name":"ProgressBar","sourcePath":"components/media/ProgressBar.jsx"},{"name":"Rating","sourcePath":"components/media/Rating.jsx"},{"name":"StatBlock","sourcePath":"components/media/StatBlock.jsx"}],"sourceHashes":{"components/brand/PlayMark.jsx":"e18773598bd1","components/core/Badge.jsx":"e27f717cb0d8","components/core/Button.jsx":"3f17cfa80028","components/core/IconButton.jsx":"77dbf1d93bce","components/core/Tag.jsx":"d02332e489df","components/feedback/Dialog.jsx":"6f17a6035879","components/forms/Input.jsx":"78b5595d382f","components/forms/Select.jsx":"8463dac870bc","components/forms/Switch.jsx":"9abdd4563100","components/forms/Textarea.jsx":"f38bc3ae283f","components/media/GameCard.jsx":"cc96f27274f7","components/media/MediaCard.jsx":"41d46ea1499a","components/media/ProgressBar.jsx":"77e2feb07213","components/media/Rating.jsx":"ec0ab5d309cf","components/media/StatBlock.jsx":"c1acf3e51863","ui_kits/vee-app/BootScreen.jsx":"e974333efd24","ui_kits/vee-app/ContentModal.jsx":"c275d842334e","ui_kits/vee-app/CoverSearch.jsx":"6a52a2adcad1","ui_kits/vee-app/DetailScreen.jsx":"1b8dff414ec8","ui_kits/vee-app/Icons.jsx":"1dcec512627b","ui_kits/vee-app/LibraryScreen.jsx":"4ed95dd464fe","ui_kits/vee-app/SettingsModal.jsx":"5a1d3a1f856d","ui_kits/vee-app/Sidebar.jsx":"26019675e297","ui_kits/vee-app/TagInput.jsx":"b92587ea2843","ui_kits/vee-app/TitleBar.jsx":"985948160536","ui_kits/vee-app/WelcomeModal.jsx":"b0971ed620f4","ui_kits/vee-app/data.js":"9d2d42049086"},"inlinedExternals":[],"unexposedExports":[]} */

(() => {

const __ds_ns = (window.VeeDesignSystem_330a50 = window.VeeDesignSystem_330a50 || {});

const __ds_scope = {};

(__ds_ns.__errors = __ds_ns.__errors || []);

// components/brand/PlayMark.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/* Vee brand mark: a frog-shaped play button.
   A rounded arcade-button body (gamer/retro) with a play triangle carved out
   of the negative space (play), two frog eyes on top (frog), phosphor green (Vee).
   Optional idle animation: blink + hop + glow. Built from a pixel grid, theme-driven. */
function buildMark() {
  const G = 'var(--vee-green)',
    HI = 'var(--vee-green-bright)',
    SH = 'var(--vee-green-dim)',
    W = '#eafff3',
    P = 'var(--vee-black)';
  const base = new Map(),
    whites = new Map(),
    lids = [];
  const set = (m, x, y, c) => m.set(x + ',' + y, c);

  // body: rounded square
  const bx0 = 2,
    bx1 = 15,
    by0 = 5,
    by1 = 16;
  const cutCorners = [[bx0, by0], [bx0 + 1, by0], [bx0, by0 + 1], [bx1, by0], [bx1 - 1, by0], [bx1, by0 + 1], [bx0, by1], [bx0 + 1, by1], [bx0, by1 - 1], [bx1, by1], [bx1 - 1, by1], [bx1, by1 - 1]];
  const isCorner = (x, y) => cutCorners.some(p => p[0] === x && p[1] === y);
  const body = new Set();
  for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (!isCorner(x, y)) body.add(x + ',' + y);

  // play triangle cut out of the body (transparent: shows the tile behind)
  const cut = new Set();
  const pax = 12,
    pby0 = 7,
    pby1 = 13,
    pcy = 10,
    pbx = 6,
    ph = 3;
  for (let y = pby0; y <= pby1; y++) {
    const dy = Math.abs(y - pcy);
    const xEnd = pax - Math.round((pax - pbx) * dy / ph);
    for (let x = pbx; x <= xEnd; x++) cut.add(x + ',' + y);
  }

  // faceted shading (highlight top + left, dark bottom)
  const cols = {};
  body.forEach(k => {
    const [x, y] = k.split(',').map(Number);
    cols[x] = cols[x] || [99, -1];
    cols[x][0] = Math.min(cols[x][0], y);
    cols[x][1] = Math.max(cols[x][1], y);
  });
  body.forEach(k => {
    if (cut.has(k)) return;
    const [x, y] = k.split(',').map(Number);
    let c = G;
    if (y === cols[x][1]) c = SH;
    if (y === cols[x][0] || x === bx0) c = HI;
    set(base, x, y, c);
  });

  // two frog eyes on top
  [5, 12].forEach(ex => {
    const dome = [[ex - 1, 1], [ex, 1], [ex + 1, 1], [ex - 2, 2], [ex - 1, 2], [ex, 2], [ex + 1, 2], [ex + 2, 2], [ex - 2, 3], [ex - 1, 3], [ex, 3], [ex + 1, 3], [ex + 2, 3], [ex - 2, 4], [ex - 1, 4], [ex, 4], [ex + 1, 4], [ex + 2, 4]];
    dome.forEach(([x, y]) => set(base, x, y, y <= 1 ? HI : G));
    [[ex - 1, 2], [ex, 2], [ex - 1, 3], [ex, 3]].forEach(([x, y]) => set(whites, x, y, W));
    set(whites, ex, 2, P);
    set(whites, ex, 3, P);
    [[ex - 2, 2], [ex - 1, 2], [ex, 2], [ex + 1, 2], [ex - 2, 3], [ex - 1, 3], [ex, 3], [ex + 1, 3]].forEach(([x, y]) => lids.push([x, y]));
  });
  return {
    base,
    whites,
    lids
  };
}
let injected = false;
function injectCSS() {
  if (typeof document === 'undefined' || injected || document.getElementById('vee-mark-css')) {
    injected = true;
    return;
  }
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
function PlayMark({
  size = 32,
  animated = false,
  glow = false,
  className = '',
  style,
  ...rest
}) {
  injectCSS();
  const {
    base,
    whites,
    lids
  } = buildMark();
  const rect = (k, c) => {
    const [x, y] = k.split(',').map(Number);
    return /*#__PURE__*/React.createElement("rect", {
      key: c + k,
      x: x,
      y: y,
      width: "1.04",
      height: "1.04",
      fill: c
    });
  };
  const rects = [];
  base.forEach((c, k) => rects.push(rect(k, c)));
  whites.forEach((c, k) => rects.push(rect(k, c)));
  return /*#__PURE__*/React.createElement("svg", _extends({
    width: size,
    height: size,
    viewBox: "0 0 18 18",
    shapeRendering: "crispEdges",
    className: ['vee-mark', animated ? 'vee-mark--anim' : '', className].filter(Boolean).join(' '),
    style: {
      display: 'block',
      flex: 'none',
      filter: glow && !animated ? 'drop-shadow(0 0 7px var(--vee-green-glow))' : undefined,
      ...style
    },
    role: "img",
    "aria-label": "Vee mark"
  }, rest), rects, /*#__PURE__*/React.createElement("g", {
    className: "vee-mark__lid"
  }, lids.map(([x, y], i) => /*#__PURE__*/React.createElement("rect", {
    key: 'l' + i,
    x: x,
    y: y,
    width: "1.04",
    height: "1.04",
    fill: "var(--vee-green)"
  }))));
}
if (typeof window !== 'undefined') window.VeePlayMark = PlayMark;
Object.assign(__ds_scope, { PlayMark });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/brand/PlayMark.jsx", error: String((e && e.message) || e) }); }

// components/core/Badge.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const CSS = `
.vee-badge{
  display:inline-flex;align-items:center;gap:6px;
  font-family:var(--font-mono);font-weight:700;font-size:11px;
  letter-spacing:var(--tracking-caps);text-transform:uppercase;
  padding:5px 10px;border-radius:var(--radius-sm);border:1px solid;
  background:var(--vee-surface-1);line-height:1;white-space:nowrap;
}
.vee-badge__dot{ width:7px;height:7px;border-radius:50%;flex:none; }
.vee-badge--solid{ border-color:transparent; }
`;
if (typeof document !== 'undefined' && !document.getElementById('vee-badge-css')) {
  const el = document.createElement('style');
  el.id = 'vee-badge-css';
  el.textContent = CSS;
  document.head.appendChild(el);
}
const STATUS = {
  watching: {
    fg: 'var(--vee-green)',
    br: 'var(--vee-green-dim)',
    label: 'Watching'
  },
  completed: {
    fg: 'var(--vee-cyan)',
    br: '#2c5e70',
    label: 'Completed'
  },
  backlog: {
    fg: 'var(--vee-amber)',
    br: '#7a6328',
    label: 'Backlog'
  },
  dropped: {
    fg: 'var(--vee-red)',
    br: '#7a3535',
    label: 'Dropped'
  },
  installed: {
    fg: 'var(--vee-green)',
    br: 'var(--vee-green-dim)',
    label: 'Installed'
  },
  archived: {
    fg: 'var(--vee-fg-muted)',
    br: 'var(--vee-line-strong)',
    label: 'Archived'
  }
};

/** Status / state badge. Pass `status` for a media state, or set colors via `color`. */
function Badge({
  status,
  color,
  dot = true,
  solid = false,
  children,
  className = '',
  style,
  ...rest
}) {
  const s = status ? STATUS[status] : null;
  const fg = color || (s ? s.fg : 'var(--text-body)');
  const br = s ? s.br : 'var(--vee-line-strong)';
  const cls = ['vee-badge', solid ? 'vee-badge--solid' : '', className].filter(Boolean).join(' ');
  const finalStyle = solid ? {
    background: fg,
    color: 'var(--accent-on)',
    ...style
  } : {
    color: fg,
    borderColor: br,
    ...style
  };
  return /*#__PURE__*/React.createElement("span", _extends({
    className: cls,
    style: finalStyle
  }, rest), dot && !solid && /*#__PURE__*/React.createElement("span", {
    className: "vee-badge__dot",
    style: {
      background: fg
    }
  }), children || (s ? s.label : null));
}
Object.assign(__ds_scope, { Badge });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Badge.jsx", error: String((e && e.message) || e) }); }

// components/core/Button.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/* Inject component CSS once so we get real :hover / :active / :focus states
   while keeping every value tied to the design-system custom properties. */
const CSS = `
.vee-btn{
  font-family:var(--font-mono);font-weight:700;letter-spacing:var(--tracking-wide);
  display:inline-flex;align-items:center;justify-content:center;gap:8px;
  border:1px solid transparent;border-radius:var(--radius-sm);cursor:pointer;
  white-space:nowrap;transition:background var(--dur-fast) var(--ease-out),
  border-color var(--dur-fast) var(--ease-out),transform var(--dur-fast) var(--ease-out),
  box-shadow var(--dur-fast) var(--ease-out),color var(--dur-fast) var(--ease-out);
  user-select:none;line-height:1;
}
.vee-btn:active{ transform:translateY(1px); }
.vee-btn:focus-visible{ outline:none;box-shadow:var(--focus-ring); }
.vee-btn[disabled]{ opacity:.42;cursor:not-allowed;transform:none; }

.vee-btn--primary{ background:var(--vee-green);color:var(--accent-on);border-color:var(--vee-green); }
.vee-btn--primary:hover:not([disabled]){ background:var(--vee-green-bright);border-color:var(--vee-green-bright);box-shadow:0 0 16px var(--vee-green-glow); }

.vee-btn--secondary{ background:var(--vee-surface-2);color:var(--text-strong);border-color:var(--vee-line-strong); }
.vee-btn--secondary:hover:not([disabled]){ background:var(--vee-surface-3);border-color:var(--vee-fg-dim); }

.vee-btn--ghost{ background:transparent;color:var(--text-body);border-color:transparent; }
.vee-btn--ghost:hover:not([disabled]){ background:var(--vee-surface-2);color:var(--text-strong); }

.vee-btn--danger{ background:transparent;color:var(--vee-red);border-color:#7a3535; }
.vee-btn--danger:hover:not([disabled]){ background:rgba(255,107,107,.12);border-color:var(--vee-red); }

.vee-btn--sm{ padding:6px 12px;font-size:12px; }
.vee-btn--md{ padding:9px 16px;font-size:13px; }
.vee-btn--lg{ padding:12px 22px;font-size:14px; }
.vee-btn--block{ width:100%; }
.vee-btn__ico{ display:inline-flex;font-size:1.05em;line-height:0; }
`;
if (typeof document !== 'undefined' && !document.getElementById('vee-btn-css')) {
  const el = document.createElement('style');
  el.id = 'vee-btn-css';
  el.textContent = CSS;
  document.head.appendChild(el);
}

/**
 * Vee primary action button. Terminal-styled, four variants, three sizes.
 */
function Button({
  variant = 'primary',
  size = 'md',
  icon = null,
  iconRight = null,
  block = false,
  disabled = false,
  children,
  className = '',
  ...rest
}) {
  const cls = ['vee-btn', `vee-btn--${variant}`, `vee-btn--${size}`, block ? 'vee-btn--block' : '', className].filter(Boolean).join(' ');
  return /*#__PURE__*/React.createElement("button", _extends({
    className: cls,
    disabled: disabled
  }, rest), icon && /*#__PURE__*/React.createElement("span", {
    className: "vee-btn__ico"
  }, icon), children, iconRight && /*#__PURE__*/React.createElement("span", {
    className: "vee-btn__ico"
  }, iconRight));
}
Object.assign(__ds_scope, { Button });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Button.jsx", error: String((e && e.message) || e) }); }

// components/core/IconButton.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const CSS = `
.vee-iconbtn{
  display:inline-flex;align-items:center;justify-content:center;
  background:transparent;border:1px solid transparent;border-radius:var(--radius-sm);
  color:var(--text-body);cursor:pointer;line-height:0;
  transition:background var(--dur-fast) var(--ease-out),color var(--dur-fast) var(--ease-out),
  border-color var(--dur-fast) var(--ease-out),transform var(--dur-fast) var(--ease-out);
}
.vee-iconbtn:hover:not([disabled]){ background:var(--vee-surface-2);color:var(--text-strong); }
.vee-iconbtn:active:not([disabled]){ transform:translateY(1px); }
.vee-iconbtn:focus-visible{ outline:none;box-shadow:var(--focus-ring); }
.vee-iconbtn[disabled]{ opacity:.4;cursor:not-allowed; }
.vee-iconbtn--bordered{ border-color:var(--vee-line-strong);background:var(--vee-surface-1); }
.vee-iconbtn--active{ color:var(--vee-green);background:var(--vee-green-deep); }
.vee-iconbtn--sm{ width:28px;height:28px;font-size:15px; }
.vee-iconbtn--md{ width:34px;height:34px;font-size:17px; }
.vee-iconbtn--lg{ width:42px;height:42px;font-size:20px; }
`;
if (typeof document !== 'undefined' && !document.getElementById('vee-iconbtn-css')) {
  const el = document.createElement('style');
  el.id = 'vee-iconbtn-css';
  el.textContent = CSS;
  document.head.appendChild(el);
}

/** Square icon-only button for toolbars and card actions. */
function IconButton({
  size = 'md',
  bordered = false,
  active = false,
  disabled = false,
  children,
  className = '',
  ...rest
}) {
  const cls = ['vee-iconbtn', `vee-iconbtn--${size}`, bordered ? 'vee-iconbtn--bordered' : '', active ? 'vee-iconbtn--active' : '', className].filter(Boolean).join(' ');
  return /*#__PURE__*/React.createElement("button", _extends({
    className: cls,
    disabled: disabled
  }, rest), children);
}
Object.assign(__ds_scope, { IconButton });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/IconButton.jsx", error: String((e && e.message) || e) }); }

// components/core/Tag.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const CSS = `
.vee-tag{
  display:inline-flex;align-items:center;gap:6px;
  font-family:var(--font-mono);font-size:12px;color:var(--text-body);
  padding:4px 9px;border-radius:var(--radius-sm);
  border:1px solid var(--vee-line);background:var(--vee-surface-2);
  line-height:1;white-space:nowrap;
}
.vee-tag--type{ color:var(--vee-green); }
.vee-tag__x{ cursor:pointer;color:var(--text-dim);font-size:13px;line-height:0; }
.vee-tag__x:hover{ color:var(--vee-red); }
`;
if (typeof document !== 'undefined' && !document.getElementById('vee-tag-css')) {
  const el = document.createElement('style');
  el.id = 'vee-tag-css';
  el.textContent = CSS;
  document.head.appendChild(el);
}

/** Low-key metadata tag (genre, media type, label). Optional removable affordance. */
function Tag({
  accent = false,
  onRemove,
  children,
  className = '',
  ...rest
}) {
  const cls = ['vee-tag', accent ? 'vee-tag--type' : '', className].filter(Boolean).join(' ');
  return /*#__PURE__*/React.createElement("span", _extends({
    className: cls
  }, rest), children, onRemove && /*#__PURE__*/React.createElement("span", {
    className: "vee-tag__x",
    onClick: onRemove,
    role: "button",
    "aria-label": "Remove"
  }, "\xD7"));
}
Object.assign(__ds_scope, { Tag });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Tag.jsx", error: String((e && e.message) || e) }); }

// components/feedback/Dialog.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const CSS = `
@keyframes vee-dlg-in { from { opacity:0; transform:translateY(8px) scale(.985); } to { opacity:1; transform:none; } }
@keyframes vee-ov-in { from { opacity:0; } to { opacity:1; } }
.vee-overlay{
  position:fixed;inset:0;z-index:120;display:grid;place-items:center;padding:24px;
  background:color-mix(in srgb, var(--vee-black) 74%, transparent);
  backdrop-filter:blur(6px);animation:vee-ov-in var(--dur-med) var(--ease-out);
  font-family:var(--font-mono);
}
.vee-dialog{
  display:flex;flex-direction:column;width:100%;max-width:92vw;max-height:88vh;
  background:var(--vee-surface-1);border:1px solid var(--vee-line-strong);
  border-radius:var(--radius-lg);box-shadow:var(--shadow-lg);overflow:hidden;
  animation:vee-dlg-in var(--dur-med) var(--ease-out);
}
.vee-dialog__bar{
  display:flex;align-items:center;gap:10px;padding:11px 14px;flex:none;
  background:var(--vee-surface-2);border-bottom:1px solid var(--vee-line);
}
.vee-dialog__lights{ display:flex;gap:6px; }
.vee-dialog__lights i{ width:9px;height:9px;border-radius:50%;display:block; }
.vee-dialog__title{ font-size:12px;color:var(--text-body);letter-spacing:var(--tracking-wide); }
.vee-dialog__title b{ color:var(--vee-green);font-weight:400; }
.vee-dialog__body{ padding:22px 24px;overflow-y:auto; }
.vee-dialog__footer{
  display:flex;align-items:center;justify-content:flex-end;gap:10px;flex:none;
  padding:14px 20px;border-top:1px solid var(--vee-line);background:var(--vee-surface-1);
}
`;
if (typeof document !== 'undefined' && !document.getElementById('vee-dialog-css')) {
  const el = document.createElement('style');
  el.id = 'vee-dialog-css';
  el.textContent = CSS;
  document.head.appendChild(el);
}

/** Terminal-window modal dialog. Renders nothing when `open` is false. */
function Dialog({
  open,
  onClose,
  title = 'window.sh',
  footer,
  width = 540,
  children,
  className = '',
  ...rest
}) {
  React.useEffect(() => {
    if (!open) return;
    const onKey = e => {
      if (e.key === 'Escape' && onClose) onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return /*#__PURE__*/React.createElement("div", {
    className: "vee-overlay",
    onMouseDown: e => {
      if (e.target === e.currentTarget && onClose) onClose();
    }
  }, /*#__PURE__*/React.createElement("div", _extends({
    className: ['vee-dialog', className].filter(Boolean).join(' '),
    style: {
      width
    },
    role: "dialog",
    "aria-modal": "true"
  }, rest), /*#__PURE__*/React.createElement("div", {
    className: "vee-dialog__bar"
  }, /*#__PURE__*/React.createElement("span", {
    className: "vee-dialog__lights"
  }, /*#__PURE__*/React.createElement("i", {
    style: {
      background: 'var(--vee-red)'
    }
  }), /*#__PURE__*/React.createElement("i", {
    style: {
      background: 'var(--vee-amber)'
    }
  }), /*#__PURE__*/React.createElement("i", {
    style: {
      background: 'var(--vee-green)'
    }
  })), /*#__PURE__*/React.createElement("span", {
    className: "vee-dialog__title"
  }, "vee: ", /*#__PURE__*/React.createElement("b", null, title)), /*#__PURE__*/React.createElement("span", {
    style: {
      marginLeft: 'auto'
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.IconButton, {
    size: "sm",
    "aria-label": "Close",
    onClick: onClose
  }, "\u2715"))), /*#__PURE__*/React.createElement("div", {
    className: "vee-dialog__body"
  }, children), footer && /*#__PURE__*/React.createElement("div", {
    className: "vee-dialog__footer"
  }, footer)));
}
Object.assign(__ds_scope, { Dialog });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/feedback/Dialog.jsx", error: String((e && e.message) || e) }); }

// components/forms/Input.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const CSS = `
.vee-field{ display:flex;flex-direction:column;gap:6px;font-family:var(--font-mono); }
.vee-field__label{ font-size:11px;letter-spacing:var(--tracking-caps);text-transform:uppercase;color:var(--text-dim); }
.vee-field__label .req{ color:var(--vee-green); }
.vee-input{
  display:flex;align-items:center;gap:8px;
  background:var(--vee-surface-3);border:1px solid var(--vee-line);
  border-radius:var(--radius-sm);padding:0 11px;
  transition:border-color var(--dur-fast) var(--ease-out),box-shadow var(--dur-fast) var(--ease-out);
}
.vee-input:focus-within{ border-color:var(--vee-green-dim);box-shadow:0 0 0 3px var(--vee-green-glow); }
.vee-input--invalid{ border-color:var(--vee-red); }
.vee-input--invalid:focus-within{ box-shadow:0 0 0 3px rgba(255,107,107,.22); }
.vee-input__prefix{ color:var(--vee-green);font-size:13px;line-height:0;flex:none; }
.vee-input input{
  flex:1;min-width:0;background:transparent;border:none;outline:none;
  color:var(--text-strong);font-family:var(--font-mono);font-size:13px;
  padding:9px 0;line-height:1.2;
}
.vee-input input::placeholder{ color:var(--text-faint); }
.vee-input--sm input{ padding:6px 0;font-size:12px; }
.vee-field__hint{ font-size:11px;color:var(--text-dim); }
.vee-field__hint--error{ color:var(--vee-red); }
.vee-input--disabled{ opacity:.5;pointer-events:none; }
`;
if (typeof document !== 'undefined' && !document.getElementById('vee-input-css')) {
  const el = document.createElement('style');
  el.id = 'vee-input-css';
  el.textContent = CSS;
  document.head.appendChild(el);
}

/** Terminal-styled text input with optional label, prefix glyph and hint/error. */
function Input({
  label,
  hint,
  error,
  size = 'md',
  prefix = '▸',
  showPrefix = true,
  required = false,
  disabled = false,
  id,
  className = '',
  ...rest
}) {
  const boxCls = ['vee-input', `vee-input--${size}`, error ? 'vee-input--invalid' : '', disabled ? 'vee-input--disabled' : ''].filter(Boolean).join(' ');
  return /*#__PURE__*/React.createElement("label", {
    className: ['vee-field', className].filter(Boolean).join(' '),
    htmlFor: id
  }, label && /*#__PURE__*/React.createElement("span", {
    className: "vee-field__label"
  }, label, required && /*#__PURE__*/React.createElement("span", {
    className: "req"
  }, " *")), /*#__PURE__*/React.createElement("span", {
    className: boxCls
  }, showPrefix && /*#__PURE__*/React.createElement("span", {
    className: "vee-input__prefix"
  }, prefix), /*#__PURE__*/React.createElement("input", _extends({
    id: id,
    disabled: disabled
  }, rest))), (error || hint) && /*#__PURE__*/React.createElement("span", {
    className: ['vee-field__hint', error ? 'vee-field__hint--error' : ''].filter(Boolean).join(' ')
  }, error || hint));
}
Object.assign(__ds_scope, { Input });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Input.jsx", error: String((e && e.message) || e) }); }

// components/forms/Select.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const CSS = `
.vee-select{ display:flex;flex-direction:column;gap:6px;font-family:var(--font-mono); }
.vee-select__label{ font-size:11px;letter-spacing:var(--tracking-caps);text-transform:uppercase;color:var(--text-dim); }
.vee-select__box{ position:relative;display:flex;align-items:center; }
.vee-select select{
  appearance:none;-webkit-appearance:none;width:100%;
  background:var(--vee-surface-3);border:1px solid var(--vee-line);
  border-radius:var(--radius-sm);color:var(--text-strong);
  font-family:var(--font-mono);font-size:13px;padding:9px 32px 9px 11px;
  cursor:pointer;outline:none;
  transition:border-color var(--dur-fast) var(--ease-out),box-shadow var(--dur-fast) var(--ease-out);
}
.vee-select select:focus{ border-color:var(--vee-green-dim);box-shadow:0 0 0 3px var(--vee-green-glow); }
.vee-select__caret{ position:absolute;right:11px;pointer-events:none;color:var(--vee-green);font-size:11px; }
.vee-select select[disabled]{ opacity:.5;cursor:not-allowed; }
`;
if (typeof document !== 'undefined' && !document.getElementById('vee-select-css')) {
  const el = document.createElement('style');
  el.id = 'vee-select-css';
  el.textContent = CSS;
  document.head.appendChild(el);
}

/** Native select styled to match the terminal aesthetic. */
function Select({
  label,
  options = [],
  children,
  className = '',
  id,
  ...rest
}) {
  return /*#__PURE__*/React.createElement("label", {
    className: ['vee-select', className].filter(Boolean).join(' '),
    htmlFor: id
  }, label && /*#__PURE__*/React.createElement("span", {
    className: "vee-select__label"
  }, label), /*#__PURE__*/React.createElement("span", {
    className: "vee-select__box"
  }, /*#__PURE__*/React.createElement("select", _extends({
    id: id
  }, rest), children || options.map(o => {
    const val = typeof o === 'string' ? o : o.value;
    const lbl = typeof o === 'string' ? o : o.label;
    return /*#__PURE__*/React.createElement("option", {
      key: val,
      value: val
    }, lbl);
  })), /*#__PURE__*/React.createElement("span", {
    className: "vee-select__caret"
  }, "\u25BC")));
}
Object.assign(__ds_scope, { Select });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Select.jsx", error: String((e && e.message) || e) }); }

// components/forms/Switch.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const CSS = `
.vee-switch{ display:inline-flex;align-items:center;gap:10px;cursor:pointer;font-family:var(--font-mono);font-size:13px;color:var(--text-body);user-select:none; }
.vee-switch input{ position:absolute;opacity:0;width:0;height:0; }
.vee-switch__track{
  position:relative;width:40px;height:22px;flex:none;
  background:var(--vee-surface-3);border:1px solid var(--vee-line-strong);
  border-radius:var(--radius-full);transition:background var(--dur-fast) var(--ease-out),border-color var(--dur-fast) var(--ease-out);
}
.vee-switch__knob{
  position:absolute;top:2px;left:2px;width:16px;height:16px;
  background:var(--vee-fg-dim);border-radius:var(--radius-full);
  transition:transform var(--dur-med) var(--ease-out),background var(--dur-fast) var(--ease-out);
}
.vee-switch input:checked + .vee-switch__track{ background:var(--vee-green-deep);border-color:var(--vee-green-dim); }
.vee-switch input:checked + .vee-switch__track .vee-switch__knob{ transform:translateX(18px);background:var(--vee-green);box-shadow:0 0 10px var(--vee-green-glow); }
.vee-switch input:focus-visible + .vee-switch__track{ box-shadow:var(--focus-ring); }
.vee-switch--disabled{ opacity:.45;cursor:not-allowed; }
`;
if (typeof document !== 'undefined' && !document.getElementById('vee-switch-css')) {
  const el = document.createElement('style');
  el.id = 'vee-switch-css';
  el.textContent = CSS;
  document.head.appendChild(el);
}

/** On/off toggle switch. Controlled via `checked` or uncontrolled. */
function Switch({
  checked,
  defaultChecked,
  onChange,
  disabled = false,
  label,
  className = '',
  ...rest
}) {
  const cls = ['vee-switch', disabled ? 'vee-switch--disabled' : '', className].filter(Boolean).join(' ');
  return /*#__PURE__*/React.createElement("label", {
    className: cls
  }, /*#__PURE__*/React.createElement("input", _extends({
    type: "checkbox",
    checked: checked,
    defaultChecked: defaultChecked,
    onChange: onChange,
    disabled: disabled
  }, rest)), /*#__PURE__*/React.createElement("span", {
    className: "vee-switch__track"
  }, /*#__PURE__*/React.createElement("span", {
    className: "vee-switch__knob"
  })), label && /*#__PURE__*/React.createElement("span", null, label));
}
Object.assign(__ds_scope, { Switch });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Switch.jsx", error: String((e && e.message) || e) }); }

// components/forms/Textarea.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const CSS = `
.vee-ta{ display:flex;flex-direction:column;gap:6px;font-family:var(--font-mono); }
.vee-ta__label{ font-size:11px;letter-spacing:var(--tracking-caps);text-transform:uppercase;color:var(--text-dim); }
.vee-ta__box{
  display:flex;background:var(--vee-surface-3);border:1px solid var(--vee-line);
  border-radius:var(--radius-sm);padding:9px 11px;
  transition:border-color var(--dur-fast) var(--ease-out),box-shadow var(--dur-fast) var(--ease-out);
}
.vee-ta__box:focus-within{ border-color:var(--vee-green-dim);box-shadow:0 0 0 3px var(--vee-green-glow); }
.vee-ta__box textarea{
  flex:1;min-width:0;background:transparent;border:none;outline:none;resize:vertical;
  color:var(--text-strong);font-family:var(--font-mono);font-size:13px;line-height:1.55;
}
.vee-ta__box textarea::placeholder{ color:var(--text-faint); }
.vee-ta__hint{ font-size:11px;color:var(--text-dim);display:flex;justify-content:space-between;gap:8px; }
`;
if (typeof document !== 'undefined' && !document.getElementById('vee-ta-css')) {
  const el = document.createElement('style');
  el.id = 'vee-ta-css';
  el.textContent = CSS;
  document.head.appendChild(el);
}

/** Multi-line text field, styled to match Input. Optional label, hint and char counter. */
function Textarea({
  label,
  hint,
  rows = 4,
  maxLength,
  value,
  id,
  className = '',
  ...rest
}) {
  const count = typeof value === 'string' ? value.length : null;
  return /*#__PURE__*/React.createElement("label", {
    className: ['vee-ta', className].filter(Boolean).join(' '),
    htmlFor: id
  }, label && /*#__PURE__*/React.createElement("span", {
    className: "vee-ta__label"
  }, label), /*#__PURE__*/React.createElement("span", {
    className: "vee-ta__box"
  }, /*#__PURE__*/React.createElement("textarea", _extends({
    id: id,
    rows: rows,
    maxLength: maxLength,
    value: value
  }, rest))), (hint || maxLength) && /*#__PURE__*/React.createElement("span", {
    className: "vee-ta__hint"
  }, /*#__PURE__*/React.createElement("span", null, hint), maxLength && /*#__PURE__*/React.createElement("span", null, count != null ? count : 0, "/", maxLength)));
}
Object.assign(__ds_scope, { Textarea });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Textarea.jsx", error: String((e && e.message) || e) }); }

// components/media/ProgressBar.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const CSS = `
.vee-progress{ font-family:var(--font-mono);display:flex;flex-direction:column;gap:6px;width:100%; }
.vee-progress__top{ display:flex;justify-content:space-between;align-items:baseline;font-size:11px; }
.vee-progress__label{ color:var(--text-dim);letter-spacing:var(--tracking-wide);text-transform:uppercase; }
.vee-progress__val{ color:var(--text-strong); }
.vee-progress__track{
  position:relative;height:8px;background:var(--vee-surface-3);
  border-radius:var(--radius-full);overflow:hidden;border:1px solid var(--vee-line);
}
.vee-progress__fill{
  position:absolute;inset:0 auto 0 0;height:100%;
  background:linear-gradient(90deg,var(--vee-green-dim),var(--vee-green));
  border-radius:var(--radius-full);
  transition:width var(--dur-slow) var(--ease-out);
}
.vee-progress--done .vee-progress__fill{ background:linear-gradient(90deg,#2c5e70,var(--vee-cyan)); }
.vee-progress--seg .vee-progress__track{ background:transparent;border:none;display:flex;gap:3px;height:9px; }
.vee-progress__seg{ flex:1;background:var(--vee-surface-3);border-radius:1px; }
.vee-progress__seg--on{ background:var(--vee-green); }
`;
if (typeof document !== 'undefined' && !document.getElementById('vee-progress-css')) {
  const el = document.createElement('style');
  el.id = 'vee-progress-css';
  el.textContent = CSS;
  document.head.appendChild(el);
}

/** Progress bar for episode/chapter completion. Continuous or segmented. */
function ProgressBar({
  value = 0,
  total = 100,
  label,
  showCount = true,
  unit = '',
  segmented = false,
  maxSegments = 24,
  className = '',
  ...rest
}) {
  const pct = total > 0 ? Math.min(100, Math.round(value / total * 100)) : 0;
  const done = pct >= 100;
  const cls = ['vee-progress', done ? 'vee-progress--done' : '', segmented ? 'vee-progress--seg' : '', className].filter(Boolean).join(' ');
  const segCount = Math.min(total, maxSegments);
  return /*#__PURE__*/React.createElement("div", _extends({
    className: cls
  }, rest), (label || showCount) && /*#__PURE__*/React.createElement("div", {
    className: "vee-progress__top"
  }, label ? /*#__PURE__*/React.createElement("span", {
    className: "vee-progress__label"
  }, label) : /*#__PURE__*/React.createElement("span", null), showCount && /*#__PURE__*/React.createElement("span", {
    className: "vee-progress__val"
  }, value, " / ", total, unit && ` ${unit}`, " \xB7 ", pct, "%")), segmented ? /*#__PURE__*/React.createElement("div", {
    className: "vee-progress__track"
  }, Array.from({
    length: segCount
  }).map((_, i) => /*#__PURE__*/React.createElement("span", {
    key: i,
    className: `vee-progress__seg${i < value / total * segCount ? ' vee-progress__seg--on' : ''}`
  }))) : /*#__PURE__*/React.createElement("div", {
    className: "vee-progress__track"
  }, /*#__PURE__*/React.createElement("div", {
    className: "vee-progress__fill",
    style: {
      width: `${pct}%`
    }
  })));
}
Object.assign(__ds_scope, { ProgressBar });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/media/ProgressBar.jsx", error: String((e && e.message) || e) }); }

// components/media/Rating.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const CSS = `
.vee-rating{ display:inline-flex;align-items:center;gap:8px;font-family:var(--font-mono); }
.vee-rating__stars{ display:inline-flex;gap:2px; }
.vee-rating__star{ font-size:16px;line-height:1;color:var(--vee-fg-faint);background:none;border:none;padding:0;cursor:default; }
.vee-rating--interactive .vee-rating__star{ cursor:pointer;transition:transform var(--dur-fast) var(--ease-out); }
.vee-rating--interactive .vee-rating__star:hover{ transform:scale(1.18); }
.vee-rating__star--on{ color:var(--vee-amber); }
.vee-rating__num{ font-size:12px;color:var(--text-body); }
.vee-rating__num b{ color:var(--vee-amber);font-weight:700; }
`;
if (typeof document !== 'undefined' && !document.getElementById('vee-rating-css')) {
  const el = document.createElement('style');
  el.id = 'vee-rating-css';
  el.textContent = CSS;
  document.head.appendChild(el);
}

/** Star rating. Read-only by default; pass onChange to make it interactive. */
function Rating({
  value = 0,
  max = 5,
  onChange,
  showValue = true,
  size = 16,
  className = '',
  ...rest
}) {
  const interactive = typeof onChange === 'function';
  const cls = ['vee-rating', interactive ? 'vee-rating--interactive' : '', className].filter(Boolean).join(' ');
  return /*#__PURE__*/React.createElement("span", _extends({
    className: cls
  }, rest), /*#__PURE__*/React.createElement("span", {
    className: "vee-rating__stars"
  }, Array.from({
    length: max
  }).map((_, i) => {
    const on = i < Math.round(value);
    return /*#__PURE__*/React.createElement("button", {
      key: i,
      type: "button",
      className: `vee-rating__star${on ? ' vee-rating__star--on' : ''}`,
      style: {
        fontSize: size
      },
      tabIndex: interactive ? 0 : -1,
      "aria-label": `${i + 1} of ${max}`,
      onClick: interactive ? () => onChange(i + 1) : undefined
    }, on ? '★' : '☆');
  })), showValue && /*#__PURE__*/React.createElement("span", {
    className: "vee-rating__num"
  }, /*#__PURE__*/React.createElement("b", null, value || '-'), "/", max));
}
Object.assign(__ds_scope, { Rating });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/media/Rating.jsx", error: String((e && e.message) || e) }); }

// components/media/GameCard.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/* How a game runs locally: each type gets a recognizable hue.
   Native = a normal executable; Emulated = a ROM run through an emulator. */
const TYPE = {
  Native: {
    c: 'var(--vee-azure)'
  },
  Emulated: {
    c: 'var(--vee-amber)'
  }
};
const CSS = `
.vee-gcard{
  display:flex;flex-direction:column;gap:0;width:100%;font-family:var(--font-mono);
  background:var(--vee-surface-1);border:1px solid var(--vee-line);
  border-radius:var(--radius-md);overflow:hidden;cursor:pointer;
  transition:border-color var(--dur-med) var(--ease-out),transform var(--dur-med) var(--ease-out),box-shadow var(--dur-med) var(--ease-out);
}
.vee-gcard:hover{ transform:translateY(-3px);border-color:var(--vee-azure-dim);box-shadow:var(--shadow-md); }
.vee-gcard__poster{ position:relative;aspect-ratio:2/3;overflow:hidden;background:var(--vee-surface-3); }
.vee-gcard__poster img{ width:100%;height:100%;object-fit:cover;display:block; }
.vee-gcard__ph{ position:absolute;inset:0;display:flex;align-items:center;justify-content:center; }
.vee-gcard__ph-init{ font-family:var(--font-display);font-weight:400;font-size:58px;color:rgba(255,255,255,.9);letter-spacing:0.01em; }
.vee-gcard__poster::after{ content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 42%,rgba(7,8,10,.86) 100%);pointer-events:none; }
.vee-gcard__badge{ position:absolute;top:8px;left:8px;z-index:2; }
.vee-gcard__type{ position:absolute;top:8px;right:8px;z-index:2;display:flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:var(--radius-sm);background:rgba(7,8,10,.74);backdrop-filter:blur(4px);border:1px solid var(--vee-line);color:var(--vee-azure); }
.vee-gcard__icon{ position:absolute;left:10px;bottom:10px;z-index:2;width:34px;height:34px;border-radius:var(--radius-sm);overflow:hidden;border:1px solid var(--vee-line-strong);background:var(--vee-surface-2);display:flex;align-items:center;justify-content:center;box-shadow:var(--shadow-sm); }
.vee-gcard__icon img{ width:100%;height:100%;object-fit:cover;display:block; }
.vee-gcard__icon-init{ font-family:var(--font-pixel);font-size:11px;color:var(--vee-azure); }
.vee-gcard__launch{ position:absolute;right:10px;bottom:10px;z-index:2;display:flex;align-items:center;gap:5px;padding:4px 8px;border-radius:var(--radius-full);background:rgba(7,8,10,.72);backdrop-filter:blur(4px);border:1px solid var(--vee-green-dim);color:var(--vee-green);font-size:9px;letter-spacing:var(--tracking-caps);text-transform:uppercase; }
.vee-gcard__launch i{ width:6px;height:6px;border-radius:50%;background:var(--vee-green);box-shadow:0 0 6px var(--vee-green-glow); }
.vee-gcard__body{ padding:12px 12px 14px;display:flex;flex-direction:column;gap:9px; }
.vee-gcard__title{ font-family:var(--font-display);font-weight:400;font-size:21px;color:var(--text-strong);line-height:1;letter-spacing:var(--tracking-tight);overflow:hidden;text-overflow:ellipsis;white-space:nowrap; }
.vee-gcard__sub{ font-size:11px;color:var(--text-dim);letter-spacing:var(--tracking-wide);margin-top:3px;display:flex;align-items:center;gap:6px;overflow:hidden;white-space:nowrap; }
.vee-gcard__src{ flex:none; }
.vee-gcard__meta{ display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px;color:var(--text-dim);white-space:nowrap; }
.vee-gcard__play{ display:inline-flex;align-items:center;gap:5px; }
`;
if (typeof document !== 'undefined' && !document.getElementById('vee-gcard-css')) {
  const el = document.createElement('style');
  el.id = 'vee-gcard-css';
  el.textContent = CSS;
  document.head.appendChild(el);
}
const GAMEPAD = /*#__PURE__*/React.createElement("svg", {
  width: "14",
  height: "14",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: "2",
  strokeLinecap: "round",
  strokeLinejoin: "round",
  style: {
    display: 'block'
  }
}, /*#__PURE__*/React.createElement("line", {
  x1: "6",
  x2: "10",
  y1: "11",
  y2: "11"
}), /*#__PURE__*/React.createElement("line", {
  x1: "8",
  x2: "8",
  y1: "9",
  y2: "13"
}), /*#__PURE__*/React.createElement("line", {
  x1: "15",
  x2: "15.01",
  y1: "12",
  y2: "12"
}), /*#__PURE__*/React.createElement("line", {
  x1: "18",
  x2: "18.01",
  y1: "10",
  y2: "10"
}), /*#__PURE__*/React.createElement("path", {
  d: "M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z"
}));

/**
 * Poster card for a game in the library, Playnite-flavored: portrait cover,
 * a small launcher icon chip, type, genres, rating, and an "installed" cue.
 */
function GameCard({
  title,
  cover,
  icon,
  status = 'installed',
  platform,
  gameType = 'Native',
  year,
  genres = [],
  rating,
  hasLauncher = false,
  className = '',
  ...rest
}) {
  const s = TYPE[gameType] || TYPE.Native;
  const rt = rating != null && rating !== '' ? Number(rating) : NaN;
  const installed = status === 'installed';
  const initials = (title || '?').replace(/[^A-Za-z0-9 ]/g, '').split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase() || '?';
  const sub = [platform, year].filter(Boolean).join(' · ');
  return /*#__PURE__*/React.createElement("article", _extends({
    className: ['vee-gcard', className].filter(Boolean).join(' ')
  }, rest), /*#__PURE__*/React.createElement("div", {
    className: "vee-gcard__poster"
  }, cover ? /*#__PURE__*/React.createElement("img", {
    src: cover,
    alt: title
  }) : /*#__PURE__*/React.createElement("div", {
    className: "vee-gcard__ph",
    style: {
      background: 'radial-gradient(120% 120% at 30% 20%, color-mix(in srgb, var(--vee-azure) 30%, var(--vee-surface-2)), var(--vee-surface-3))'
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "vee-gcard__ph-init"
  }, initials)), /*#__PURE__*/React.createElement("div", {
    className: "vee-gcard__badge"
  }, /*#__PURE__*/React.createElement(__ds_scope.Badge, {
    status: status
  })), /*#__PURE__*/React.createElement("span", {
    className: "vee-gcard__type",
    title: "Game"
  }, GAMEPAD), /*#__PURE__*/React.createElement("span", {
    className: "vee-gcard__icon"
  }, icon ? /*#__PURE__*/React.createElement("img", {
    src: icon,
    alt: ""
  }) : /*#__PURE__*/React.createElement("span", {
    className: "vee-gcard__icon-init"
  }, initials.slice(0, 2))), installed && hasLauncher && /*#__PURE__*/React.createElement("span", {
    className: "vee-gcard__launch"
  }, /*#__PURE__*/React.createElement("i", null), "Ready")), /*#__PURE__*/React.createElement("div", {
    className: "vee-gcard__body"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "vee-gcard__title"
  }, title), sub && /*#__PURE__*/React.createElement("div", {
    className: "vee-gcard__sub"
  }, /*#__PURE__*/React.createElement("span", {
    className: "vee-gcard__src",
    style: {
      color: s.c
    }
  }, gameType), /*#__PURE__*/React.createElement("span", null, "\xB7 ", sub))), /*#__PURE__*/React.createElement("div", {
    className: "vee-gcard__meta"
  }, /*#__PURE__*/React.createElement("span", {
    className: "vee-gcard__play"
  }, genres && genres.length ? genres.slice(0, 2).join(' · ') : platform), !isNaN(rt) && rt > 0 ? /*#__PURE__*/React.createElement(__ds_scope.Rating, {
    value: rt,
    size: 13,
    showValue: false
  }) : /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-faint)'
    }
  }, "unrated"))));
}
Object.assign(__ds_scope, { GameCard });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/media/GameCard.jsx", error: String((e && e.message) || e) }); }

// components/media/MediaCard.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const TYPE = {
  'Series': {
    c: 'var(--vee-green)',
    g: '◧'
  },
  'Film': {
    c: 'var(--vee-cyan)',
    g: '▶'
  },
  'Podcast': {
    c: 'var(--vee-magenta)',
    g: '◉'
  },
  'Video series': {
    c: 'var(--vee-amber)',
    g: '⊞'
  }
};
const CSS = `
.vee-mcard{
  display:flex;flex-direction:column;gap:0;width:100%;font-family:var(--font-mono);
  background:var(--vee-surface-1);border:1px solid var(--vee-line);
  border-radius:var(--radius-md);overflow:hidden;cursor:pointer;
  transition:border-color var(--dur-med) var(--ease-out),transform var(--dur-med) var(--ease-out),box-shadow var(--dur-med) var(--ease-out);
}
.vee-mcard:hover{ transform:translateY(-3px);border-color:var(--vee-line-strong);box-shadow:var(--shadow-md); }
.vee-mcard__poster{ position:relative;aspect-ratio:2/3;overflow:hidden;background:var(--vee-surface-3); }
.vee-mcard__poster img{ width:100%;height:100%;object-fit:cover;display:block; }
.vee-mcard__ph{ position:absolute;inset:0;display:flex;align-items:center;justify-content:center; }
.vee-mcard__ph-init{ font-family:var(--font-display);font-weight:400;font-size:58px;color:rgba(255,255,255,.9);letter-spacing:0.01em; }
.vee-mcard__poster::after{ content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 45%,rgba(7,8,10,.82) 100%);pointer-events:none; }
.vee-mcard__badge{ position:absolute;top:8px;left:8px;z-index:2; }
.vee-mcard__type{ position:absolute;top:8px;right:8px;z-index:2;display:flex;align-items:center;justify-content:center;width:24px;height:24px;font-size:13px;border-radius:var(--radius-sm);background:rgba(7,8,10,.74);backdrop-filter:blur(4px);border:1px solid var(--vee-line); }
.vee-mcard__body{ padding:12px 12px 14px;display:flex;flex-direction:column;gap:10px; }
.vee-mcard__title{ font-family:var(--font-display);font-weight:400;font-size:21px;color:var(--text-strong);line-height:1;letter-spacing:var(--tracking-tight);overflow:hidden;text-overflow:ellipsis;white-space:nowrap; }
.vee-mcard__sub{ font-size:11px;color:var(--text-dim);letter-spacing:var(--tracking-wide);margin-top:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap; }
.vee-mcard__prog{ display:flex;flex-direction:column;gap:5px; }
.vee-mcard__progmeta{ display:flex;align-items:baseline;justify-content:space-between;gap:8px;font-size:11px;color:var(--text-dim);white-space:nowrap; }
.vee-mcard__progmeta .cnt{ overflow:hidden;text-overflow:ellipsis;min-width:0; }
.vee-mcard__progmeta .pct{ color:var(--text-body);flex:none; }
`;
if (typeof document !== 'undefined' && !document.getElementById('vee-mcard-css')) {
  const el = document.createElement('style');
  el.id = 'vee-mcard-css';
  el.textContent = CSS;
  document.head.appendChild(el);
}

/** Poster card for a library item: cover, status, type, progress, rating. */
function MediaCard({
  title,
  type = 'Series',
  status = 'watching',
  cover,
  value,
  total,
  unit = '',
  rating,
  subtitle,
  showProgress = true,
  className = '',
  ...rest
}) {
  const t = TYPE[type] || TYPE['Series'];
  // Coerce so string props (e.g. from template attributes) still work.
  const v = value != null && value !== '' ? Number(value) : NaN;
  const tot = total != null && total !== '' ? Number(total) : NaN;
  const rt = rating != null && rating !== '' ? Number(rating) : NaN;
  const initials = (title || '?').replace(/[^A-Za-z0-9 ]/g, '').split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase() || '?';
  return /*#__PURE__*/React.createElement("article", _extends({
    className: ['vee-mcard', className].filter(Boolean).join(' ')
  }, rest), /*#__PURE__*/React.createElement("div", {
    className: "vee-mcard__poster"
  }, cover ? /*#__PURE__*/React.createElement("img", {
    src: cover,
    alt: title
  }) : /*#__PURE__*/React.createElement("div", {
    className: "vee-mcard__ph",
    style: {
      background: `radial-gradient(120% 120% at 30% 20%, color-mix(in srgb, ${t.c} 32%, var(--vee-surface-2)), var(--vee-surface-3))`
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "vee-mcard__ph-init"
  }, initials)), /*#__PURE__*/React.createElement("div", {
    className: "vee-mcard__badge"
  }, /*#__PURE__*/React.createElement(__ds_scope.Badge, {
    status: status
  })), /*#__PURE__*/React.createElement("span", {
    className: "vee-mcard__type",
    style: {
      color: t.c
    },
    title: type
  }, t.g)), /*#__PURE__*/React.createElement("div", {
    className: "vee-mcard__body"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "vee-mcard__title"
  }, title), subtitle && /*#__PURE__*/React.createElement("div", {
    className: "vee-mcard__sub"
  }, subtitle)), showProgress && !isNaN(v) && !isNaN(tot) && tot > 0 && /*#__PURE__*/React.createElement("div", {
    className: "vee-mcard__prog"
  }, /*#__PURE__*/React.createElement("div", {
    className: "vee-mcard__progmeta"
  }, /*#__PURE__*/React.createElement("span", {
    className: "cnt"
  }, v, " / ", tot, unit ? ` ${unit}` : ''), /*#__PURE__*/React.createElement("span", {
    className: "pct"
  }, Math.min(100, Math.round(v / tot * 100)), "%")), /*#__PURE__*/React.createElement(__ds_scope.ProgressBar, {
    value: v,
    total: tot,
    showCount: false,
    label: null
  })), !isNaN(rt) && rt > 0 && /*#__PURE__*/React.createElement(__ds_scope.Rating, {
    value: rt,
    size: 14
  })));
}
Object.assign(__ds_scope, { MediaCard });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/media/MediaCard.jsx", error: String((e && e.message) || e) }); }

// components/media/StatBlock.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const CSS = `
.vee-stat{
  display:flex;flex-direction:column;gap:4px;font-family:var(--font-mono);
  background:var(--vee-surface-1);border:1px solid var(--vee-line);
  border-radius:var(--radius-md);padding:14px 16px;min-width:0;
}
.vee-stat__label{ font-size:10px;letter-spacing:var(--tracking-caps);text-transform:uppercase;color:var(--text-dim);display:flex;align-items:center;gap:6px; }
.vee-stat__val{ font-family:var(--font-display);font-weight:700;font-size:30px;line-height:1;color:var(--text-strong);letter-spacing:var(--tracking-tight); }
.vee-stat__val .unit{ font-family:var(--font-mono);font-size:13px;color:var(--text-dim);font-weight:400;margin-left:4px; }
.vee-stat__sub{ font-size:11px;color:var(--text-dim); }
.vee-stat__sub b{ color:var(--vee-green);font-weight:700; }
.vee-stat__dot{ width:7px;height:7px;border-radius:50%;background:var(--vee-green); }
`;
if (typeof document !== 'undefined' && !document.getElementById('vee-stat-css')) {
  const el = document.createElement('style');
  el.id = 'vee-stat-css';
  el.textContent = CSS;
  document.head.appendChild(el);
}

/** Compact dashboard statistic: big pixel number + label + optional delta. */
function StatBlock({
  label,
  value,
  unit,
  sub,
  accent,
  className = '',
  ...rest
}) {
  return /*#__PURE__*/React.createElement("div", _extends({
    className: ['vee-stat', className].filter(Boolean).join(' ')
  }, rest), /*#__PURE__*/React.createElement("div", {
    className: "vee-stat__label"
  }, accent && /*#__PURE__*/React.createElement("span", {
    className: "vee-stat__dot",
    style: accent !== true ? {
      background: accent
    } : undefined
  }), label), /*#__PURE__*/React.createElement("div", {
    className: "vee-stat__val",
    style: accent && accent !== true ? {
      color: accent
    } : undefined
  }, value, unit && /*#__PURE__*/React.createElement("span", {
    className: "unit"
  }, unit)), sub && /*#__PURE__*/React.createElement("div", {
    className: "vee-stat__sub"
  }, sub));
}
Object.assign(__ds_scope, { StatBlock });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/media/StatBlock.jsx", error: String((e && e.message) || e) }); }

// ui_kits/vee-app/BootScreen.jsx
try { (() => {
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
function BootScreen({
  onDone,
  titleCount = 18
}) {
  const {
    PlayMark
  } = window.VeeDesignSystem_330a50;
  const reduce = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LINES = React.useMemo(() => [{
    label: 'vee boot --local',
    dots: '',
    accent: 'var(--vee-green)',
    glow: 'var(--vee-green-glow)'
  }, {
    label: 'mounting library.db',
    dots: ' ............ ',
    ok: true,
    accent: 'var(--vee-green)',
    glow: 'var(--vee-green-glow)'
  }, {
    label: `indexing ${titleCount} titles`,
    dots: ' ......... ',
    ok: true,
    accent: 'var(--vee-green)',
    glow: 'var(--vee-green-glow)'
  }, {
    label: 'loading media module',
    dots: ' .......... ',
    ok: true,
    module: true,
    accent: 'var(--vee-green)',
    glow: 'var(--vee-green-glow)'
  }, {
    label: 'loading games module',
    dots: ' .......... ',
    ok: true,
    module: true,
    accent: 'var(--vee-azure)',
    glow: 'var(--vee-azure-glow)'
  }, {
    label: 'calibrating phosphor display',
    dots: ' ... ',
    ok: true,
    accent: 'var(--vee-azure)',
    glow: 'var(--vee-azure-glow)'
  }, {
    label: 'ready',
    dots: '',
    ready: true,
    accent: 'var(--vee-azure)',
    glow: 'var(--vee-azure-glow)'
  }], [titleCount]);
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
        setPct(Math.round((i + 1) / LINES.length * 100));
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
  const phaseAccent = cur && cur.accent || 'var(--vee-green)';
  const phaseGlow = cur && cur.glow || 'var(--vee-green-glow)';
  /* In the games phase, re-tint the green ramp to azure so the logo mark and
     the "VEE_" underscore (both read --vee-green) shift green → blue too. */
  const isGamesPhase = !!(cur && cur.accent === 'var(--vee-azure)');
  const logoRamp = isGamesPhase ? {
    '--vee-green': 'var(--vee-azure)',
    '--vee-green-bright': 'var(--vee-azure-bright)',
    '--vee-green-dim': 'var(--vee-azure-dim)',
    '--vee-green-glow': 'var(--vee-azure-glow)'
  } : {};
  return /*#__PURE__*/React.createElement("div", {
    className: `vee-bs vee-bs__scan vee-grid-bg ${exiting ? 'vee-bs--exit' : ''}`,
    style: {
      position: 'fixed',
      inset: 0,
      zIndex: 200,
      display: 'grid',
      placeItems: 'center',
      overflow: 'hidden',
      fontFamily: 'var(--font-mono)',
      background: 'var(--vee-bg)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "vee-bs__orb",
    style: {
      position: 'absolute',
      width: 560,
      height: 560,
      borderRadius: '50%',
      background: `radial-gradient(circle, ${phaseGlow}, transparent 65%)`,
      filter: 'blur(44px)',
      pointerEvents: 'none',
      transition: 'background var(--dur-slow) var(--ease-in-out)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      zIndex: 6,
      width: 440,
      maxWidth: '88vw',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 26
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 16,
      ...logoRamp,
      transition: 'color var(--dur-slow) var(--ease-in-out)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "vee-bs__logo",
    style: {
      width: 64,
      height: 64,
      display: 'grid',
      placeItems: 'center',
      background: 'var(--vee-surface-2)',
      border: '1px solid var(--vee-line-strong)',
      borderRadius: 'var(--radius-md)'
    }
  }, /*#__PURE__*/React.createElement(PlayMark, {
    size: 40,
    animated: true
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-pixel)',
      fontSize: 40,
      letterSpacing: 'var(--tracking-caps)',
      color: 'var(--text-strong)',
      lineHeight: 1
    }
  }, "VEE", /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--vee-green)',
      transition: 'color .45s var(--ease-out)'
    }
  }, "_"))), /*#__PURE__*/React.createElement("div", {
    style: {
      width: '100%',
      background: 'color-mix(in srgb, var(--vee-surface-1) 78%, transparent)',
      border: '1px solid var(--vee-line)',
      borderRadius: 'var(--radius-md)',
      padding: '16px 18px',
      boxShadow: 'var(--shadow-md)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      lineHeight: 1.85,
      minHeight: 156
    }
  }, LINES.slice(0, shown).map((l, i) => {
    const last = i === shown - 1;
    const ready = l.ready;
    const labelColor = ready || l.module ? l.accent : 'var(--text-dim)';
    const promptColor = ready || l.module ? l.accent : 'var(--text-faint)';
    return /*#__PURE__*/React.createElement("div", {
      key: i,
      className: "vee-bs__line",
      style: {
        display: 'flex',
        alignItems: 'baseline',
        color: labelColor
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        color: promptColor,
        marginRight: 8
      }
    }, '>'), /*#__PURE__*/React.createElement("span", {
      style: {
        whiteSpace: 'pre'
      }
    }, l.label, l.dots), l.ok && /*#__PURE__*/React.createElement("span", {
      style: {
        color: l.accent,
        marginLeft: 'auto',
        fontWeight: 700
      }
    }, "ok"), last && (ready || shown >= LINES.length) && /*#__PURE__*/React.createElement("span", {
      className: "vee-bs__cursor",
      style: {
        color: l.accent
      }
    }, "_"));
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 14,
      display: 'flex',
      alignItems: 'center',
      gap: 12
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      height: 4,
      background: 'var(--vee-surface-3)',
      borderRadius: 'var(--radius-full)',
      overflow: 'hidden'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      height: '100%',
      width: `${pct}%`,
      background: phaseAccent,
      boxShadow: `0 0 10px ${phaseGlow}`,
      borderRadius: 'var(--radius-full)',
      transition: 'width .3s var(--ease-out), background-color .45s var(--ease-out), box-shadow .45s var(--ease-out)'
    }
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      color: 'var(--text-dim)',
      fontVariantNumeric: 'tabular-nums',
      minWidth: 30,
      textAlign: 'right'
    }
  }, pct, "%"))), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-pixel)',
      fontSize: 9,
      letterSpacing: 'var(--tracking-caps)',
      color: pct < 100 ? phaseAccent : 'var(--vee-azure)',
      textTransform: 'uppercase',
      transition: 'color var(--dur-med) var(--ease-out)'
    }
  }, pct < 100 ? cur && cur.module ? cur.label : 'Booting local library…' : 'Ready')));
}
window.BootScreen = BootScreen;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/vee-app/BootScreen.jsx", error: String((e && e.message) || e) }); }

// ui_kits/vee-app/ContentModal.jsx
try { (() => {
/* AI-fill loading shimmer */
(function () {
  if (typeof document === 'undefined' || document.getElementById('vee-ai-css')) return;
  const el = document.createElement('style');
  el.id = 'vee-ai-css';
  el.textContent = `@keyframes vee-ai-sweep { 0% { transform:translateX(-110%);} 100% { transform:translateX(110%);} }
@keyframes vee-ai-dot { 0%,80%,100% { opacity:.25; transform:translateY(0);} 40% { opacity:1; transform:translateY(-3px);} }
.vee-ai-bar{ position:relative; overflow:hidden; }
.vee-ai-bar::after{ content:""; position:absolute; inset:0; width:45%; background:linear-gradient(90deg,transparent,var(--accent),transparent); animation:vee-ai-sweep 1.1s var(--ease-in-out) infinite; }
.vee-ai-dot{ width:7px;height:7px;border-radius:50%;background:var(--accent);animation:vee-ai-dot 1.1s var(--ease-in-out) infinite; }
@media (prefers-reduced-motion: reduce){ .vee-ai-bar::after,.vee-ai-dot{ animation:none !important; } }`;
  document.head.appendChild(el);
})();
function ContentModal({
  open,
  item,
  onSave,
  onClose,
  domain
}) {
  const DS = window.VeeDesignSystem_330a50;
  const {
    Dialog,
    Input,
    Select,
    Textarea,
    Rating,
    Button
  } = DS;
  const {
    Icon,
    CoverSearch,
    TagInput
  } = window;

  // domain of the thing being edited: from the item if editing, else the active domain
  const dom = item ? item.domain || 'media' : domain === 'games' ? 'game' : 'media';
  const isGame = dom === 'game';
  const accent = isGame ? 'var(--vee-azure)' : 'var(--vee-green)';
  const mediaBlank = {
    domain: 'media',
    title: '',
    type: 'Series',
    status: 'backlog',
    value: 0,
    total: 0,
    epMinute: 0,
    epDuration: 45,
    rating: 0,
    year: new Date().getFullYear(),
    genres: [],
    synopsis: '',
    notes: '',
    cover: ''
  };
  const gameBlank = {
    domain: 'game',
    title: '',
    status: 'installed',
    gameType: 'Native',
    platform: 'PC',
    developer: '',
    publisher: '',
    year: new Date().getFullYear(),
    genres: [],
    installDir: '',
    launcher: '',
    description: '',
    notes: '',
    rating: 0,
    cover: '',
    icon: ''
  };
  const [form, setForm] = React.useState(isGame ? gameBlank : mediaBlank);
  const [coverSearch, setCoverSearch] = React.useState(false);
  const [aiLoading, setAiLoading] = React.useState(false);
  const [aiError, setAiError] = React.useState('');
  const coverRef = React.useRef(null);
  const iconRef = React.useRef(null);
  React.useEffect(() => {
    if (!open) return;
    setCoverSearch(false);
    setAiError('');
    if (item) {
      if ((item.domain || 'media') === 'game') {
        setForm({
          domain: 'game',
          title: item.title || '',
          status: item.status || 'installed',
          gameType: item.gameType || 'Native',
          platform: item.platform || 'PC',
          developer: item.developer || '',
          publisher: item.publisher || '',
          year: item.year ?? new Date().getFullYear(),
          genres: item.genres || [],
          installDir: item.installDir || '',
          launcher: item.launcher || '',
          description: item.description || '',
          notes: item.notes || '',
          rating: item.rating ?? 0,
          cover: item.cover || '',
          icon: item.icon || ''
        });
      } else {
        setForm({
          domain: 'media',
          title: item.title || '',
          type: item.type || 'Series',
          status: item.status || 'backlog',
          value: item.value ?? 0,
          total: item.total ?? 0,
          epMinute: item.epMinute ?? 0,
          epDuration: item.epDuration ?? 45,
          rating: item.rating ?? 0,
          year: item.year ?? new Date().getFullYear(),
          genres: item.genres || [],
          synopsis: item.synopsis || '',
          notes: item.notes || '',
          cover: item.cover || ''
        });
      }
    } else {
      setForm(isGame ? gameBlank : mediaBlank);
    }
  }, [open, item, domain]);
  const set = k => e => setForm(f => ({
    ...f,
    [k]: e && e.target ? e.target.value : e
  }));
  const onImg = key => e => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => setForm(p => ({
      ...p,
      [key]: r.result
    }));
    r.readAsDataURL(f);
    e.target.value = '';
  };
  const isFilm = form.type === 'Film';
  const isVideo = form.type === 'Video series';
  const archived = form.status === 'archived';
  const fillWithAI = async () => {
    if (!form.title.trim() || aiLoading) return;
    setAiError('');
    if (!(window.claude && window.claude.complete)) {
      setAiError('AI is unavailable in this preview.');
      return;
    }
    setAiLoading(true);
    const prompt = isGame ? `You are a video-game metadata service. Return ONLY a minified JSON object (no markdown) for the game "${form.title.trim()}". Keys: gameType (one of "Native","Emulated": "Emulated" only for retro/console titles typically run via an emulator), platform (e.g. "PC", or the original console like "SNES","N64","GBA" for emulated), developer, publisher, year (integer), genresText (comma-separated, max 3), description (one spoiler-free sentence, max 200 chars). Estimate reasonably if unsure. JSON only.` : `You are a media metadata service. Return ONLY a minified JSON object (no markdown) describing "${form.title.trim()}"${form.type ? ` which is a ${form.type}` : ''}. Keys: type (one of "Series","Film","Podcast","Video series"), year (integer), total (integer: Film=runtime minutes; else total episodes, 0 if ongoing), epDuration (integer typical episode length min; Film=runtime), genresText (comma-separated, max 3), synopsis (one spoiler-free sentence, max 200 chars). Estimate reasonably if unsure. JSON only.`;
    try {
      const out = await window.claude.complete(prompt);
      let txt = String(out || '').trim();
      const a = txt.indexOf('{'),
        b = txt.lastIndexOf('}');
      if (a >= 0 && b > a) txt = txt.slice(a, b + 1);
      const data = JSON.parse(txt);
      setForm(f => isGame ? {
        ...f,
        gameType: data.gameType || f.gameType,
        platform: data.platform || f.platform,
        developer: data.developer || f.developer,
        publisher: data.publisher || f.publisher,
        year: data.year || f.year,
        genres: data.genresText ? data.genresText.split(',').map(s => s.trim()).filter(Boolean) : f.genres,
        description: data.description || f.description
      } : {
        ...f,
        type: data.type || f.type,
        year: data.year || f.year,
        total: data.total != null ? data.total : f.total,
        epDuration: data.epDuration != null ? data.epDuration : f.epDuration,
        genres: data.genresText ? data.genresText.split(',').map(s => s.trim()).filter(Boolean) : f.genres,
        synopsis: data.synopsis || f.synopsis
      });
    } catch (e) {
      setAiError('Couldn’t parse AI response: try again.');
    }
    setAiLoading(false);
  };
  const save = () => {
    if (!form.title.trim()) return;
    const genres = (form.genres || []).map(s => s.trim()).filter(Boolean);
    if (isGame) {
      onSave({
        id: item?.id ?? Date.now(),
        domain: 'game',
        title: form.title.trim(),
        status: form.status,
        gameType: form.gameType,
        platform: form.platform,
        developer: form.developer.trim(),
        publisher: form.publisher.trim(),
        year: Number(form.year) || new Date().getFullYear(),
        genres,
        installDir: form.installDir.trim(),
        launcher: form.status === 'archived' ? '' : form.launcher.trim(),
        description: form.description.trim(),
        notes: form.notes || '',
        rating: Number(form.rating) || 0,
        lastPlayed: item?.lastPlayed || 'just now',
        cover: form.cover || '',
        icon: form.icon || ''
      });
    } else {
      const unit = isFilm ? 'min' : isVideo ? 'videos' : 'eps';
      const value = Number(form.value) || 0,
        total = Number(form.total) || 0;
      let subtitle;
      if (isFilm) {
        const h = Math.floor(total / 60),
          m = total % 60;
        subtitle = total ? `${h ? h + 'h ' : ''}${m}m` : 'Film';
      } else if (total > 0) subtitle = `Ep ${value} / ${total}`;else subtitle = form.status === 'watching' ? 'Ongoing' : 'Queued';
      onSave({
        id: item?.id ?? Date.now(),
        domain: 'media',
        title: form.title.trim(),
        type: form.type,
        status: form.status,
        value,
        total,
        unit,
        epMinute: isFilm ? 0 : Number(form.epMinute) || 0,
        epDuration: isFilm ? 0 : Number(form.epDuration) || 0,
        rating: Number(form.rating) || 0,
        year: Number(form.year) || new Date().getFullYear(),
        genres,
        synopsis: form.synopsis.trim(),
        notes: form.notes || '',
        subtitle,
        cover: form.cover || ''
      });
    }
  };
  const Row = ({
    children,
    cols = '1fr 1fr'
  }) => /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: cols,
      gap: 16
    }
  }, children);
  const RatingRow = /*#__PURE__*/React.createElement(Row, {
    cols: "120px 1fr"
  }, /*#__PURE__*/React.createElement(Input, {
    label: "Year",
    type: "number",
    showPrefix: false,
    value: form.year,
    onChange: set('year')
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 6
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      letterSpacing: 'var(--tracking-caps)',
      textTransform: 'uppercase',
      color: 'var(--text-dim)',
      fontFamily: 'var(--font-mono)'
    }
  }, "Your rating"), /*#__PURE__*/React.createElement("div", {
    style: {
      paddingTop: 7
    }
  }, /*#__PURE__*/React.createElement(Rating, {
    value: Number(form.rating) || 0,
    onChange: v => setForm(f => ({
      ...f,
      rating: v
    })),
    size: 22
  }))));
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Dialog, {
    open: open,
    onClose: onClose,
    width: 560,
    title: `${item ? 'edit' : 'add'}-${isGame ? 'game' : 'title'}.sh`,
    footer: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Button, {
      variant: "secondary",
      onClick: fillWithAI,
      disabled: !form.title.trim() || aiLoading,
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "zap",
        size: 15
      }),
      style: {
        marginRight: 'auto'
      }
    }, aiLoading ? 'Filling…' : 'Fill with AI'), /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      onClick: onClose,
      disabled: aiLoading
    }, "Cancel"), /*#__PURE__*/React.createElement(Button, {
      variant: "primary",
      disabled: !form.title.trim() || aiLoading,
      onClick: save,
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: item ? 'check' : 'plus',
        size: 15,
        strokeWidth: 2.5
      })
    }, item ? '[ SAVE ]' : '[ ADD ]'))
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative'
    }
  }, /*#__PURE__*/React.createElement("fieldset", {
    disabled: aiLoading,
    style: {
      border: 'none',
      margin: 0,
      padding: 0,
      minInlineSize: 0,
      display: 'flex',
      flexDirection: 'column',
      gap: 16,
      opacity: aiLoading ? 0.5 : 1,
      transition: 'opacity var(--dur-med) var(--ease-out)'
    }
  }, aiError && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      fontSize: 12,
      color: 'var(--vee-red)',
      background: 'rgba(255,107,107,.1)',
      border: '1px solid #7a3535',
      borderRadius: 'var(--radius-sm)',
      padding: '8px 11px'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "alert",
    size: 14
  }), " ", aiError), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 16,
      alignItems: 'stretch'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      width: 96,
      flex: 'none',
      aspectRatio: '2/3',
      borderRadius: 'var(--radius-md)',
      overflow: 'hidden',
      border: '1px solid var(--vee-line-strong)',
      background: 'var(--vee-surface-3)',
      display: 'grid',
      placeItems: 'center'
    }
  }, form.cover ? /*#__PURE__*/React.createElement("img", {
    src: form.cover,
    alt: "",
    style: {
      width: '100%',
      height: '100%',
      objectFit: 'cover',
      display: 'block'
    }
  }) : /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-faint)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 6,
      fontSize: 9.5,
      letterSpacing: 'var(--tracking-caps)'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "image",
    size: 22
  }), "NO COVER")), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      letterSpacing: 'var(--tracking-caps)',
      textTransform: 'uppercase',
      color: 'var(--text-dim)'
    }
  }, "Cover art"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8,
      flexWrap: 'wrap',
      marginTop: 6
    }
  }, /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    size: "sm",
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "upload",
      size: 14
    }),
    onClick: () => coverRef.current && coverRef.current.click()
  }, "Upload"), /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    size: "sm",
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "globe",
      size: 14
    }),
    onClick: () => setCoverSearch(true)
  }, "Search web"), form.cover && /*#__PURE__*/React.createElement(Button, {
    variant: "ghost",
    size: "sm",
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "x",
      size: 14
    }),
    onClick: () => setForm(f => ({
      ...f,
      cover: ''
    }))
  }, "Remove"))), isGame && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      borderTop: '1px solid var(--vee-line)',
      paddingTop: 10
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 34,
      height: 34,
      flex: 'none',
      borderRadius: 'var(--radius-sm)',
      overflow: 'hidden',
      border: '1px solid var(--vee-line-strong)',
      background: 'var(--vee-surface-2)',
      display: 'grid',
      placeItems: 'center'
    }
  }, form.icon ? /*#__PURE__*/React.createElement("img", {
    src: form.icon,
    alt: "",
    style: {
      width: '100%',
      height: '100%',
      objectFit: 'cover'
    }
  }) : /*#__PURE__*/React.createElement(Icon, {
    name: "gamepad",
    size: 15,
    style: {
      color: accent
    }
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      letterSpacing: 'var(--tracking-caps)',
      textTransform: 'uppercase',
      color: 'var(--text-dim)'
    }
  }, "Launcher icon"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 10,
      marginTop: 4
    }
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => iconRef.current && iconRef.current.click(),
    style: {
      background: 'transparent',
      border: 'none',
      color: accent,
      fontFamily: 'var(--font-mono)',
      fontSize: 11,
      cursor: 'pointer',
      display: 'inline-flex',
      alignItems: 'center',
      gap: 4,
      padding: 0
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "upload",
    size: 12
  }), " Upload"), form.icon && /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => setForm(f => ({
      ...f,
      icon: ''
    })),
    style: {
      background: 'transparent',
      border: 'none',
      color: 'var(--text-dim)',
      fontFamily: 'var(--font-mono)',
      fontSize: 11,
      cursor: 'pointer',
      display: 'inline-flex',
      alignItems: 'center',
      gap: 4,
      padding: 0
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "x",
    size: 12
  }), " Remove")))), /*#__PURE__*/React.createElement("input", {
    ref: coverRef,
    type: "file",
    accept: "image/*",
    onChange: onImg('cover'),
    style: {
      display: 'none'
    }
  }), /*#__PURE__*/React.createElement("input", {
    ref: iconRef,
    type: "file",
    accept: "image/*",
    onChange: onImg('icon'),
    style: {
      display: 'none'
    }
  }))), /*#__PURE__*/React.createElement(Input, {
    label: "Title",
    required: true,
    value: form.title,
    onChange: set('title'),
    placeholder: isGame ? 'e.g. Hollow Knight' : 'e.g. The Expanse',
    autoFocus: true
  }), isGame ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Row, null, /*#__PURE__*/React.createElement(Select, {
    label: "Type",
    value: form.gameType,
    onChange: set('gameType'),
    options: ['Native', 'Emulated']
  }), /*#__PURE__*/React.createElement(Select, {
    label: "Status",
    value: form.status,
    onChange: set('status'),
    options: [{
      value: 'installed',
      label: 'Installed'
    }, {
      value: 'archived',
      label: 'Archived'
    }]
  })), /*#__PURE__*/React.createElement(Row, null, /*#__PURE__*/React.createElement(Input, {
    label: "Platform",
    value: form.platform,
    onChange: set('platform'),
    placeholder: "PC, Switch, PS5\u2026"
  }), /*#__PURE__*/React.createElement(Input, {
    label: "Install dir",
    value: form.installDir,
    onChange: set('installDir'),
    placeholder: "C:\\\\Games\\\\\u2026"
  })), /*#__PURE__*/React.createElement(Row, null, /*#__PURE__*/React.createElement(Input, {
    label: "Developer",
    value: form.developer,
    onChange: set('developer'),
    placeholder: "Studio"
  }), /*#__PURE__*/React.createElement(Input, {
    label: "Publisher",
    value: form.publisher,
    onChange: set('publisher'),
    placeholder: "Publisher"
  })), !archived ? /*#__PURE__*/React.createElement(Input, {
    label: "Launcher link",
    showPrefix: true,
    prefix: /*#__PURE__*/React.createElement(Icon, {
      name: "link",
      size: 13
    }),
    value: form.launcher,
    onChange: set('launcher'),
    placeholder: "steam://rungameid/\u2026  \xB7  path to .exe"
  }) : /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 9,
      fontSize: 11.5,
      color: 'var(--text-dim)',
      background: 'var(--vee-surface-3)',
      border: '1px dashed var(--vee-line-strong)',
      borderRadius: 'var(--radius-sm)',
      padding: '10px 12px'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "archive",
    size: 14
  }), " Archived games don\u2019t keep a launcher link: set status to Installed to add one."), RatingRow, /*#__PURE__*/React.createElement(TagInput, {
    label: "Genres",
    value: form.genres,
    onChange: g => setForm(f => ({
      ...f,
      genres: g
    })),
    accent: accent,
    placeholder: "add a genre: Enter to confirm",
    suggestions: ['Action', 'RPG', 'Metroidvania', 'Roguelike', 'Strategy', 'Shooter', 'Platformer', 'Puzzle', 'Adventure', 'Indie']
  }), /*#__PURE__*/React.createElement(Textarea, {
    label: "Description",
    rows: 3,
    maxLength: 280,
    value: form.description,
    onChange: set('description'),
    placeholder: "What's it about?"
  })) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Row, null, /*#__PURE__*/React.createElement(Select, {
    label: "Type",
    value: form.type,
    onChange: set('type'),
    options: ['Series', 'Film', 'Podcast', 'Video series']
  }), /*#__PURE__*/React.createElement(Select, {
    label: "Status",
    value: form.status,
    onChange: set('status'),
    options: [{
      value: 'watching',
      label: 'Watching'
    }, {
      value: 'backlog',
      label: 'Backlog'
    }, {
      value: 'completed',
      label: 'Completed'
    }, {
      value: 'dropped',
      label: 'Dropped'
    }, {
      value: 'archived',
      label: 'Archived'
    }]
  })), isFilm ? /*#__PURE__*/React.createElement(Row, null, /*#__PURE__*/React.createElement(Input, {
    label: "Minutes watched",
    type: "number",
    min: "0",
    showPrefix: false,
    value: form.value,
    onChange: set('value')
  }), /*#__PURE__*/React.createElement(Input, {
    label: "Total runtime (min)",
    type: "number",
    min: "0",
    showPrefix: false,
    value: form.total,
    onChange: set('total')
  })) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Row, null, /*#__PURE__*/React.createElement(Input, {
    label: "Episodes watched",
    type: "number",
    min: "0",
    showPrefix: false,
    value: form.value,
    onChange: set('value')
  }), /*#__PURE__*/React.createElement(Input, {
    label: isVideo ? 'Total videos (0 = ongoing)' : 'Total episodes (0 = ongoing)',
    type: "number",
    min: "0",
    showPrefix: false,
    value: form.total,
    onChange: set('total')
  })), /*#__PURE__*/React.createElement(Row, null, /*#__PURE__*/React.createElement(Input, {
    label: "Episode length (min)",
    type: "number",
    min: "0",
    showPrefix: false,
    value: form.epDuration,
    onChange: set('epDuration')
  }), /*#__PURE__*/React.createElement(Input, {
    label: "Minute in current ep",
    type: "number",
    min: "0",
    showPrefix: false,
    value: form.epMinute,
    onChange: set('epMinute')
  }))), RatingRow, /*#__PURE__*/React.createElement(TagInput, {
    label: "Genres",
    value: form.genres,
    onChange: g => setForm(f => ({
      ...f,
      genres: g
    })),
    accent: accent,
    placeholder: "add a genre: Enter to confirm",
    suggestions: ['Sci-Fi', 'Drama', 'Comedy', 'Thriller', 'Documentary', 'Fantasy', 'Horror', 'Crime', 'Animation']
  }), /*#__PURE__*/React.createElement(Textarea, {
    label: "Synopsis",
    rows: 3,
    maxLength: 280,
    value: form.synopsis,
    onChange: set('synopsis'),
    placeholder: "What's it about?"
  })), /*#__PURE__*/React.createElement(Textarea, {
    label: "Notes (your observations)",
    rows: 2,
    maxLength: 400,
    value: form.notes,
    onChange: set('notes'),
    placeholder: "Private notes: editable inline later too."
  })), aiLoading && /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 15,
      zIndex: 5
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: accent,
      display: 'flex'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "zap",
    size: 20
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 400,
      fontSize: 23,
      color: 'var(--text-strong)'
    }
  }, "Filling with AI\u2026")), /*#__PURE__*/React.createElement("div", {
    className: "vee-ai-bar",
    style: {
      width: 210,
      height: 3,
      background: 'var(--vee-surface-3)',
      borderRadius: 'var(--radius-full)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6
    }
  }, [0, 1, 2].map(i => /*#__PURE__*/React.createElement("span", {
    key: i,
    className: "vee-ai-dot",
    style: {
      animationDelay: `${i * 0.15}s`
    }
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: 'var(--text-dim)'
    }
  }, "fetching ", isGame ? 'game' : 'metadata', " for \u201C", form.title.trim(), "\u201D")))), CoverSearch && /*#__PURE__*/React.createElement(CoverSearch, {
    open: coverSearch,
    title: form.title,
    onClose: () => setCoverSearch(false),
    onPick: src => {
      setForm(f => ({
        ...f,
        cover: src
      }));
      setCoverSearch(false);
    }
  }));
}
window.ContentModal = ContentModal;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/vee-app/ContentModal.jsx", error: String((e && e.message) || e) }); }

// ui_kits/vee-app/CoverSearch.jsx
try { (() => {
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
  const el = document.createElement('style');
  el.id = 'vee-cover-css';
  el.textContent = css;
  document.head.appendChild(el);
})();

/* ── deterministic poster generator (canvas → dataURL) ── */
const VEE_HUES = [150, 178, 312, 40, 265, 8, 200, 96];
function veeHash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function makePoster(title, seed) {
  const W = 360,
    H = 540;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  const hue = VEE_HUES[seed % VEE_HUES.length];
  const layout = seed % 4;
  const hue2 = (hue + 28) % 360;

  // base gradient
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, `hsl(${hue} 42% 16%)`);
  g.addColorStop(0.55, `hsl(${hue} 30% 9%)`);
  g.addColorStop(1, `hsl(${hue2} 24% 6%)`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // accent glow blob
  const bx = layout % 2 ? W * 0.7 : W * 0.3,
    by = layout < 2 ? H * 0.3 : H * 0.7;
  const rg = ctx.createRadialGradient(bx, by, 0, bx, by, W * 0.85);
  rg.addColorStop(0, `hsla(${hue} 80% 55% / .42)`);
  rg.addColorStop(1, 'hsla(0 0% 0% / 0)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, W, H);

  // geometric motif varies by layout
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.strokeStyle = `hsl(${hue} 70% 60%)`;
  if (layout === 0) {
    ctx.lineWidth = 2;
    for (let i = 1; i < 7; i++) {
      ctx.beginPath();
      ctx.arc(W / 2, H * 0.4, i * 34, 0, Math.PI * 2);
      ctx.globalAlpha = 0.06 + (7 - i) * 0.02;
      ctx.stroke();
    }
  } else if (layout === 1) {
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.16;
    for (let x = -H; x < W; x += 22) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + H, H);
      ctx.stroke();
    }
  } else if (layout === 2) {
    ctx.globalAlpha = 0.14;
    ctx.fillStyle = `hsl(${hue} 70% 55%)`;
    for (let i = 0; i < 5; i++) ctx.fillRect(0, H * (0.12 + i * 0.13), W, 5);
  } else {
    ctx.globalAlpha = 0.12;
    ctx.lineWidth = 1;
    for (let y = 0; y < H; y += 5) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
  }
  ctx.restore();

  // bottom scrim
  const sg = ctx.createLinearGradient(0, H * 0.45, 0, H);
  sg.addColorStop(0, 'hsla(0 0% 3% / 0)');
  sg.addColorStop(1, 'hsla(0 0% 3% / .9)');
  ctx.fillStyle = sg;
  ctx.fillRect(0, 0, W, H);

  // title
  const words = (title || 'Untitled').toUpperCase().split(/\s+/);
  ctx.fillStyle = 'rgba(255,255,255,.96)';
  ctx.textAlign = 'left';
  let fs = words.length > 2 ? 40 : 50;
  ctx.font = `700 ${fs}px "Space Grotesk", system-ui, sans-serif`;
  // wrap
  const lines = [];
  let line = '';
  for (const w of words) {
    const t = line ? line + ' ' + w : w;
    if (ctx.measureText(t).width > W - 48 && line) {
      lines.push(line);
      line = w;
    } else line = t;
  }
  if (line) lines.push(line);
  let ly = H - 34 - (lines.length - 1) * (fs + 4);
  for (const l of lines) {
    ctx.fillText(l, 24, ly);
    ly += fs + 4;
  }

  // top accent tag
  ctx.fillStyle = `hsl(${hue} 78% 58%)`;
  ctx.fillRect(24, 26, 30, 4);
  return c.toDataURL('image/jpeg', 0.82);
}
function CoverSearch({
  open,
  title = '',
  onPick,
  onClose
}) {
  const DS = window.VeeDesignSystem_330a50;
  const {
    Dialog,
    Input,
    Button
  } = DS;
  const {
    Icon
  } = window;
  const [query, setQuery] = React.useState(title);
  const [phase, setPhase] = React.useState('idle'); // idle | crawling | done
  const [results, setResults] = React.useState([]);
  const [sel, setSel] = React.useState(null);
  const [log, setLog] = React.useState([]);
  const timers = React.useRef([]);
  React.useEffect(() => {
    if (open) {
      setQuery(title);
      setPhase('idle');
      setResults([]);
      setSel(null);
      setLog([]);
    }
    return () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
  }, [open, title]);
  React.useEffect(() => {
    if (open && title.trim()) crawl(title); /* auto-run when opened with a title */
  }, [open]); // eslint-disable-line

  const SOURCES = ['tmdb.org', 'fanart.tv', 'imdb.com', 'wikimedia.org', 'thetvdb.com', 'rottentomatoes.com'];
  const RES_W = ['1000×1500', '680×1000', '2000×3000', '500×750', '1200×1800'];
  const crawl = q => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    const term = (q ?? query).trim() || 'cover art';
    setPhase('crawling');
    setResults([]);
    setSel(null);
    const steps = [`> crawl --query "${term}" cover poster`, '> resolving image hosts ............ 6', '> fetching candidates ............. ░░░', '> ranking by resolution + match'];
    setLog([]);
    steps.forEach((s, i) => timers.current.push(setTimeout(() => setLog(p => [...p, s]), 150 + i * 230)));
    const base = veeHash(term);
    const out = Array.from({
      length: 12
    }, (_, i) => ({
      id: i,
      src: makePoster(term, (base + i * 7) % 997),
      source: SOURCES[(base + i) % SOURCES.length],
      dim: RES_W[(base + i * 3) % RES_W.length],
      match: 99 - i * 3 - (base >> i & 3)
    }));
    timers.current.push(setTimeout(() => {
      setResults(out);
      setPhase('done');
    }, 150 + steps.length * 230 + 240));
  };
  const confirm = id => {
    const r = results.find(x => x.id === (id != null ? id : sel));
    if (r && onPick) onPick(r.src);
  };
  return /*#__PURE__*/React.createElement(Dialog, {
    open: open,
    onClose: onClose,
    width: 760,
    title: "crawl-covers.sh",
    footer: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("span", {
      style: {
        marginRight: 'auto',
        fontSize: 11,
        color: 'var(--text-dim)'
      }
    }, phase === 'done' ? `${results.length} results · ${sel != null ? '1 selected' : 'select a cover'}` : phase === 'crawling' ? 'crawling…' : 'enter a title to search'), /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      onClick: onClose
    }, "Cancel"), /*#__PURE__*/React.createElement(Button, {
      variant: "primary",
      disabled: sel == null,
      onClick: () => confirm(),
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "check",
        size: 15,
        strokeWidth: 2.5
      })
    }, "[ USE COVER ]"))
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 10,
      alignItems: 'flex-end'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement(Input, {
    label: "Search the web for cover art",
    showPrefix: true,
    prefix: /*#__PURE__*/React.createElement(Icon, {
      name: "globe",
      size: 14
    }),
    value: query,
    placeholder: "e.g. The Expanse poster",
    onChange: e => setQuery(e.target.value),
    onKeyDown: e => {
      if (e.key === 'Enter') crawl();
    }
  })), /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "search",
      size: 15
    }),
    onClick: () => crawl(),
    style: {
      height: 38
    }
  }, "Crawl")), phase !== 'idle' && /*#__PURE__*/React.createElement("div", {
    style: {
      background: 'var(--vee-surface-3)',
      border: '1px solid var(--vee-line)',
      borderRadius: 'var(--radius-sm)',
      padding: '12px 14px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "vee-cv__log",
    style: {
      fontSize: 11.5,
      lineHeight: 1.7,
      color: 'var(--text-dim)'
    }
  }, log.map((l, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      color: i === log.length - 1 && phase === 'crawling' ? 'var(--vee-green)' : 'var(--text-dim)'
    }
  }, l))), phase === 'crawling' && /*#__PURE__*/React.createElement("div", {
    className: "vee-cv__bar",
    style: {
      marginTop: 10
    }
  })), phase === 'idle' && /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '48px 0',
      textAlign: 'center',
      color: 'var(--text-dim)',
      border: '1px dashed var(--vee-line-strong)',
      borderRadius: 'var(--radius-md)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'center',
      color: 'var(--text-faint)',
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "image",
    size: 26
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-pixel)',
      fontSize: 12,
      letterSpacing: 'var(--tracking-caps)',
      color: 'var(--text-body)',
      marginBottom: 6
    }
  }, "NO CRAWL YET"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12
    }
  }, "Type a title and hit Crawl to pull candidate cover art from the web.")), phase !== 'idle' && /*#__PURE__*/React.createElement("div", {
    className: "vee-cv__grid",
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(6, 1fr)',
      gap: 12,
      minHeight: phase === 'crawling' ? 0 : 'auto'
    }
  }, (phase === 'crawling' ? Array.from({
    length: 12
  }) : results).map((r, i) => r ? /*#__PURE__*/React.createElement("figure", {
    key: r.id,
    className: ['vee-cv__res', sel === r.id ? 'is-sel' : ''].join(' '),
    style: {
      margin: 0
    },
    onClick: () => setSel(r.id),
    onDoubleClick: () => confirm(r.id)
  }, /*#__PURE__*/React.createElement("img", {
    src: r.src,
    alt: "",
    loading: "lazy"
  }), sel === r.id && /*#__PURE__*/React.createElement("span", {
    style: {
      position: 'absolute',
      top: 6,
      right: 6,
      width: 20,
      height: 20,
      display: 'grid',
      placeItems: 'center',
      borderRadius: '50%',
      background: 'var(--vee-green)',
      color: 'var(--accent-on)'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "check",
    size: 13,
    strokeWidth: 3
  })), /*#__PURE__*/React.createElement("figcaption", {
    style: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      padding: '14px 7px 5px',
      fontSize: 8.5,
      color: 'var(--text-faint)',
      display: 'flex',
      justifyContent: 'space-between',
      gap: 4,
      background: 'linear-gradient(transparent, rgba(7,8,10,.9))',
      pointerEvents: 'none'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    }
  }, r.source), /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 'none',
      color: r.match > 90 ? 'var(--vee-green)' : 'var(--text-dim)'
    }
  }, r.match, "%"))) : /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      aspectRatio: '2/3',
      borderRadius: 'var(--radius-md)',
      background: 'var(--vee-surface-2)',
      border: '1px solid var(--vee-line)',
      opacity: 0.5
    }
  }))), phase === 'done' && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: 'var(--text-faint)',
      display: 'flex',
      alignItems: 'center',
      gap: 7
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "zap",
    size: 12
  }), " Tip: double-click a result to pick it instantly. Results are mock crawl output for this demo.")));
}
window.CoverSearch = CoverSearch;
window.veeMakePoster = makePoster;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/vee-app/CoverSearch.jsx", error: String((e && e.message) || e) }); }

// ui_kits/vee-app/DetailScreen.jsx
try { (() => {
/* inline editable numeric field used in the progress tracker */
(function () {
  if (typeof document === 'undefined' || document.getElementById('vee-numbox-css')) return;
  const el = document.createElement('style');
  el.id = 'vee-numbox-css';
  el.textContent = `.vee-numbox{ -moz-appearance:textfield; background:var(--vee-surface-3); border:1px solid var(--vee-line-strong); color:var(--text-strong); border-radius:var(--radius-sm); outline:none; text-align:center; transition:border-color var(--dur-fast),box-shadow var(--dur-fast); }
.vee-numbox:focus{ border-color:var(--vee-green-dim); box-shadow:0 0 0 3px var(--vee-green-glow); }
.vee-numbox::-webkit-outer-spin-button,.vee-numbox::-webkit-inner-spin-button{ -webkit-appearance:none; margin:0; }`;
  document.head.appendChild(el);
})();
function NumBox({
  value,
  onChange,
  suffix,
  big,
  width
}) {
  const w = width || (big ? 70 : 60);
  return /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 5
    }
  }, /*#__PURE__*/React.createElement("input", {
    className: "vee-numbox",
    type: "number",
    min: "0",
    value: value,
    onChange: e => onChange(Math.max(0, parseInt(e.target.value || '0', 10))),
    onFocus: e => e.target.select(),
    style: {
      width: w,
      fontFamily: big ? 'var(--font-display)' : 'var(--font-mono)',
      fontWeight: big ? 400 : 700,
      fontSize: big ? 26 : 13,
      padding: big ? '4px 6px' : '6px 8px'
    }
  }), suffix && /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      color: 'var(--text-dim)'
    }
  }, suffix));
}

/* Inline, click-to-edit free-form notes: editable WITHOUT opening the edit modal. */
function InlineNotes({
  value,
  onSave,
  accent
}) {
  const {
    Icon
  } = window;
  const [editing, setEditing] = React.useState(false);
  const [draft, setDraft] = React.useState(value || '');
  const ref = React.useRef(null);
  React.useEffect(() => {
    setDraft(value || '');
  }, [value]);
  React.useEffect(() => {
    if (editing && ref.current) {
      ref.current.focus();
      ref.current.setSelectionRange(ref.current.value.length, ref.current.value.length);
    }
  }, [editing]);
  const commit = () => {
    setEditing(false);
    if ((draft || '') !== (value || '')) onSave(draft.trim());
  };
  const cancel = () => {
    setDraft(value || '');
    setEditing(false);
  };
  return /*#__PURE__*/React.createElement("div", {
    style: {
      background: 'var(--vee-surface-1)',
      border: '1px solid var(--vee-line)',
      borderRadius: 'var(--radius-md)',
      padding: 18,
      marginTop: 18
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 11,
      letterSpacing: 'var(--tracking-caps)',
      textTransform: 'uppercase',
      color: 'var(--text-dim)',
      display: 'flex',
      alignItems: 'center',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "note",
    size: 13
  }), " Notes"), !editing && /*#__PURE__*/React.createElement("button", {
    onClick: () => setEditing(true),
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 5,
      background: 'transparent',
      border: 'none',
      cursor: 'pointer',
      color: accent,
      fontFamily: 'var(--font-mono)',
      fontSize: 11
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "pencil",
    size: 12
  }), " ", value ? 'Edit' : 'Add note')), editing ? /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("textarea", {
    ref: ref,
    value: draft,
    onChange: e => setDraft(e.target.value),
    onBlur: commit,
    onKeyDown: e => {
      if (e.key === 'Escape') cancel();
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) commit();
    },
    placeholder: "Jot an observation\u2026 (\u2318/Ctrl+Enter to save, Esc to cancel)",
    rows: 3,
    style: {
      width: '100%',
      resize: 'vertical',
      background: 'var(--vee-surface-3)',
      border: `1px solid ${accent}`,
      borderRadius: 'var(--radius-sm)',
      color: 'var(--text-strong)',
      fontFamily: 'var(--font-mono)',
      fontSize: 13,
      lineHeight: 1.6,
      padding: '10px 12px',
      outline: 'none',
      boxSizing: 'border-box'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'flex-end',
      gap: 8,
      marginTop: 8
    }
  }, /*#__PURE__*/React.createElement("button", {
    onMouseDown: e => {
      e.preventDefault();
      cancel();
    },
    style: {
      background: 'transparent',
      border: '1px solid var(--vee-line-strong)',
      borderRadius: 'var(--radius-sm)',
      color: 'var(--text-body)',
      fontFamily: 'var(--font-mono)',
      fontSize: 11,
      padding: '5px 11px',
      cursor: 'pointer'
    }
  }, "Cancel"), /*#__PURE__*/React.createElement("button", {
    onMouseDown: e => {
      e.preventDefault();
      commit();
    },
    style: {
      background: accent,
      border: '1px solid transparent',
      borderRadius: 'var(--radius-sm)',
      color: 'var(--accent-on)',
      fontFamily: 'var(--font-mono)',
      fontSize: 11,
      fontWeight: 700,
      padding: '5px 11px',
      cursor: 'pointer'
    }
  }, "Save"))) : value ? /*#__PURE__*/React.createElement("p", {
    onClick: () => setEditing(true),
    style: {
      margin: 0,
      fontSize: 13.5,
      color: 'var(--text-body)',
      lineHeight: 1.65,
      whiteSpace: 'pre-wrap',
      cursor: 'text'
    }
  }, value) : /*#__PURE__*/React.createElement("p", {
    onClick: () => setEditing(true),
    style: {
      margin: 0,
      fontSize: 13,
      color: 'var(--text-faint)',
      fontStyle: 'italic',
      cursor: 'text'
    }
  }, "No notes yet: click to add an observation."));
}
const StepBtn = ({
  onClick,
  children,
  label
}) => /*#__PURE__*/React.createElement("button", {
  onClick: onClick,
  "aria-label": label,
  style: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    height: 34,
    padding: '0 12px',
    background: 'var(--vee-surface-3)',
    border: '1px solid var(--vee-line-strong)',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--text-body)',
    fontFamily: 'var(--font-mono)',
    fontSize: 12,
    fontWeight: 700,
    cursor: 'pointer'
  },
  onMouseEnter: e => {
    e.currentTarget.style.background = 'var(--vee-surface-2)';
    e.currentTarget.style.color = 'var(--text-strong)';
  },
  onMouseLeave: e => {
    e.currentTarget.style.background = 'var(--vee-surface-3)';
    e.currentTarget.style.color = 'var(--text-body)';
  }
}, children);
const panelLabel = {
  fontFamily: 'var(--font-mono)',
  fontSize: 11,
  letterSpacing: 'var(--tracking-caps)',
  textTransform: 'uppercase',
  color: 'var(--text-dim)',
  marginBottom: 12,
  display: 'flex',
  alignItems: 'center',
  gap: 8
};
function readImg(file, cb) {
  const r = new FileReader();
  r.onload = () => cb(r.result);
  r.readAsDataURL(file);
}
function DetailScreen({
  item,
  onBack,
  onUpdate,
  onEdit,
  onDelete
}) {
  const DS = window.VeeDesignSystem_330a50;
  const {
    Button,
    IconButton,
    Badge,
    Tag,
    ProgressBar,
    Rating,
    Select,
    Input
  } = DS;
  const {
    Icon,
    CoverSearch
  } = window;
  const [it, setIt] = React.useState(item);
  const [coverSearch, setCoverSearch] = React.useState(false);
  const coverRef = React.useRef(null);
  const iconRef = React.useRef(null);
  React.useEffect(() => {
    setIt(item);
  }, [item]);
  const patch = p => {
    const next = {
      ...it,
      ...p
    };
    setIt(next);
    onUpdate && onUpdate(next);
  };
  const isGame = (it.domain || 'media') === 'game';
  const accent = isGame ? 'var(--vee-azure)' : 'var(--vee-green)';
  const initials = it.title.replace(/[^A-Za-z0-9 ]/g, '').split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();

  // top-bar archive/restore: domain-aware
  const archived = it.status === 'archived';
  const topAction = isGame ? archived ? /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    size: "sm",
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "hardDrive",
      size: 15
    }),
    onClick: () => patch({
      status: 'installed'
    })
  }, "Install") : /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    size: "sm",
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "archive",
      size: 15
    }),
    onClick: () => patch({
      status: 'archived',
      launcher: ''
    })
  }, "Archive") : archived ? /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    size: "sm",
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "rotate",
      size: 15
    }),
    onClick: () => patch({
      status: it.prevStatus || 'backlog',
      prevStatus: undefined
    })
  }, "Restore") : /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    size: "sm",
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "archive",
      size: 15
    }),
    onClick: () => patch({
      status: 'archived',
      prevStatus: it.status
    })
  }, "Archive");
  const tc = isGame ? accent : {
    Series: 'var(--vee-green)',
    Film: 'var(--vee-cyan)',
    Podcast: 'var(--vee-magenta)',
    'Video series': 'var(--vee-amber)'
  }[it.type];
  return /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0,
      height: '100%',
      overflowY: 'auto',
      fontFamily: 'var(--font-mono)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'sticky',
      top: 0,
      zIndex: 5,
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      padding: '14px 32px',
      background: 'color-mix(in srgb, var(--vee-bg) 88%, transparent)',
      backdropFilter: 'blur(8px)',
      borderBottom: '1px solid var(--vee-line)'
    }
  }, /*#__PURE__*/React.createElement(Button, {
    variant: "ghost",
    size: "sm",
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "chevL",
      size: 16
    }),
    onClick: onBack
  }, isGame ? 'Games' : 'Library'), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12,
      color: 'var(--text-faint)',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    }
  }, "/ ", it.title), /*#__PURE__*/React.createElement("div", {
    style: {
      marginLeft: 'auto',
      display: 'flex',
      gap: 8,
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    size: "sm",
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "pencil",
      size: 14
    }),
    onClick: () => onEdit && onEdit(it)
  }, "Edit"), topAction, /*#__PURE__*/React.createElement(Button, {
    variant: "danger",
    size: "sm",
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "x",
      size: 15
    }),
    onClick: () => onDelete && onDelete(it.id)
  }, "Delete"))), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '32px',
      display: 'grid',
      gridTemplateColumns: '260px 1fr',
      gap: 36,
      maxWidth: 1040
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      aspectRatio: '2/3',
      borderRadius: 'var(--radius-md)',
      overflow: 'hidden',
      border: '1px solid var(--vee-line)',
      background: `radial-gradient(120% 120% at 30% 20%, color-mix(in srgb, ${tc} 34%, var(--vee-surface-2)), var(--vee-surface-3))`,
      display: 'grid',
      placeItems: 'center',
      boxShadow: 'var(--shadow-md)'
    }
  }, it.cover ? /*#__PURE__*/React.createElement("img", {
    src: it.cover,
    alt: it.title,
    style: {
      position: 'absolute',
      inset: 0,
      width: '100%',
      height: '100%',
      objectFit: 'cover'
    }
  }) : /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 400,
      fontSize: 80,
      color: 'rgba(255,255,255,.92)'
    }
  }, initials), /*#__PURE__*/React.createElement("span", {
    style: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      height: '45%',
      background: 'linear-gradient(180deg,transparent,rgba(7,8,10,.82))',
      pointerEvents: 'none'
    }
  }), isGame && /*#__PURE__*/React.createElement("span", {
    style: {
      position: 'absolute',
      top: 10,
      left: 10,
      width: 40,
      height: 40,
      borderRadius: 'var(--radius-sm)',
      overflow: 'hidden',
      border: '1px solid var(--vee-line-strong)',
      background: 'var(--vee-surface-2)',
      display: 'grid',
      placeItems: 'center',
      boxShadow: 'var(--shadow-sm)'
    }
  }, it.icon ? /*#__PURE__*/React.createElement("img", {
    src: it.icon,
    alt: "",
    style: {
      width: '100%',
      height: '100%',
      objectFit: 'cover'
    }
  }) : /*#__PURE__*/React.createElement(Icon, {
    name: "gamepad",
    size: 18,
    style: {
      color: accent
    }
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      bottom: 10,
      left: 10,
      right: 10,
      display: 'flex',
      gap: 6
    }
  }, /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    size: "sm",
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "upload",
      size: 13
    }),
    onClick: () => coverRef.current && coverRef.current.click(),
    style: {
      flex: 1
    }
  }, "Upload"), /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    size: "sm",
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "globe",
      size: 13
    }),
    onClick: () => setCoverSearch(true),
    style: {
      flex: 1
    }
  }, "Search"), it.cover && /*#__PURE__*/React.createElement(IconButton, {
    size: "sm",
    bordered: true,
    "aria-label": "Remove cover",
    onClick: () => patch({
      cover: ''
    })
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "x",
    size: 14
  }))), /*#__PURE__*/React.createElement("input", {
    ref: coverRef,
    type: "file",
    accept: "image/*",
    onChange: e => {
      const f = e.target.files && e.target.files[0];
      if (f) readImg(f, d => patch({
        cover: d
      }));
      e.target.value = '';
    },
    style: {
      display: 'none'
    }
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 14
    }
  }, isGame ? archived ? /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    block: true,
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "hardDrive",
      size: 15
    }),
    onClick: () => patch({
      status: 'installed'
    })
  }, "Install game") : it.launcher ? /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    block: true,
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "play",
      size: 15,
      fill: "var(--accent-on)",
      strokeWidth: 0
    }),
    onClick: () => {
      try {
        window.open(it.launcher, '_blank');
      } catch (e) {}
    }
  }, "Launch game") : /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    block: true,
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "link",
      size: 15
    }),
    disabled: true
  }, "Set a launcher below") : it.type === 'Film' ? /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    block: true,
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "play",
      size: 15,
      fill: "var(--accent-on)",
      strokeWidth: 0
    }),
    onClick: () => patch({
      value: it.total,
      status: 'completed'
    })
  }, "Mark watched") : /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    block: true,
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "plus",
      size: 16,
      strokeWidth: 2.5
    }),
    onClick: () => patch({
      value: Math.min(it.total || 99999, it.value + 1),
      epMinute: 0,
      status: it.value + 1 >= it.total && it.total > 0 ? 'completed' : 'watching'
    })
  }, "Log next episode")), isGame && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 12,
      background: 'var(--vee-surface-1)',
      border: '1px solid var(--vee-line)',
      borderRadius: 'var(--radius-md)',
      padding: 12,
      display: 'flex',
      alignItems: 'center',
      gap: 11
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 36,
      height: 36,
      flex: 'none',
      borderRadius: 'var(--radius-sm)',
      overflow: 'hidden',
      border: '1px solid var(--vee-line-strong)',
      background: 'var(--vee-surface-2)',
      display: 'grid',
      placeItems: 'center'
    }
  }, it.icon ? /*#__PURE__*/React.createElement("img", {
    src: it.icon,
    alt: "",
    style: {
      width: '100%',
      height: '100%',
      objectFit: 'cover'
    }
  }) : /*#__PURE__*/React.createElement(Icon, {
    name: "gamepad",
    size: 16,
    style: {
      color: accent
    }
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      letterSpacing: 'var(--tracking-caps)',
      textTransform: 'uppercase',
      color: 'var(--text-dim)'
    }
  }, "Launcher icon"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 10,
      marginTop: 5
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => iconRef.current && iconRef.current.click(),
    style: {
      background: 'transparent',
      border: 'none',
      color: accent,
      fontFamily: 'var(--font-mono)',
      fontSize: 11,
      cursor: 'pointer',
      display: 'inline-flex',
      alignItems: 'center',
      gap: 4,
      padding: 0
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "upload",
    size: 12
  }), " Upload"), it.icon && /*#__PURE__*/React.createElement("button", {
    onClick: () => patch({
      icon: ''
    }),
    style: {
      background: 'transparent',
      border: 'none',
      color: 'var(--text-dim)',
      fontFamily: 'var(--font-mono)',
      fontSize: 11,
      cursor: 'pointer',
      display: 'inline-flex',
      alignItems: 'center',
      gap: 4,
      padding: 0
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "x",
    size: 12
  }), " Remove"))), /*#__PURE__*/React.createElement("input", {
    ref: iconRef,
    type: "file",
    accept: "image/*",
    onChange: e => {
      const f = e.target.files && e.target.files[0];
      if (f) readImg(f, d => patch({
        icon: d
      }));
      e.target.value = '';
    },
    style: {
      display: 'none'
    }
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      marginBottom: 10,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: tc,
      display: 'flex'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: isGame ? 'gamepad' : {
      Series: 'tv',
      Film: 'film',
      Podcast: 'mic',
      'Video series': 'layers'
    }[it.type],
    size: 16
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-pixel)',
      fontSize: 10,
      letterSpacing: 'var(--tracking-caps)',
      textTransform: 'uppercase',
      color: tc
    }
  }, isGame ? it.gameType : it.type), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12,
      color: 'var(--text-faint)'
    }
  }, "\xB7 ", it.year, isGame && it.platform ? ` · ${it.platform}` : ''), /*#__PURE__*/React.createElement(Badge, {
    status: it.status
  })), /*#__PURE__*/React.createElement("h1", {
    style: {
      margin: '0 0 14px',
      fontFamily: 'var(--font-display)',
      fontWeight: 400,
      fontSize: 56,
      color: 'var(--text-strong)',
      letterSpacing: 'var(--tracking-tight)',
      lineHeight: 0.95
    }
  }, it.title), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: '0 0 18px',
      maxWidth: 560,
      fontSize: 13.5,
      color: 'var(--text-body)',
      lineHeight: 1.65
    }
  }, isGame ? it.description : it.synopsis), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8,
      flexWrap: 'wrap',
      marginBottom: 26
    }
  }, (it.genres || []).map(g => /*#__PURE__*/React.createElement(Tag, {
    key: g
  }, g))), isGame ? /*#__PURE__*/React.createElement(GamePanel, {
    it: it,
    patch: patch,
    accent: accent
  }) : /*#__PURE__*/React.createElement(MediaPanel, {
    it: it,
    patch: patch
  }), /*#__PURE__*/React.createElement(InlineNotes, {
    value: it.notes,
    onSave: v => patch({
      notes: v
    }),
    accent: accent
  }))), CoverSearch && /*#__PURE__*/React.createElement(CoverSearch, {
    open: coverSearch,
    title: it.title,
    onClose: () => setCoverSearch(false),
    onPick: src => {
      patch({
        cover: src
      });
      setCoverSearch(false);
    }
  }));
}

/* ── GAME tracking / launcher / metadata panel ── */
function GamePanel({
  it,
  patch,
  accent
}) {
  const DS = window.VeeDesignSystem_330a50;
  const {
    Rating,
    Select,
    Input
  } = DS;
  const {
    Icon,
    TagInput
  } = window;
  const archived = it.status === 'archived';
  const meta = [{
    ic: 'cpu',
    label: 'Developer',
    val: it.developer
  }, {
    ic: 'globe',
    label: 'Publisher',
    val: it.publisher
  }, {
    ic: 'monitor',
    label: 'Platform',
    val: it.platform
  }, {
    ic: it.gameType === 'Emulated' ? 'cpu' : 'monitor',
    label: 'Type',
    val: it.gameType
  }, {
    ic: 'calendar',
    label: 'Year',
    val: it.year || '·'
  }, {
    ic: 'refresh',
    label: 'Last played',
    val: it.lastPlayed || '·'
  }];
  return /*#__PURE__*/React.createElement("div", {
    style: {
      background: 'var(--vee-surface-1)',
      border: '1px solid var(--vee-line)',
      borderRadius: 'var(--radius-md)',
      padding: 22
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: panelLabel
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "gamepad",
    size: 13
  }), " Game details"), /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 20
    }
  }, /*#__PURE__*/React.createElement(TagInput, {
    label: "Genres",
    value: it.genres || [],
    onChange: g => patch({
      genres: g
    }),
    accent: accent,
    placeholder: "add a genre: Enter to confirm",
    suggestions: ['Action', 'RPG', 'Metroidvania', 'Roguelike', 'Strategy', 'Shooter', 'Platformer', 'Puzzle', 'Adventure', 'Indie']
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      borderTop: '1px solid var(--vee-line)',
      paddingTop: 18,
      marginBottom: 18
    }
  }, archived ? /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      fontSize: 12,
      color: 'var(--text-dim)'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "archive",
    size: 15
  }), " Archived: install the game to set a launcher link.") : /*#__PURE__*/React.createElement(Input, {
    label: "Launcher link",
    showPrefix: true,
    prefix: /*#__PURE__*/React.createElement(Icon, {
      name: "link",
      size: 13
    }),
    value: it.launcher || '',
    onChange: e => patch({
      launcher: e.target.value
    }),
    placeholder: "steam://rungameid/\u2026  \xB7  path to .exe  \xB7  shell:AppsFolder\\\u2026"
  }), it.installDir && !archived && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      fontSize: 11,
      color: 'var(--text-faint)',
      marginTop: 8
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "folder",
    size: 12
  }), " ", it.installDir)), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr 1fr',
      gap: 14,
      borderTop: '1px solid var(--vee-line)',
      paddingTop: 18
    }
  }, meta.map(m => /*#__PURE__*/React.createElement("div", {
    key: m.label
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 6,
      fontSize: 10,
      letterSpacing: 'var(--tracking-caps)',
      textTransform: 'uppercase',
      color: 'var(--text-faint)',
      marginBottom: 5
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: m.ic,
    size: 11
  }), m.label), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      color: 'var(--text-strong)',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    }
  }, m.val || '·')))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: 18,
      alignItems: 'start',
      marginTop: 22,
      paddingTop: 20,
      borderTop: '1px solid var(--vee-line)'
    }
  }, /*#__PURE__*/React.createElement(Select, {
    label: "Status",
    value: it.status,
    onChange: e => {
      const s = e.target.value;
      patch(s === 'archived' ? {
        status: 'archived',
        launcher: ''
      } : {
        status: s
      });
    },
    options: [{
      value: 'installed',
      label: 'Installed'
    }, {
      value: 'archived',
      label: 'Archived'
    }]
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 6
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      letterSpacing: 'var(--tracking-caps)',
      textTransform: 'uppercase',
      color: 'var(--text-dim)'
    }
  }, "Your rating"), /*#__PURE__*/React.createElement("div", {
    style: {
      paddingTop: 7
    }
  }, /*#__PURE__*/React.createElement(Rating, {
    value: it.rating,
    onChange: v => patch({
      rating: v
    }),
    size: 22
  })))));
}

/* ── MEDIA progress tracker panel (unchanged behavior) ── */
function MediaPanel({
  it,
  patch
}) {
  const DS = window.VeeDesignSystem_330a50;
  const {
    IconButton,
    ProgressBar,
    Rating,
    Select
  } = DS;
  const {
    Icon
  } = window;
  const isFilm = it.type === 'Film';
  const hasTotal = it.total > 0;
  const clamp = (n, lo, hi) => Math.max(lo, hi != null ? Math.min(hi, n) : n);
  const bumpMin = d => {
    const v = clamp(it.value + d, 0, it.total || 99999);
    patch({
      value: v,
      status: v >= it.total && it.total > 0 ? 'completed' : v > 0 ? 'watching' : it.status
    });
  };
  const bumpEp = d => {
    const v = clamp(it.value + d, 0, it.total || 99999);
    patch({
      value: v,
      epMinute: 0,
      status: v >= it.total && it.total > 0 ? 'completed' : v > 0 ? 'watching' : it.status
    });
  };
  const bumpEpMin = d => {
    let min = it.epMinute + d,
      ep = it.value,
      dur = it.epDuration || 0;
    if (dur > 0 && min >= dur) {
      ep = clamp(ep + 1, 0, it.total || 99999);
      min = 0;
    }
    if (min < 0) {
      if (ep > 0) {
        ep -= 1;
        min = Math.max(0, dur - 5);
      } else min = 0;
    }
    patch({
      epMinute: min,
      value: ep,
      status: ep >= it.total && it.total > 0 ? 'completed' : 'watching'
    });
  };
  return /*#__PURE__*/React.createElement("div", {
    style: {
      background: 'var(--vee-surface-1)',
      border: '1px solid var(--vee-line)',
      borderRadius: 'var(--radius-md)',
      padding: 22
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: panelLabel
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "zap",
    size: 13
  }), " Progress tracker"), isFilm ? /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 22
    }
  }, /*#__PURE__*/React.createElement(ProgressBar, {
    value: it.value,
    total: it.total,
    label: "Runtime",
    unit: "min"
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      marginTop: 14,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement(StepBtn, {
    onClick: () => bumpMin(-5),
    label: "-5 min"
  }, "\u2212 5m"), /*#__PURE__*/React.createElement(NumBox, {
    big: true,
    value: it.value,
    suffix: "min",
    onChange: n => patch({
      value: clamp(n, 0, it.total || 99999),
      status: n >= it.total && it.total > 0 ? 'completed' : n > 0 ? 'watching' : it.status
    })
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 18,
      color: 'var(--text-faint)',
      fontFamily: 'var(--font-display)'
    }
  }, "/"), /*#__PURE__*/React.createElement(NumBox, {
    big: true,
    value: it.total,
    suffix: "min total",
    onChange: n => patch({
      total: n
    })
  }), /*#__PURE__*/React.createElement(StepBtn, {
    onClick: () => bumpMin(5),
    label: "+5 min"
  }, "+ 5m"), /*#__PURE__*/React.createElement(StepBtn, {
    onClick: () => bumpMin(10),
    label: "+10 min"
  }, "+ 10m"), /*#__PURE__*/React.createElement("span", {
    style: {
      marginLeft: 'auto',
      fontSize: 11,
      color: 'var(--text-dim)'
    }
  }, Math.max(0, it.total - it.value), "m left"))) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 20
    }
  }, /*#__PURE__*/React.createElement(ProgressBar, {
    value: it.value,
    total: it.total || it.value,
    label: hasTotal ? 'Episodes' : 'Episodes watched',
    unit: it.unit,
    showCount: hasTotal
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      marginTop: 14,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement(IconButton, {
    bordered: true,
    "aria-label": "one fewer episode",
    onClick: () => bumpEp(-1)
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "x",
    size: 14,
    style: {
      transform: 'rotate(45deg)'
    }
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 400,
      fontSize: 34,
      color: 'var(--text-strong)',
      minWidth: 44,
      textAlign: 'center'
    }
  }, it.value), /*#__PURE__*/React.createElement(IconButton, {
    bordered: true,
    "aria-label": "one more episode",
    onClick: () => bumpEp(1)
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "plus",
    size: 14
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 18,
      color: 'var(--text-faint)',
      fontFamily: 'var(--font-display)',
      marginLeft: 4
    }
  }, "/"), /*#__PURE__*/React.createElement(NumBox, {
    value: it.total,
    suffix: "eps total (0 = ongoing)",
    onChange: n => patch({
      total: n,
      status: it.value >= n && n > 0 ? 'completed' : it.status === 'completed' ? 'watching' : it.status
    })
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      marginLeft: 'auto',
      fontSize: 11,
      color: 'var(--text-dim)'
    }
  }, hasTotal ? `${Math.max(0, it.total - it.value)} eps left` : 'ongoing'))), /*#__PURE__*/React.createElement("div", {
    style: {
      borderTop: '1px solid var(--vee-line)',
      paddingTop: 18
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 12,
      gap: 10,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      letterSpacing: 'var(--tracking-caps)',
      textTransform: 'uppercase',
      color: 'var(--text-dim)'
    }
  }, "Position \xB7 episode ", it.value + 1), /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement(NumBox, {
    value: it.epMinute,
    suffix: "min in",
    onChange: n => patch({
      epMinute: clamp(n, 0, it.epDuration || 99999)
    })
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-faint)'
    }
  }, "/"), /*#__PURE__*/React.createElement(NumBox, {
    value: it.epDuration,
    suffix: "min long",
    onChange: n => patch({
      epDuration: n
    })
  }))), /*#__PURE__*/React.createElement(ProgressBar, {
    value: it.epMinute,
    total: it.epDuration || 1,
    showCount: false,
    label: null
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      marginTop: 14,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement(StepBtn, {
    onClick: () => bumpEpMin(-5),
    label: "back 5 min"
  }, "\u2212 5m"), /*#__PURE__*/React.createElement(StepBtn, {
    onClick: () => bumpEpMin(5),
    label: "forward 5 min"
  }, "+ 5m"), /*#__PURE__*/React.createElement(StepBtn, {
    onClick: () => bumpEpMin(10),
    label: "forward 10 min"
  }, "+ 10m"), /*#__PURE__*/React.createElement("span", {
    style: {
      marginLeft: 'auto',
      fontSize: 11,
      color: 'var(--text-dim)'
    }
  }, "finishing the episode advances to the next")))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: 18,
      alignItems: 'start',
      marginTop: 22,
      paddingTop: 20,
      borderTop: '1px solid var(--vee-line)'
    }
  }, /*#__PURE__*/React.createElement(Select, {
    label: "Status",
    value: it.status,
    onChange: e => patch({
      status: e.target.value
    }),
    options: [{
      value: 'watching',
      label: 'Watching'
    }, {
      value: 'backlog',
      label: 'Backlog'
    }, {
      value: 'completed',
      label: 'Completed'
    }, {
      value: 'dropped',
      label: 'Dropped'
    }, {
      value: 'archived',
      label: 'Archived'
    }]
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 6
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      letterSpacing: 'var(--tracking-caps)',
      textTransform: 'uppercase',
      color: 'var(--text-dim)'
    }
  }, "Your rating"), /*#__PURE__*/React.createElement("div", {
    style: {
      paddingTop: 7
    }
  }, /*#__PURE__*/React.createElement(Rating, {
    value: it.rating,
    onChange: v => patch({
      rating: v
    }),
    size: 22
  })))));
}
window.DetailScreen = DetailScreen;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/vee-app/DetailScreen.jsx", error: String((e && e.message) || e) }); }

// ui_kits/vee-app/Icons.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/* Vee iconography: Lucide (MIT) path data, 24×24 / stroke-based.
   One <Icon name=…> wrapper keeps stroke width + caps consistent. */
const PATHS = {
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
  list: '<path d="M3 12h.01"/><path d="M3 18h.01"/><path d="M3 6h.01"/><path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/>',
  sliders: '<line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/>',
  play: '<polygon points="6 3 20 12 6 21 6 3"/>',
  tv: '<rect width="20" height="15" x="2" y="7" rx="2" ry="2"/><polyline points="17 2 12 7 7 2"/>',
  film: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 3v18"/><path d="M3 7.5h4"/><path d="M3 12h18"/><path d="M3 16.5h4"/><path d="M17 3v18"/><path d="M17 7.5h4"/><path d="M17 16.5h4"/>',
  mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/>',
  layers: '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
  archive: '<rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  chart: '<line x1="12" x2="12" y1="20" y2="10"/><line x1="18" x2="18" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="16"/>',
  pencil: '<path d="M21.17 6.83a2.83 2.83 0 0 0-4-4L3 17v4h4Z"/><path d="m15 5 4 4"/>',
  terminal: '<polyline points="4 17 10 11 4 5"/><line x1="12" x2="20" y1="19" y2="19"/>',
  chevR: '<path d="m9 18 6-6-6-6"/>',
  chevL: '<path d="m15 18-6-6 6-6"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
  bookmark: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>',
  zap: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
  github: '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>',
  key: '<path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"/><circle cx="16.5" cy="7.5" r=".5" fill="currentColor"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>',
  image: '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
  calendar: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
  fingerprint: '<path d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4"/><path d="M14 13.12c0 2.38 0 6.38-1 8.88"/><path d="M17.29 21.02c.12-.6.43-2.3.5-3.02"/><path d="M2 12a10 10 0 0 1 18-6"/><path d="M2 16h.01"/><path d="M21.8 16c.2-2 .131-5.354 0-6"/><path d="M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2"/><path d="M8.65 22c.21-.66.45-1.32.57-2"/><path d="M9 6.8a6 6 0 0 1 9 5.2v2"/>',
  settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  chevU: '<path d="m18 15-6-6-6 6"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  rotate: '<rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/><path d="m9 10 3-3 3 3"/><path d="M12 7v6"/>',
  unlink: '<path d="m18.84 12.25 1.72-1.71h-.02a5.004 5.004 0 0 0-.12-7.07 5.006 5.006 0 0 0-6.95 0l-1.72 1.71"/><path d="m5.17 11.75-1.71 1.71a5.004 5.004 0 0 0 .12 7.07 5.006 5.006 0 0 0 6.95 0l1.71-1.71"/><line x1="8" x2="16" y1="2" y2="22"/>',
  gamepad: '<line x1="6" x2="10" y1="11" y2="11"/><line x1="8" x2="8" y1="9" y2="13"/><line x1="15" x2="15.01" y1="12" y2="12"/><line x1="18" x2="18.01" y1="10" y2="10"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  hardDrive: '<line x1="22" x2="2" y1="12" y2="12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/><line x1="6" x2="6.01" y1="16" y2="16"/><line x1="10" x2="10.01" y1="16" y2="16"/>',
  folder: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
  cpu: '<rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/><path d="M20 15h2"/><path d="M20 9h2"/><path d="M9 2v2"/><path d="M9 20v2"/>',
  trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  note: '<path d="M15.5 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3Z"/><path d="M15 3v6h6"/><path d="M10 13h4"/><path d="M10 17h4"/>',
  monitor: '<rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/>',
  filmReel: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  server: '<rect width="20" height="8" x="2" y="2" rx="2" ry="2"/><rect width="20" height="8" x="2" y="14" rx="2" ry="2"/><line x1="6" x2="6.01" y1="6" y2="6"/><line x1="6" x2="6.01" y1="18" y2="18"/>',
  plug: '<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/>'
};
function Icon({
  name,
  size = 18,
  strokeWidth = 2,
  fill = 'none',
  className = '',
  style,
  ...rest
}) {
  const d = PATHS[name] || '';
  return /*#__PURE__*/React.createElement("svg", _extends({
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: fill,
    stroke: "currentColor",
    strokeWidth: strokeWidth,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className: className,
    style: {
      display: 'block',
      flex: 'none',
      ...style
    },
    dangerouslySetInnerHTML: {
      __html: d
    }
  }, rest));
}
if (typeof window !== 'undefined') window.Icon = Icon;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/vee-app/Icons.jsx", error: String((e && e.message) || e) }); }

// ui_kits/vee-app/LibraryScreen.jsx
try { (() => {
function LibraryScreen({
  items,
  active,
  onOpen,
  onAdd,
  query,
  setQuery,
  domain
}) {
  const DS = window.VeeDesignSystem_330a50;
  const {
    MediaCard,
    GameCard,
    Badge,
    ProgressBar,
    Rating,
    Input,
    Button,
    IconButton
  } = DS;
  const {
    Icon
  } = window;
  const [sort, setSort] = React.useState('recent');
  const [view, setView] = React.useState('grid');
  const [perPage, setPerPage] = React.useState(12);
  const [page, setPage] = React.useState(1);
  const [showFilters, setShowFilters] = React.useState(false);
  const [filters, setFilters] = React.useState({
    genres: [],
    minRating: 0,
    yearFrom: '',
    yearTo: '',
    group: 'all'
  });
  const isGames = domain === 'games';
  const accent = isGames ? 'var(--vee-azure)' : 'var(--vee-green)';
  const accentGlow = isGames ? 'var(--vee-azure-glow)' : 'var(--vee-green-glow)';

  // reset filters/sort when the domain changes
  React.useEffect(() => {
    setFilters({
      genres: [],
      minRating: 0,
      yearFrom: '',
      yearTo: '',
      group: 'all'
    });
    setShowFilters(false);
  }, [domain]);
  // back to page 1 whenever the result set or page size changes
  React.useEffect(() => {
    setPage(1);
  }, [active, query, domain, sort, perPage]);
  React.useEffect(() => {
    setPage(1);
  }, [filters.genres.length, filters.minRating, filters.yearFrom, filters.yearTo, filters.group]);
  const STATUSES = isGames ? ['installed', 'archived'] : ['watching', 'backlog', 'completed', 'archived'];
  const GROUPS = isGames ? ['Native', 'Emulated'] : ['Series', 'Film', 'Podcast', 'Video series'];
  const groupKey = isGames ? 'gameType' : 'type';
  const groupLabel = isGames ? 'Type' : 'Type';
  const TYPE = {
    Series: {
      c: 'var(--vee-green)',
      icon: 'tv'
    },
    Film: {
      c: 'var(--vee-cyan)',
      icon: 'film'
    },
    Podcast: {
      c: 'var(--vee-magenta)',
      icon: 'mic'
    },
    'Video series': {
      c: 'var(--vee-amber)',
      icon: 'layers'
    },
    Native: {
      c: 'var(--vee-azure)',
      icon: 'monitor'
    },
    Emulated: {
      c: 'var(--vee-amber)',
      icon: 'cpu'
    }
  };
  const pool = items.filter(i => (i.domain || 'media') === (isGames ? 'game' : 'media'));
  const allGenres = React.useMemo(() => Array.from(new Set(pool.flatMap(i => i.genres || []))).sort(), [pool]);
  const toggleGenre = g => setFilters(f => ({
    ...f,
    genres: f.genres.includes(g) ? f.genres.filter(x => x !== g) : [...f.genres, g]
  }));
  const resetFilters = () => setFilters({
    genres: [],
    minRating: 0,
    yearFrom: '',
    yearTo: '',
    group: 'all'
  });
  const activeFilterCount = filters.genres.length + (filters.minRating > 0 ? 1 : 0) + (filters.yearFrom ? 1 : 0) + (filters.yearTo ? 1 : 0) + (filters.group !== 'all' ? 1 : 0);
  const headings = isGames ? {
    library: 'Game Library',
    installed: 'Installed',
    archived: 'Archived'
  } : {
    library: 'The Library',
    watching: 'Watching',
    backlog: 'Backlog',
    completed: 'Completed',
    archived: 'Archived'
  };
  const subs = isGames ? {
    library: 'Everything in your collection',
    installed: 'On disk and ready to launch',
    archived: 'Uninstalled, kept on record'
  } : {
    library: 'Everything you’re tracking',
    watching: 'Pick up where you left off',
    backlog: 'Queued up for later',
    completed: 'Done and rated',
    archived: 'Out of sight, kept on record'
  };
  const heading = headings[active] || active;
  let list = pool.filter(it => {
    if (STATUSES.includes(active)) return it.status === active;
    if (GROUPS.includes(active)) return it[groupKey] === active;
    return active === 'library' ? it.status !== 'archived' : true;
  });
  if (query) list = list.filter(it => (it.title + (it.genres || []).join(' ')).toLowerCase().includes(query.toLowerCase()));
  if (filters.genres.length) list = list.filter(it => filters.genres.every(g => (it.genres || []).includes(g)));
  if (filters.minRating > 0) list = list.filter(it => (it.rating || 0) >= filters.minRating);
  if (filters.yearFrom) list = list.filter(it => it.year >= Number(filters.yearFrom));
  if (filters.yearTo) list = list.filter(it => it.year <= Number(filters.yearTo));
  if (filters.group !== 'all') list = list.filter(it => it[groupKey] === filters.group);
  if (sort === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);
  if (sort === 'az') list = [...list].sort((a, b) => a.title.localeCompare(b.title));
  if (sort === 'year') list = [...list].sort((a, b) => b.year - a.year);
  const rated = pool.filter(i => i.rating);
  const avg = rated.length ? (rated.reduce((s, i) => s + i.rating, 0) / rated.length).toFixed(1) : '0.0';

  // domain-specific dashboard data
  const watching = pool.filter(i => i.status === 'watching');
  const completed = pool.filter(i => i.status === 'completed');
  const installed = pool.filter(i => i.status === 'installed');
  const archived = pool.filter(i => i.status === 'archived');
  const totalHours = 148;
  const isMain = active === 'library' && !query && activeFilterCount === 0;

  // pagination over the resolved list
  const totalPages = Math.max(1, Math.ceil(list.length / perPage));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * perPage;
  const paged = list.slice(startIdx, startIdx + perPage);
  const firstShown = list.length === 0 ? 0 : startIdx + 1;
  const lastShown = Math.min(list.length, startIdx + perPage);
  return /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0,
      height: '100%',
      overflowY: 'auto',
      fontFamily: 'var(--font-mono)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'sticky',
      top: 0,
      zIndex: 5,
      background: 'color-mix(in srgb, var(--vee-bg) 86%, transparent)',
      backdropFilter: 'blur(10px)',
      borderBottom: '1px solid var(--vee-line)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 14,
      padding: '13px 32px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      maxWidth: 400
    }
  }, /*#__PURE__*/React.createElement(Input, {
    showPrefix: true,
    prefix: /*#__PURE__*/React.createElement(Icon, {
      name: "search",
      size: 15
    }),
    placeholder: isGames ? 'Search your games…' : 'Search your library…',
    value: query,
    onChange: e => setQuery(e.target.value),
    size: "sm"
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      marginLeft: 'auto'
    }
  }, /*#__PURE__*/React.createElement(Button, {
    variant: showFilters || activeFilterCount ? 'primary' : 'secondary',
    size: "sm",
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "sliders",
      size: 15
    }),
    onClick: () => setShowFilters(s => !s)
  }, "Filters", activeFilterCount > 0 ? ` · ${activeFilterCount}` : ''), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      border: '1px solid var(--vee-line-strong)',
      borderRadius: 'var(--radius-sm)',
      overflow: 'hidden'
    }
  }, /*#__PURE__*/React.createElement(IconButton, {
    size: "sm",
    active: view === 'grid',
    "aria-label": "Grid",
    onClick: () => setView('grid')
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "grid",
    size: 15
  })), /*#__PURE__*/React.createElement(IconButton, {
    size: "sm",
    active: view === 'list',
    "aria-label": "List",
    onClick: () => setView('list')
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "list",
    size: 15
  }))), /*#__PURE__*/React.createElement("select", {
    value: sort,
    onChange: e => setSort(e.target.value),
    style: {
      appearance: 'none',
      background: 'var(--vee-surface-3)',
      border: '1px solid var(--vee-line-strong)',
      color: 'var(--text-body)',
      fontFamily: 'var(--font-mono)',
      fontSize: 12,
      padding: '7px 12px',
      borderRadius: 'var(--radius-sm)',
      cursor: 'pointer'
    }
  }, /*#__PURE__*/React.createElement("option", {
    value: "recent"
  }, "\u2193 Recent"), /*#__PURE__*/React.createElement("option", {
    value: "rating"
  }, "\u2193 Rating"), /*#__PURE__*/React.createElement("option", {
    value: "year"
  }, "\u2193 Year"), /*#__PURE__*/React.createElement("option", {
    value: "az"
  }, "\u2193 A-Z")), /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    size: "sm",
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "plus",
      size: 15,
      strokeWidth: 2.5
    }),
    onClick: onAdd
  }, isGames ? 'Add game' : 'Add title'))), showFilters && /*#__PURE__*/React.createElement(FilterPanel, {
    filters: filters,
    setFilters: setFilters,
    allGenres: allGenres,
    toggleGenre: toggleGenre,
    reset: resetFilters,
    activeCount: activeFilterCount,
    GROUPS: GROUPS,
    TYPE: TYPE,
    groupLabel: groupLabel,
    Icon: Icon,
    accent: accent
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '28px 32px 48px',
      maxWidth: 1280,
      margin: '0 auto'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 26
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 9,
      fontSize: 11,
      letterSpacing: 'var(--tracking-caps)',
      textTransform: 'uppercase',
      color: accent,
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 6,
      height: 6,
      background: accent,
      boxShadow: `0 0 8px ${accentGlow}`
    }
  }), isGames ? 'Games' : 'Media', " \xB7 ", isMain ? 'Dashboard' : 'Filtered'), /*#__PURE__*/React.createElement("h1", {
    style: {
      margin: 0,
      fontFamily: 'var(--font-display)',
      fontWeight: 400,
      fontSize: 52,
      color: 'var(--text-strong)',
      letterSpacing: 'var(--tracking-tight)',
      lineHeight: 1.0
    }
  }, query ? `“${query}”` : heading), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 10,
      fontSize: 12.5,
      color: 'var(--text-dim)'
    }
  }, query ? `${list.length} ${list.length === 1 ? 'match' : 'matches'}` : subs[active])), isMain && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: 14,
      marginBottom: 30
    }
  }, isGames ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(FancyStat, {
    icon: "hardDrive",
    label: "Installed",
    value: installed.length,
    accent: "var(--vee-azure)",
    bars: [3, 5, 4, 6, 4, 7, 5]
  }), /*#__PURE__*/React.createElement(FancyStat, {
    icon: "layers",
    label: "Genres",
    value: allGenres.length,
    accent: "var(--vee-cyan)",
    bars: [2, 4, 3, 5, 6, 4, 8]
  }), /*#__PURE__*/React.createElement(FancyStat, {
    icon: "archive",
    label: "Archived",
    value: archived.length,
    accent: "var(--vee-magenta)",
    bars: [4, 3, 5, 4, 6, 5, 7]
  }), /*#__PURE__*/React.createElement(FancyStat, {
    icon: "star",
    label: "Avg rating",
    value: avg,
    unit: "/5",
    accent: "var(--vee-amber)",
    bars: [5, 6, 5, 7, 6, 7, 6]
  })) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(FancyStat, {
    icon: "play",
    label: "Now watching",
    value: watching.length,
    accent: "var(--vee-green)",
    bars: [3, 5, 4, 6, 4, 7, 5]
  }), /*#__PURE__*/React.createElement(FancyStat, {
    icon: "clock",
    label: "Hours this month",
    value: totalHours,
    unit: "h",
    accent: "var(--vee-cyan)",
    bars: [2, 4, 3, 5, 6, 4, 8]
  }), /*#__PURE__*/React.createElement(FancyStat, {
    icon: "check",
    label: "Completed",
    value: completed.length,
    accent: "var(--vee-magenta)",
    bars: [4, 3, 5, 4, 6, 5, 7]
  }), /*#__PURE__*/React.createElement(FancyStat, {
    icon: "star",
    label: "Avg rating",
    value: avg,
    unit: "/5",
    accent: "var(--vee-amber)",
    bars: [5, 6, 5, 7, 6, 7, 6]
  }))), isGames ? installed.length > 0 && /*#__PURE__*/React.createElement("section", {
    style: {
      marginBottom: 34
    }
  }, /*#__PURE__*/React.createElement(SectionHead, {
    icon: "zap",
    title: "Recently played",
    count: installed.length,
    accent: accent
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridAutoFlow: 'column',
      gridAutoColumns: 'minmax(320px, 1fr)',
      gap: 16,
      overflowX: 'auto',
      overflowY: 'visible',
      padding: '6px 2px 14px',
      scrollbarWidth: 'thin'
    }
  }, installed.map(it => /*#__PURE__*/React.createElement(GameFeaturedCard, {
    key: it.id,
    item: it,
    onOpen: onOpen,
    Icon: Icon,
    Button: Button
  })))) : watching.length > 0 && /*#__PURE__*/React.createElement("section", {
    style: {
      marginBottom: 34
    }
  }, /*#__PURE__*/React.createElement(SectionHead, {
    icon: "zap",
    title: "Continue watching",
    count: watching.length,
    accent: accent
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridAutoFlow: 'column',
      gridAutoColumns: 'minmax(320px, 1fr)',
      gap: 16,
      overflowX: 'auto',
      overflowY: 'visible',
      padding: '6px 2px 14px',
      scrollbarWidth: 'thin'
    }
  }, watching.map(it => /*#__PURE__*/React.createElement(FeaturedCard, {
    key: it.id,
    item: it,
    type: TYPE[it.type],
    onOpen: onOpen,
    Icon: Icon,
    ProgressBar: ProgressBar,
    Button: Button
  })))), /*#__PURE__*/React.createElement(SectionHead, {
    icon: "grid",
    title: isGames ? 'All games' : 'All titles',
    count: list.length,
    accent: accent
  })), list.length === 0 ? /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '60px 0',
      textAlign: 'center',
      color: 'var(--text-dim)',
      border: '1px dashed var(--vee-line-strong)',
      borderRadius: 'var(--radius-md)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-pixel)',
      fontSize: 13,
      letterSpacing: 'var(--tracking-caps)',
      marginBottom: 8
    }
  }, isGames ? 'NO GAMES' : 'NO TITLES'), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12
    }
  }, "Nothing here yet. Add your first ", isGames ? 'game' : 'title', " to start tracking.")) : view === 'grid' ? /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(178px, 1fr))',
      gap: 18
    }
  }, paged.map(it => isGames ? /*#__PURE__*/React.createElement(GameCard, {
    key: it.id,
    title: it.title,
    cover: it.cover,
    icon: it.icon,
    status: it.status,
    platform: it.platform,
    gameType: it.gameType,
    year: it.year,
    genres: it.genres,
    rating: it.rating || undefined,
    hasLauncher: !!it.launcher,
    onClick: () => onOpen(it)
  }) : /*#__PURE__*/React.createElement(MediaCard, {
    key: it.id,
    title: it.title,
    type: it.type,
    status: it.status,
    cover: it.cover,
    value: it.value,
    total: it.total,
    unit: it.unit,
    rating: it.rating || undefined,
    subtitle: it.subtitle,
    showProgress: it.total > 0,
    onClick: () => onOpen(it)
  }))) : /*#__PURE__*/React.createElement(ListView, {
    items: paged,
    onOpen: onOpen,
    isGames: isGames,
    TYPE: TYPE,
    groupKey: groupKey
  }), list.length > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 16,
      marginTop: 26,
      flexWrap: 'wrap',
      fontFamily: 'var(--font-mono)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11.5,
      color: 'var(--text-dim)'
    }
  }, "Showing ", /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-strong)'
    }
  }, firstShown, "-", lastShown), " of ", list.length), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 18,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 9
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 10,
      letterSpacing: 'var(--tracking-caps)',
      textTransform: 'uppercase',
      color: 'var(--text-faint)'
    }
  }, "Per page"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      border: '1px solid var(--vee-line-strong)',
      borderRadius: 'var(--radius-sm)',
      overflow: 'hidden'
    }
  }, [6, 12, 18].map((n, i) => {
    const on = perPage === n;
    return /*#__PURE__*/React.createElement("button", {
      key: n,
      onClick: () => setPerPage(n),
      style: {
        padding: '6px 12px',
        fontFamily: 'var(--font-mono)',
        fontSize: 12,
        fontWeight: on ? 700 : 400,
        cursor: 'pointer',
        border: 'none',
        borderLeft: i ? '1px solid var(--vee-line-strong)' : 'none',
        background: on ? accent : 'var(--vee-surface-3)',
        color: on ? 'var(--accent-on)' : 'var(--text-body)',
        transition: 'background var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out)'
      }
    }, n);
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement(IconButton, {
    size: "sm",
    bordered: true,
    "aria-label": "Previous page",
    disabled: safePage <= 1,
    onClick: () => setPage(p => Math.max(1, p - 1))
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "chevL",
    size: 15
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12,
      color: 'var(--text-body)',
      whiteSpace: 'nowrap'
    }
  }, "Page ", /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-strong)'
    }
  }, safePage), " ", /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-faint)'
    }
  }, "/ ", totalPages)), /*#__PURE__*/React.createElement(IconButton, {
    size: "sm",
    bordered: true,
    "aria-label": "Next page",
    disabled: safePage >= totalPages,
    onClick: () => setPage(p => Math.min(totalPages, p + 1))
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "chevR",
    size: 15
  })))))));
}

/* ── Filter panel ── */
function FilterPanel({
  filters,
  setFilters,
  allGenres,
  toggleGenre,
  reset,
  activeCount,
  GROUPS,
  TYPE,
  groupLabel,
  Icon,
  accent
}) {
  const Label = ({
    children
  }) => /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 10,
      letterSpacing: 'var(--tracking-caps)',
      textTransform: 'uppercase',
      color: 'var(--text-dim)',
      display: 'block',
      marginBottom: 8
    }
  }, children);
  const chip = (on, c) => ({
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    padding: '5px 11px',
    cursor: 'pointer',
    fontFamily: 'var(--font-mono)',
    fontSize: 12,
    borderRadius: 'var(--radius-full)',
    border: `1px solid ${on ? c || accent : 'var(--vee-line-strong)'}`,
    background: on ? `color-mix(in srgb, ${c || accent} 18%, transparent)` : 'var(--vee-surface-2)',
    color: on ? 'var(--text-strong)' : 'var(--text-body)',
    transition: 'border-color var(--dur-fast), background var(--dur-fast)'
  });
  const yearInput = {
    width: 76,
    background: 'var(--vee-surface-3)',
    border: '1px solid var(--vee-line-strong)',
    color: 'var(--text-strong)',
    fontFamily: 'var(--font-mono)',
    fontSize: 12,
    padding: '6px 9px',
    borderRadius: 'var(--radius-sm)',
    outline: 'none'
  };
  return /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '16px 32px 18px',
      borderTop: '1px solid var(--vee-line)',
      background: 'color-mix(in srgb, var(--vee-surface-1) 60%, transparent)',
      display: 'grid',
      gridTemplateColumns: '1.4fr 1fr',
      gap: 22,
      alignItems: 'start'
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(Label, null, "Genre"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: 7
    }
  }, allGenres.map(g => {
    const on = filters.genres.includes(g);
    return /*#__PURE__*/React.createElement("span", {
      key: g,
      style: chip(on),
      onClick: () => toggleGenre(g)
    }, on && /*#__PURE__*/React.createElement(Icon, {
      name: "check",
      size: 12,
      strokeWidth: 3
    }), g);
  }), allGenres.length === 0 && /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      color: 'var(--text-faint)'
    }
  }, "No genres tagged yet."))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 16
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(Label, null, groupLabel), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: 7
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: chip(filters.group === 'all'),
    onClick: () => setFilters(f => ({
      ...f,
      group: 'all'
    }))
  }, "All"), GROUPS.map(t => /*#__PURE__*/React.createElement("span", {
    key: t,
    style: chip(filters.group === t, TYPE[t] && TYPE[t].c),
    onClick: () => setFilters(f => ({
      ...f,
      group: t
    }))
  }, /*#__PURE__*/React.createElement(Icon, {
    name: TYPE[t] && TYPE[t].icon || 'tv',
    size: 12
  }), t)))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 26,
      flexWrap: 'wrap',
      alignItems: 'flex-start'
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(Label, null, "Min rating"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 4
    }
  }, [1, 2, 3, 4, 5].map(n => {
    const on = filters.minRating >= n;
    return /*#__PURE__*/React.createElement("span", {
      key: n,
      onClick: () => setFilters(f => ({
        ...f,
        minRating: f.minRating === n ? 0 : n
      })),
      style: {
        cursor: 'pointer',
        color: on ? 'var(--vee-amber)' : 'var(--text-faint)',
        display: 'flex'
      },
      title: `${n}+ stars`
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "star",
      size: 18,
      fill: on ? 'var(--vee-amber)' : 'none',
      strokeWidth: 1.5
    }));
  }), filters.minRating > 0 && /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      color: 'var(--text-dim)',
      alignSelf: 'center',
      marginLeft: 4
    }
  }, filters.minRating, "+"))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(Label, null, "Year"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 7
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "calendar",
    size: 14,
    style: {
      color: 'var(--text-dim)'
    }
  }), /*#__PURE__*/React.createElement("input", {
    type: "number",
    placeholder: "from",
    value: filters.yearFrom,
    onChange: e => setFilters(f => ({
      ...f,
      yearFrom: e.target.value
    })),
    style: yearInput
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-faint)'
    }
  }, "-"), /*#__PURE__*/React.createElement("input", {
    type: "number",
    placeholder: "to",
    value: filters.yearTo,
    onChange: e => setFilters(f => ({
      ...f,
      yearTo: e.target.value
    })),
    style: yearInput
  }))))), activeCount > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      gridColumn: '1 / -1',
      display: 'flex',
      justifyContent: 'flex-end',
      borderTop: '1px solid var(--vee-line)',
      paddingTop: 12
    }
  }, /*#__PURE__*/React.createElement("span", {
    onClick: reset,
    style: {
      cursor: 'pointer',
      fontSize: 11.5,
      color: 'var(--link)',
      display: 'flex',
      alignItems: 'center',
      gap: 6
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "x",
    size: 13
  }), " Clear ", activeCount, " filter", activeCount > 1 ? 's' : '')));
}
function SectionHead({
  icon,
  title,
  count,
  accent
}) {
  const {
    Icon
  } = window;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: accent || 'var(--vee-green)',
      display: 'flex',
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: icon,
    size: 16
  })), /*#__PURE__*/React.createElement("h2", {
    style: {
      margin: 0,
      flexShrink: 0,
      fontFamily: 'var(--font-display)',
      fontWeight: 400,
      fontSize: 26,
      color: 'var(--text-strong)',
      letterSpacing: 'var(--tracking-tight)',
      lineHeight: 1,
      whiteSpace: 'nowrap'
    }
  }, title), /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1,
      height: 1,
      background: 'var(--vee-line)'
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      flexShrink: 0,
      fontSize: 11,
      color: 'var(--text-dim)',
      background: 'var(--vee-surface-2)',
      border: '1px solid var(--vee-line)',
      borderRadius: 'var(--radius-full)',
      padding: '2px 9px'
    }
  }, count));
}
function FancyStat({
  icon,
  label,
  value,
  unit,
  accent,
  bars
}) {
  const {
    Icon
  } = window;
  const max = Math.max(...bars);
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      overflow: 'hidden',
      background: 'var(--vee-surface-1)',
      border: '1px solid var(--vee-line)',
      borderRadius: 'var(--radius-md)',
      padding: '15px 16px 14px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      fontSize: 10,
      letterSpacing: 'var(--tracking-caps)',
      textTransform: 'uppercase',
      color: 'var(--text-dim)',
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: accent,
      display: 'flex'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: icon,
    size: 13
  })), label), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flexShrink: 0,
      whiteSpace: 'nowrap',
      fontFamily: 'var(--font-display)',
      fontWeight: 400,
      fontSize: 40,
      lineHeight: 0.8,
      color: 'var(--text-strong)'
    }
  }, value, unit && /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 13,
      color: 'var(--text-dim)',
      marginLeft: 3
    }
  }, unit)), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'flex-end',
      gap: 3,
      height: 26,
      flexShrink: 0
    }
  }, bars.map((b, i) => /*#__PURE__*/React.createElement("span", {
    key: i,
    style: {
      width: 5,
      height: `${b / max * 100}%`,
      background: i === bars.length - 1 ? accent : 'var(--vee-surface-3)',
      borderRadius: 1
    }
  })))));
}

/* ── Wide featured "continue watching" card (media) ── */
function FeaturedCard({
  item,
  type,
  onOpen,
  Icon,
  ProgressBar,
  Button
}) {
  const [hover, setHover] = React.useState(false);
  const initials = item.title.replace(/[^A-Za-z0-9 ]/g, '').split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  const pct = item.total > 0 ? Math.round(item.value / item.total * 100) : 0;
  return /*#__PURE__*/React.createElement("article", {
    onClick: () => onOpen(item),
    onMouseEnter: () => setHover(true),
    onMouseLeave: () => setHover(false),
    style: {
      position: 'relative',
      height: 184,
      borderRadius: 'var(--radius-md)',
      overflow: 'hidden',
      cursor: 'pointer',
      border: '1px solid var(--vee-line)',
      borderColor: hover ? type.c : 'var(--vee-line)',
      background: `radial-gradient(120% 130% at 78% 12%, color-mix(in srgb, ${type.c} 30%, var(--vee-surface-2)), var(--vee-surface-1))`,
      transition: 'border-color var(--dur-med) var(--ease-out), transform var(--dur-med) var(--ease-out)',
      transform: hover ? 'translateY(-3px)' : 'none'
    }
  }, item.cover && /*#__PURE__*/React.createElement("img", {
    src: item.cover,
    alt: "",
    style: {
      position: 'absolute',
      inset: 0,
      width: '100%',
      height: '100%',
      objectFit: 'cover',
      objectPosition: 'top',
      opacity: 0.55
    }
  }), !item.cover && /*#__PURE__*/React.createElement("span", {
    style: {
      position: 'absolute',
      right: -6,
      top: -18,
      fontFamily: 'var(--font-display)',
      fontWeight: 400,
      fontSize: 150,
      lineHeight: 1,
      color: 'rgba(255,255,255,.07)',
      pointerEvents: 'none'
    }
  }, initials), /*#__PURE__*/React.createElement("span", {
    style: {
      position: 'absolute',
      inset: 0,
      background: 'linear-gradient(90deg, rgba(7,8,10,.86) 30%, transparent)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      height: '100%',
      padding: 18,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: type.c,
      display: 'flex'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: type.icon,
    size: 15
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-pixel)',
      fontSize: 9,
      letterSpacing: 'var(--tracking-caps)',
      color: type.c
    }
  }, item.type), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      color: 'var(--text-faint)'
    }
  }, "\xB7 ", item.subtitle)), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 400,
      fontSize: 30,
      color: 'var(--text-strong)',
      lineHeight: 1,
      marginBottom: 12,
      letterSpacing: 'var(--tracking-tight)'
    }
  }, item.title), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      maxWidth: 200
    }
  }, /*#__PURE__*/React.createElement(ProgressBar, {
    value: item.value,
    total: item.total,
    showCount: false
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      color: 'var(--text-body)'
    }
  }, item.value, "/", item.total, " ", item.unit, " \xB7 ", pct, "%")))), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      top: 14,
      right: 14,
      opacity: hover ? 1 : 0,
      transform: hover ? 'none' : 'translateY(-4px)',
      transition: 'opacity var(--dur-med) var(--ease-out), transform var(--dur-med) var(--ease-out)'
    }
  }, /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    size: "sm",
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "play",
      size: 13,
      fill: "var(--accent-on)",
      strokeWidth: 0
    })
  }, "Resume")));
}

/* ── Wide featured "recently played" card (games) ── */
function GameFeaturedCard({
  item,
  onOpen,
  Icon,
  Button
}) {
  const [hover, setHover] = React.useState(false);
  const initials = item.title.replace(/[^A-Za-z0-9 ]/g, '').split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  const c = 'var(--vee-azure)';
  return /*#__PURE__*/React.createElement("article", {
    onClick: () => onOpen(item),
    onMouseEnter: () => setHover(true),
    onMouseLeave: () => setHover(false),
    style: {
      position: 'relative',
      height: 184,
      borderRadius: 'var(--radius-md)',
      overflow: 'hidden',
      cursor: 'pointer',
      border: '1px solid var(--vee-line)',
      borderColor: hover ? c : 'var(--vee-line)',
      background: `radial-gradient(120% 130% at 78% 12%, color-mix(in srgb, ${c} 30%, var(--vee-surface-2)), var(--vee-surface-1))`,
      transition: 'border-color var(--dur-med) var(--ease-out), transform var(--dur-med) var(--ease-out)',
      transform: hover ? 'translateY(-3px)' : 'none'
    }
  }, item.cover && /*#__PURE__*/React.createElement("img", {
    src: item.cover,
    alt: "",
    style: {
      position: 'absolute',
      inset: 0,
      width: '100%',
      height: '100%',
      objectFit: 'cover',
      objectPosition: 'top',
      opacity: 0.55
    }
  }), !item.cover && /*#__PURE__*/React.createElement("span", {
    style: {
      position: 'absolute',
      right: -6,
      top: -18,
      fontFamily: 'var(--font-display)',
      fontWeight: 400,
      fontSize: 150,
      lineHeight: 1,
      color: 'rgba(255,255,255,.07)',
      pointerEvents: 'none'
    }
  }, initials), /*#__PURE__*/React.createElement("span", {
    style: {
      position: 'absolute',
      inset: 0,
      background: 'linear-gradient(90deg, rgba(7,8,10,.88) 32%, transparent)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      height: '100%',
      padding: 18,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 9
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 28,
      height: 28,
      flex: 'none',
      borderRadius: 'var(--radius-sm)',
      overflow: 'hidden',
      border: '1px solid var(--vee-line-strong)',
      background: 'var(--vee-surface-2)',
      display: 'grid',
      placeItems: 'center'
    }
  }, item.icon ? /*#__PURE__*/React.createElement("img", {
    src: item.icon,
    alt: "",
    style: {
      width: '100%',
      height: '100%',
      objectFit: 'cover'
    }
  }) : /*#__PURE__*/React.createElement(Icon, {
    name: "gamepad",
    size: 15,
    style: {
      color: c
    }
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-pixel)',
      fontSize: 9,
      letterSpacing: 'var(--tracking-caps)',
      color: c
    }
  }, item.gameType), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      color: 'var(--text-faint)'
    }
  }, "\xB7 ", item.platform)), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 400,
      fontSize: 30,
      color: 'var(--text-strong)',
      lineHeight: 1,
      marginBottom: 10,
      letterSpacing: 'var(--tracking-tight)'
    }
  }, item.title), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 14,
      fontSize: 11,
      color: 'var(--text-body)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 5
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "layers",
    size: 12,
    style: {
      color: 'var(--text-dim)'
    }
  }), item.genres && item.genres.length ? item.genres.slice(0, 2).join(' · ') : item.platform), /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 5,
      color: 'var(--text-dim)'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "refresh",
    size: 11
  }), item.lastPlayed)))), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      top: 14,
      right: 14,
      opacity: hover ? 1 : 0,
      transform: hover ? 'none' : 'translateY(-4px)',
      transition: 'opacity var(--dur-med) var(--ease-out), transform var(--dur-med) var(--ease-out)'
    }
  }, /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    size: "sm",
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "play",
      size: 13,
      fill: "var(--accent-on)",
      strokeWidth: 0
    })
  }, "Launch")));
}
function ListView({
  items,
  onOpen,
  isGames,
  TYPE,
  groupKey
}) {
  const DS = window.VeeDesignSystem_330a50;
  const {
    Badge,
    ProgressBar,
    Rating
  } = DS;
  const {
    Icon
  } = window;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      border: '1px solid var(--vee-line)',
      borderRadius: 'var(--radius-md)',
      overflow: 'hidden'
    }
  }, items.map((it, i) => /*#__PURE__*/React.createElement("div", {
    key: it.id,
    onClick: () => onOpen(it),
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr 130px 150px 90px 24px',
      alignItems: 'center',
      gap: 16,
      padding: '13px 18px',
      cursor: 'pointer',
      borderTop: i ? '1px solid var(--vee-line)' : 'none',
      background: 'var(--vee-surface-1)'
    },
    onMouseEnter: e => e.currentTarget.style.background = 'var(--vee-surface-2)',
    onMouseLeave: e => e.currentTarget.style.background = 'var(--vee-surface-1)'
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: TYPE[it[groupKey]] && TYPE[it[groupKey]].c || 'var(--vee-azure)',
      display: 'flex'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: isGames ? 'gamepad' : TYPE[it.type] && TYPE[it.type].icon || 'tv',
    size: 16
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 14,
      color: 'var(--text-strong)',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    }
  }, it.title), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      color: 'var(--text-faint)'
    }
  }, it.year)), /*#__PURE__*/React.createElement(Badge, {
    status: it.status
  }), isGames ? /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      color: 'var(--text-dim)'
    }
  }, it.genres && it.genres.length ? it.genres.slice(0, 2).join(' · ') : it.gameType) : it.total > 0 ? /*#__PURE__*/React.createElement(ProgressBar, {
    value: it.value,
    total: it.total,
    showCount: false
  }) : /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      color: 'var(--text-dim)'
    }
  }, it.subtitle), it.rating ? /*#__PURE__*/React.createElement(Rating, {
    value: it.rating,
    size: 13,
    showValue: false
  }) : /*#__PURE__*/React.createElement("span", null), /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-dim)',
      display: 'flex',
      justifyContent: 'flex-end'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "chevR",
    size: 16
  })))));
}
window.LibraryScreen = LibraryScreen;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/vee-app/LibraryScreen.jsx", error: String((e && e.message) || e) }); }

// ui_kits/vee-app/SettingsModal.jsx
try { (() => {
/* SettingsModal: local desktop settings for Vee. No accounts, no login: this
   app runs on the user's machine, so settings are profile + local paths + data.
   Tabs: Profile (name, username, avatar), Games (default install / ROM dirs,
   emulator), Data (export library, storage location). */

/* Export your full library to a portable JSON file: generated locally. */
function ExportModal({
  open,
  onClose,
  items,
  profile
}) {
  const DS = window.VeeDesignSystem_330a50;
  const {
    Dialog,
    Button
  } = DS;
  const {
    Icon
  } = window;
  const [phase, setPhase] = React.useState('confirm'); // confirm | working | done
  React.useEffect(() => {
    if (open) setPhase('confirm');
  }, [open]);
  const fname = `vee-export-${new Date().toISOString().slice(0, 10)}.json`;
  const run = () => {
    setPhase('working');
    setTimeout(() => {
      try {
        const payload = JSON.stringify({
          exportedAt: new Date().toISOString(),
          profile,
          items
        }, null, 2);
        const blob = new Blob([payload], {
          type: 'application/json'
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fname;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } catch (e) {/* noop in sandbox */}
      setPhase('done');
    }, 1100);
  };
  return /*#__PURE__*/React.createElement(Dialog, {
    open: open,
    onClose: onClose,
    width: 440,
    title: "export-data.sh",
    footer: phase === 'confirm' ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      onClick: onClose
    }, "Cancel"), /*#__PURE__*/React.createElement(Button, {
      variant: "primary",
      onClick: run,
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "download",
        size: 15
      })
    }, "[ EXPORT ]")) : phase === 'done' ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Button, {
      variant: "primary",
      block: true,
      onClick: onClose,
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "check",
        size: 15,
        strokeWidth: 2.5
      })
    }, "[ DONE ]")) : null
  }, phase === 'confirm' ? /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 14
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      color: 'var(--text-body)',
      lineHeight: 1.6
    }
  }, "Export your full library and profile as a portable JSON file. Everything stays on this machine."), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      background: 'var(--vee-surface-3)',
      border: '1px solid var(--vee-line)',
      borderRadius: 'var(--radius-sm)',
      padding: '12px 14px'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-dim)',
      display: 'flex'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "terminal",
    size: 18
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12.5,
      color: 'var(--text-strong)'
    }
  }, fname), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: 'var(--text-dim)'
    }
  }, items.length, " titles \xB7 local profile")))) : /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 14,
      padding: '14px 0',
      textAlign: 'center'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 54,
      height: 54,
      display: 'grid',
      placeItems: 'center',
      borderRadius: '50%',
      background: 'var(--vee-surface-3)',
      border: '1px solid var(--vee-line-strong)',
      color: phase === 'done' ? 'var(--vee-green)' : 'var(--vee-cyan)'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: phase === 'done' ? 'check' : 'download',
    size: 26,
    strokeWidth: phase === 'done' ? 3 : 2
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 400,
      fontSize: 22,
      color: 'var(--text-strong)',
      marginBottom: 6
    }
  }, phase === 'done' ? 'Export ready' : 'Packaging export…'), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: 'var(--text-dim)'
    }
  }, phase === 'done' ? `${fname} downloaded` : 'serializing your library'))));
}
function ImportModal({
  open,
  onClose,
  onImport
}) {
  const DS = window.VeeDesignSystem_330a50;
  const {
    Dialog,
    Button
  } = DS;
  const {
    Icon
  } = window;
  const [phase, setPhase] = React.useState('pick'); // pick | preview | done | error
  const [parsed, setParsed] = React.useState(null);
  const [err, setErr] = React.useState('');
  const fileRef = React.useRef(null);
  React.useEffect(() => {
    if (open) {
      setPhase('pick');
      setParsed(null);
      setErr('');
    }
  }, [open]);
  const onFile = e => {
    const f = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const data = JSON.parse(String(r.result));
        const items = Array.isArray(data) ? data : Array.isArray(data.items) ? data.items : null;
        if (!items) throw new Error('no items');
        const games = items.filter(i => i.domain === 'game').length;
        setParsed({
          items,
          media: items.length - games,
          games,
          profile: data.profile || null,
          fname: f.name
        });
        setPhase('preview');
      } catch (e2) {
        setErr('Not a valid Vee export: expected JSON with an "items" array.');
        setPhase('error');
      }
    };
    r.readAsText(f);
  };
  const apply = () => {
    onImport && onImport(parsed);
    setPhase('done');
  };
  return /*#__PURE__*/React.createElement(Dialog, {
    open: open,
    onClose: onClose,
    width: 440,
    title: "import-data.sh",
    footer: phase === 'pick' ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      onClick: onClose
    }, "Cancel"), /*#__PURE__*/React.createElement(Button, {
      variant: "primary",
      onClick: () => fileRef.current && fileRef.current.click(),
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "upload",
        size: 15
      })
    }, "[ CHOOSE FILE ]")) : phase === 'preview' ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      onClick: () => setPhase('pick'),
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "chevL",
        size: 14
      })
    }, "Back"), /*#__PURE__*/React.createElement(Button, {
      variant: "primary",
      onClick: apply,
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "check",
        size: 15,
        strokeWidth: 2.5
      })
    }, "[ MERGE ", parsed.items.length, " ]")) : phase === 'error' ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      onClick: onClose
    }, "Dismiss"), /*#__PURE__*/React.createElement(Button, {
      variant: "primary",
      onClick: () => fileRef.current && fileRef.current.click(),
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "refresh",
        size: 15
      })
    }, "[ TRY AGAIN ]")) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Button, {
      variant: "primary",
      block: true,
      onClick: onClose,
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "check",
        size: 15,
        strokeWidth: 2.5
      })
    }, "[ DONE ]"))
  }, /*#__PURE__*/React.createElement("input", {
    ref: fileRef,
    type: "file",
    accept: "application/json,.json",
    onChange: onFile,
    style: {
      display: 'none'
    }
  }), phase === 'pick' && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 14
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      color: 'var(--text-body)',
      lineHeight: 1.6
    }
  }, "Import a Vee export (.json). Titles merge into your library: matching IDs are updated, new ones are added."), /*#__PURE__*/React.createElement("button", {
    onClick: () => fileRef.current && fileRef.current.click(),
    style: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 10,
      padding: '26px 14px',
      cursor: 'pointer',
      background: 'var(--vee-surface-3)',
      border: '1px dashed var(--vee-line-strong)',
      borderRadius: 'var(--radius-md)',
      color: 'var(--text-dim)',
      fontFamily: 'var(--font-mono)'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "upload",
    size: 26,
    style: {
      color: 'var(--vee-green)'
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12
    }
  }, "Click to choose a ", /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-strong)'
    }
  }, ".json"), " file"))), phase === 'preview' && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 14
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      background: 'var(--vee-surface-3)',
      border: '1px solid var(--vee-line)',
      borderRadius: 'var(--radius-sm)',
      padding: '12px 14px'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--vee-green)',
      display: 'flex'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "terminal",
    size: 18
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12.5,
      color: 'var(--text-strong)',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    }
  }, parsed.fname), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: 'var(--text-dim)'
    }
  }, parsed.items.length, " titles \xB7 ", parsed.media, " media \xB7 ", parsed.games, " games", parsed.profile ? ' · profile' : ''))), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11.5,
      color: 'var(--text-faint)',
      lineHeight: 1.6
    }
  }, "Merging keeps everything you already have and overwrites only titles with the same ID.")), phase === 'error' && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      fontSize: 12.5,
      color: 'var(--vee-red)',
      background: 'rgba(255,107,107,.1)',
      border: '1px solid #7a3535',
      borderRadius: 'var(--radius-sm)',
      padding: '12px 14px',
      lineHeight: 1.5
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "alert",
    size: 16
  }), " ", err), phase === 'done' && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 14,
      padding: '14px 0',
      textAlign: 'center'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 54,
      height: 54,
      display: 'grid',
      placeItems: 'center',
      borderRadius: '50%',
      background: 'var(--vee-surface-3)',
      border: '1px solid var(--vee-line-strong)',
      color: 'var(--vee-green)'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "check",
    size: 26,
    strokeWidth: 3
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 400,
      fontSize: 22,
      color: 'var(--text-strong)',
      marginBottom: 6
    }
  }, "Library updated"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: 'var(--text-dim)'
    }
  }, "Merged ", parsed.items.length, " titles from ", parsed.fname))));
}
function SettingsModal({
  open,
  onClose,
  account,
  setAccount,
  items,
  onImport,
  onReplayWelcome
}) {
  const DS = window.VeeDesignSystem_330a50;
  const {
    Dialog,
    Button,
    Input,
    Select,
    Switch
  } = DS;
  const {
    Icon
  } = window;
  const [tab, setTab] = React.useState('profile');
  const [sub, setSub] = React.useState(null); // export
  const [flash, setFlash] = React.useState('');
  const avatarRef = React.useRef(null);
  React.useEffect(() => {
    if (open) {
      setTab('profile');
      setSub(null);
      setFlash('');
    }
  }, [open]);
  React.useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(''), 2200);
    return () => clearTimeout(t);
  }, [flash]);
  const set = (k, v) => setAccount(a => ({
    ...a,
    [k]: v
  }));
  const onAvatar = e => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      set('avatar', r.result);
      setFlash('Avatar updated');
    };
    r.readAsDataURL(f);
    e.target.value = '';
  };
  const genKey = () => {
    const hex = '0123456789abcdef';
    let s = '';
    for (let i = 0; i < 32; i++) s += hex[Math.floor(Math.random() * 16)];
    return 'vee_sk_' + s;
  };
  const setMcp = on => setAccount(a => ({
    ...a,
    mcpEnabled: on,
    mcpKey: a.mcpKey || genKey()
  }));
  const regenKey = () => {
    setAccount(a => ({
      ...a,
      mcpKey: genKey()
    }));
    setFlash('New key generated');
  };
  const copy = text => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text);else {
        const t = document.createElement('textarea');
        t.value = text;
        t.style.position = 'fixed';
        t.style.opacity = '0';
        document.body.appendChild(t);
        t.select();
        document.execCommand('copy');
        t.remove();
      }
    } catch (e) {}
    setFlash('Copied to clipboard');
  };
  const name = account.displayName || account.username || 'operator';
  const initials = name.replace(/[^A-Za-z0-9 ]/g, '').split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase() || 'OP';
  const TABS = [{
    id: 'profile',
    label: 'Profile',
    icon: 'settings'
  }, {
    id: 'games',
    label: 'Games',
    icon: 'gamepad'
  }, {
    id: 'theme',
    label: 'Theme',
    icon: 'sliders'
  }, {
    id: 'mcp',
    label: 'MCP',
    icon: 'server'
  }, {
    id: 'data',
    label: 'Data',
    icon: 'terminal'
  }];
  const SectionLabel = ({
    children
  }) => /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 10,
      letterSpacing: 'var(--tracking-caps)',
      textTransform: 'uppercase',
      color: 'var(--text-faint)',
      marginBottom: 12
    }
  }, children);
  const Card = ({
    children,
    style
  }) => /*#__PURE__*/React.createElement("div", {
    style: {
      background: 'var(--vee-surface-2)',
      border: '1px solid var(--vee-line)',
      borderRadius: 'var(--radius-md)',
      padding: 16,
      ...style
    }
  }, children);
  const Field = ({
    icon,
    label,
    value,
    onChange,
    placeholder,
    mono
  }) => /*#__PURE__*/React.createElement(Input, {
    label: label,
    showPrefix: true,
    prefix: /*#__PURE__*/React.createElement(Icon, {
      name: icon,
      size: 14
    }),
    value: value || '',
    onChange: e => onChange(e.target.value),
    placeholder: placeholder,
    style: mono ? {
      fontFamily: 'var(--font-mono)'
    } : undefined
  });
  const CopyField = ({
    label,
    value
  }) => /*#__PURE__*/React.createElement("div", null, label && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 10,
      letterSpacing: 'var(--tracking-caps)',
      textTransform: 'uppercase',
      color: 'var(--text-faint)',
      marginBottom: 6
    }
  }, label), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8,
      alignItems: 'center'
    }
  }, /*#__PURE__*/React.createElement("code", {
    style: {
      flex: 1,
      minWidth: 0,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      fontFamily: 'var(--font-mono)',
      fontSize: 12.5,
      color: 'var(--text-strong)',
      background: 'var(--vee-surface-3)',
      border: '1px solid var(--vee-line-strong)',
      borderRadius: 'var(--radius-sm)',
      padding: '9px 11px'
    }
  }, value), /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    size: "sm",
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "copy",
      size: 14
    }),
    onClick: () => copy(value)
  }, "Copy")));

  /* Accent picker: preset swatches + a custom color well + reset to brand. */
  const ThemeColor = ({
    label,
    hint,
    value,
    fallback,
    presets,
    onPick,
    onReset
  }) => {
    const cur = value || fallback;
    return /*#__PURE__*/React.createElement(Card, {
      style: {
        display: 'flex',
        flexDirection: 'column',
        gap: 15
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 13
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        width: 44,
        height: 44,
        flex: 'none',
        borderRadius: 'var(--radius-sm)',
        background: cur,
        border: '1px solid var(--vee-line-strong)',
        boxShadow: `0 0 14px color-mix(in srgb, ${cur} 45%, transparent)`,
        transition: 'background var(--dur-med) var(--ease-out), box-shadow var(--dur-med) var(--ease-out)'
      }
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        flex: 1,
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 13,
        color: 'var(--text-strong)'
      }
    }, label), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 11,
        color: 'var(--text-dim)',
        marginTop: 2,
        lineHeight: 1.5
      }
    }, hint)), /*#__PURE__*/React.createElement("code", {
      style: {
        fontFamily: 'var(--font-mono)',
        fontSize: 12,
        color: 'var(--text-body)',
        background: 'var(--vee-surface-3)',
        border: '1px solid var(--vee-line-strong)',
        borderRadius: 'var(--radius-sm)',
        padding: '5px 9px',
        textTransform: 'uppercase',
        flex: 'none'
      }
    }, cur)), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 9,
        flexWrap: 'wrap'
      }
    }, presets.map(c => {
      const on = cur.toLowerCase() === c.toLowerCase();
      return /*#__PURE__*/React.createElement("button", {
        key: c,
        type: "button",
        onClick: () => onPick(c),
        title: c,
        "aria-label": `use ${c}`,
        style: {
          width: 26,
          height: 26,
          flex: 'none',
          borderRadius: '50%',
          background: c,
          cursor: 'pointer',
          padding: 0,
          border: '2px solid ' + (on ? 'var(--text-strong)' : 'var(--vee-line)'),
          boxShadow: on ? `0 0 0 2px var(--vee-bg), 0 0 10px color-mix(in srgb, ${c} 55%, transparent)` : 'none'
        }
      });
    }), /*#__PURE__*/React.createElement("label", {
      style: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: 7,
        fontSize: 11,
        color: 'var(--text-dim)',
        cursor: 'pointer',
        fontFamily: 'var(--font-mono)'
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        position: 'relative',
        width: 26,
        height: 26,
        flex: 'none',
        borderRadius: '50%',
        display: 'grid',
        placeItems: 'center',
        border: '1px dashed var(--vee-line-strong)',
        color: 'var(--text-dim)',
        overflow: 'hidden'
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "plus",
      size: 13
    }), /*#__PURE__*/React.createElement("input", {
      type: "color",
      value: cur,
      onChange: e => onPick(e.target.value),
      "aria-label": `${label} custom color`,
      style: {
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        opacity: 0,
        cursor: 'pointer',
        border: 'none',
        padding: 0
      }
    })), "Custom"), value && /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: onReset,
      style: {
        marginLeft: 'auto',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        background: 'transparent',
        border: 'none',
        color: 'var(--link)',
        fontFamily: 'var(--font-mono)',
        fontSize: 11,
        cursor: 'pointer',
        padding: 0
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "refresh",
      size: 12
    }), " Reset")));
  };
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Dialog, {
    open: open,
    onClose: onClose,
    width: 680,
    title: "settings.sh",
    className: "vee-settings"
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '168px 1fr',
      gap: 0,
      margin: '-22px -24px',
      minHeight: 420
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      borderRight: '1px solid var(--vee-line)',
      padding: 14,
      display: 'flex',
      flexDirection: 'column',
      gap: 3,
      background: 'var(--vee-surface-1)'
    }
  }, TABS.map(t => {
    const on = tab === t.id;
    return /*#__PURE__*/React.createElement("div", {
      key: t.id,
      onClick: () => setTab(t.id),
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '9px 11px',
        borderRadius: 'var(--radius-sm)',
        cursor: 'pointer',
        fontSize: 12.5,
        color: on ? 'var(--accent-on)' : 'var(--text-body)',
        background: on ? 'var(--vee-green)' : 'transparent',
        fontWeight: on ? 700 : 400
      },
      onMouseEnter: e => {
        if (!on) e.currentTarget.style.background = 'var(--vee-surface-3)';
      },
      onMouseLeave: e => {
        if (!on) e.currentTarget.style.background = 'transparent';
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: t.icon,
      size: 15
    }), /*#__PURE__*/React.createElement("span", null, t.label));
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 'auto',
      fontSize: 10,
      color: 'var(--text-faint)',
      padding: '8px 11px'
    }
  }, "vee v1.0 \xB7 local")), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '20px 22px',
      overflowY: 'auto',
      maxHeight: '70vh'
    }
  }, tab === 'profile' && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 22
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 16
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 64,
      height: 64,
      flex: 'none',
      overflow: 'hidden',
      display: 'grid',
      placeItems: 'center',
      background: 'var(--vee-surface-3)',
      border: '1px solid var(--vee-line-strong)',
      borderRadius: 'var(--radius-md)',
      fontFamily: 'var(--font-pixel)',
      fontSize: 21,
      color: 'var(--vee-green)'
    }
  }, account.avatar ? /*#__PURE__*/React.createElement("img", {
    src: account.avatar,
    alt: "",
    style: {
      width: '100%',
      height: '100%',
      objectFit: 'cover'
    }
  }) : initials), /*#__PURE__*/React.createElement("div", {
    style: {
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 400,
      fontSize: 26,
      color: 'var(--text-strong)',
      lineHeight: 1
    }
  }, name), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: 'var(--vee-green)',
      marginTop: 6
    }
  }, "@", account.username || 'operator'), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8,
      marginTop: 11
    }
  }, /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    size: "sm",
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "upload",
      size: 13
    }),
    onClick: () => avatarRef.current && avatarRef.current.click()
  }, "Upload icon"), account.avatar && /*#__PURE__*/React.createElement(Button, {
    variant: "ghost",
    size: "sm",
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "x",
      size: 13
    }),
    onClick: () => {
      set('avatar', '');
      setFlash('Avatar removed');
    }
  }, "Remove"))), /*#__PURE__*/React.createElement("input", {
    ref: avatarRef,
    type: "file",
    accept: "image/*",
    onChange: onAvatar,
    style: {
      display: 'none'
    }
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(SectionLabel, null, "Identity"), /*#__PURE__*/React.createElement(Card, {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 14
    }
  }, /*#__PURE__*/React.createElement(Field, {
    icon: "note",
    label: "Display name",
    value: account.displayName,
    onChange: v => set('displayName', v),
    placeholder: "Op Erator"
  }), /*#__PURE__*/React.createElement(Field, {
    icon: "terminal",
    label: "Username",
    value: account.username,
    onChange: v => set('username', v),
    placeholder: "operator",
    mono: true
  })))), tab === 'games' && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 22
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(SectionLabel, null, "Default locations"), /*#__PURE__*/React.createElement(Card, {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 14
    }
  }, /*#__PURE__*/React.createElement(Field, {
    icon: "folder",
    label: "Default game disk / install folder",
    value: account.defaultGameDir,
    onChange: v => set('defaultGameDir', v),
    placeholder: "D:\\\\Games",
    mono: true
  }), /*#__PURE__*/React.createElement(Field, {
    icon: "hardDrive",
    label: "ROM library folder (emulated)",
    value: account.defaultRomDir,
    onChange: v => set('defaultRomDir', v),
    placeholder: "D:\\\\ROMs",
    mono: true
  }))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(SectionLabel, null, "Emulator"), /*#__PURE__*/React.createElement(Card, null, /*#__PURE__*/React.createElement(Select, {
    label: "Default emulator for ROMs",
    value: account.defaultEmulator || 'RetroArch',
    onChange: e => set('defaultEmulator', e.target.value),
    options: ['RetroArch', 'Dolphin', 'PCSX2', 'DuckStation', 'Cemu', 'Ryujinx', 'Other']
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: 'var(--text-faint)',
      lineHeight: 1.6,
      marginTop: 12
    }
  }, "Emulated titles launch through this program with the ROM path appended. Native games run their executable directly.")))), tab === 'theme' && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 22
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(SectionLabel, null, "Accent colors"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 14
    }
  }, /*#__PURE__*/React.createElement(ThemeColor, {
    label: "Media accent",
    hint: "The phosphor-green brand color: sidebar, badges, glows & focus rings in the Media domain.",
    value: account.mediaColor,
    fallback: "#4ee98a",
    presets: ['#4ee98a', '#6bffa3', '#5cc8e8', '#f5c451', '#e16bd0', '#ff6b6b'],
    onPick: c => {
      set('mediaColor', c);
      setFlash('Media accent updated');
    },
    onReset: () => {
      set('mediaColor', '');
      setFlash('Media accent reset');
    }
  }), /*#__PURE__*/React.createElement(ThemeColor, {
    label: "Games accent",
    hint: "The blue signature for the Games domain: sidebar, cards, and the boot \u201Cgames module\u201D step.",
    value: account.gamesColor,
    fallback: "#4d8bff",
    presets: ['#4d8bff', '#7aa8ff', '#a06bff', '#5cc8e8', '#4ee98a', '#e16bd0'],
    onPick: c => {
      set('gamesColor', c);
      setFlash('Games accent updated');
    },
    onReset: () => {
      set('gamesColor', '');
      setFlash('Games accent reset');
    }
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: 'var(--text-faint)',
      lineHeight: 1.6
    }
  }, "Accents apply instantly across the whole app and persist on this machine. Switch domains in the sidebar to preview each one live.")), tab === 'mcp' && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 22
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(SectionLabel, null, "Local MCP server"), /*#__PURE__*/React.createElement(Card, null, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 13
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 42,
      height: 42,
      flex: 'none',
      display: 'grid',
      placeItems: 'center',
      borderRadius: 'var(--radius-sm)',
      background: 'var(--vee-surface-3)',
      border: '1px solid var(--vee-line-strong)',
      color: account.mcpEnabled ? 'var(--vee-green)' : 'var(--text-dim)'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "server",
    size: 21
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12.5,
      color: 'var(--text-strong)'
    }
  }, "Enable MCP server"), account.mcpEnabled && /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 5,
      fontSize: 10,
      letterSpacing: 'var(--tracking-caps)',
      textTransform: 'uppercase',
      color: 'var(--vee-green)',
      background: 'color-mix(in srgb, var(--vee-green) 12%, transparent)',
      border: '1px solid var(--vee-green-dim)',
      borderRadius: 'var(--radius-full)',
      padding: '2px 8px'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 5,
      height: 5,
      borderRadius: '50%',
      background: 'var(--vee-green)',
      boxShadow: '0 0 6px var(--vee-green-glow)'
    }
  }), "running :2215")), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: 'var(--text-dim)',
      marginTop: 3
    }
  }, "Expose your library to MCP clients running on this machine.")), /*#__PURE__*/React.createElement(Switch, {
    checked: !!account.mcpEnabled,
    onChange: e => setMcp(e.target.checked)
  })))), account.mcpEnabled ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(SectionLabel, null, "Connection"), /*#__PURE__*/React.createElement(Card, {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 16
    }
  }, /*#__PURE__*/React.createElement(CopyField, {
    label: "Server endpoint",
    value: "localhost:2215/mcp"
  }), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 10,
      letterSpacing: 'var(--tracking-caps)',
      textTransform: 'uppercase',
      color: 'var(--text-faint)',
      marginBottom: 6
    }
  }, "Access key \xB7 required"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8,
      alignItems: 'center'
    }
  }, /*#__PURE__*/React.createElement("code", {
    style: {
      flex: 1,
      minWidth: 0,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      fontFamily: 'var(--font-mono)',
      fontSize: 12.5,
      color: 'var(--vee-green)',
      background: 'var(--vee-surface-3)',
      border: '1px solid var(--vee-line-strong)',
      borderRadius: 'var(--radius-sm)',
      padding: '9px 11px'
    }
  }, account.mcpKey), /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    size: "sm",
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "copy",
      size: 14
    }),
    onClick: () => copy(account.mcpKey)
  }, "Copy")), /*#__PURE__*/React.createElement("button", {
    onClick: regenKey,
    style: {
      marginTop: 8,
      display: 'inline-flex',
      alignItems: 'center',
      gap: 6,
      background: 'transparent',
      border: 'none',
      cursor: 'pointer',
      color: 'var(--link)',
      fontFamily: 'var(--font-mono)',
      fontSize: 11,
      padding: 0
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "refresh",
    size: 12
  }), " Regenerate key")), /*#__PURE__*/React.createElement(CopyField, {
    label: "Connection URL \xB7 use this to connect",
    value: `localhost:2215/mcp?key=${account.mcpKey}`
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: 'var(--text-faint)',
      lineHeight: 1.6
    }
  }, "The access key is ", /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--vee-green)'
    }
  }, "required"), " to connect: point your client at the Connection URL above. The bare endpoint without ", /*#__PURE__*/React.createElement("code", {
    style: {
      color: 'var(--text-body)'
    }
  }, "?key="), " is rejected."))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(SectionLabel, null, "Quick start"), /*#__PURE__*/React.createElement(Card, null, /*#__PURE__*/React.createElement("ol", {
    style: {
      margin: 0,
      padding: 0,
      listStyle: 'none',
      display: 'flex',
      flexDirection: 'column',
      gap: 13
    }
  }, [/*#__PURE__*/React.createElement(React.Fragment, null, "Keep the server enabled above: it listens on ", /*#__PURE__*/React.createElement("code", {
    style: {
      color: 'var(--text-strong)'
    }
  }, "port 2215"), " while Vee is open."), /*#__PURE__*/React.createElement(React.Fragment, null, "Copy your ", /*#__PURE__*/React.createElement("code", {
    style: {
      color: 'var(--text-strong)'
    }
  }, "Connection URL"), ": it already includes your required access key."), /*#__PURE__*/React.createElement(React.Fragment, null, "In your MCP client, add a new ", /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-strong)'
    }
  }, "HTTP / streamable"), " server and paste the Connection URL."), /*#__PURE__*/React.createElement(React.Fragment, null, "Your media & games library shows up as MCP tools: query, add, and update titles from any client.")].map((s, i) => /*#__PURE__*/React.createElement("li", {
    key: i,
    style: {
      display: 'flex',
      gap: 12,
      alignItems: 'flex-start',
      fontSize: 12.5,
      color: 'var(--text-body)',
      lineHeight: 1.55
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 22,
      height: 22,
      flex: 'none',
      display: 'grid',
      placeItems: 'center',
      borderRadius: 'var(--radius-sm)',
      background: 'var(--vee-surface-3)',
      border: '1px solid var(--vee-line)',
      fontFamily: 'var(--font-pixel)',
      fontSize: 10,
      color: 'var(--vee-green)'
    }
  }, i + 1), /*#__PURE__*/React.createElement("span", null, s))))))) : /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11.5,
      color: 'var(--text-faint)',
      lineHeight: 1.6
    }
  }, "Turn the server on to reveal your connection URL, access key, and a quick setup guide.")), tab === 'data' && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 22
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(SectionLabel, null, "Library file"), /*#__PURE__*/React.createElement(Card, {
    style: {
      padding: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      padding: 16
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-dim)',
      display: 'flex'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "download",
    size: 18
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12.5,
      color: 'var(--text-strong)'
    }
  }, "Export library"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: 'var(--text-dim)',
      marginTop: 2
    }
  }, items.length, " titles + profile as JSON")), /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    size: "sm",
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "download",
      size: 14
    }),
    onClick: () => setSub('export')
  }, "Export")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      padding: 16,
      borderTop: '1px solid var(--vee-line)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-dim)',
      display: 'flex'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "upload",
    size: 18
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12.5,
      color: 'var(--text-strong)'
    }
  }, "Import library"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: 'var(--text-dim)',
      marginTop: 2
    }
  }, "Merge titles from a .json export")), /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    size: "sm",
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "upload",
      size: 14
    }),
    onClick: () => setSub('import')
  }, "Import")))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(SectionLabel, null, "Storage location"), /*#__PURE__*/React.createElement(Card, null, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-dim)',
      display: 'flex'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "folder",
    size: 18
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12.5,
      color: 'var(--text-strong)',
      fontFamily: 'var(--font-mono)',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    }
  }, "%APPDATA%\\\\Vee\\\\library.db"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: 'var(--text-dim)',
      marginTop: 2
    }
  }, "Your library lives here on this machine"))))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(SectionLabel, null, "First-run setup"), /*#__PURE__*/React.createElement(Card, null, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-dim)',
      display: 'flex'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "refresh",
    size: 18
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12.5,
      color: 'var(--text-strong)'
    }
  }, "Replay welcome setup"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: 'var(--text-dim)',
      marginTop: 2
    }
  }, "Run the first-time configuration wizard again")), /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    size: "sm",
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "rotate",
      size: 14
    }),
    onClick: () => {
      onClose && onClose();
      onReplayWelcome && onReplayWelcome();
    }
  }, "Replay")))), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: 'var(--text-faint)',
      lineHeight: 1.6
    }
  }, "Vee is fully local: your library and profile never leave this device.")), flash && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 18,
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      fontSize: 12,
      color: 'var(--vee-green)',
      background: 'color-mix(in srgb, var(--vee-green) 12%, transparent)',
      border: '1px solid var(--vee-green-dim)',
      borderRadius: 'var(--radius-sm)',
      padding: '9px 12px'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "check",
    size: 14,
    strokeWidth: 3
  }), " ", flash)))), /*#__PURE__*/React.createElement(ExportModal, {
    open: sub === 'export',
    onClose: () => setSub(null),
    items: items,
    profile: account
  }), /*#__PURE__*/React.createElement(ImportModal, {
    open: sub === 'import',
    onClose: () => setSub(null),
    onImport: onImport
  }));
}
window.SettingsModal = SettingsModal;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/vee-app/SettingsModal.jsx", error: String((e && e.message) || e) }); }

// ui_kits/vee-app/Sidebar.jsx
try { (() => {
const {
  useState
} = React;
function Sidebar({
  active,
  onNav,
  counts,
  onOpenSettings,
  account,
  domain,
  onDomain
}) {
  const {
    Icon
  } = window;
  const {
    PlayMark
  } = window.VeeDesignSystem_330a50;
  const [menuOpen, setMenuOpen] = useState(false);
  const isGames = domain === 'games';
  const accent = isGames ? 'var(--vee-azure)' : 'var(--vee-green)';
  const accentOn = isGames ? '#08152e' : 'var(--accent-on)';
  const glow = isGames ? 'var(--vee-azure-glow)' : 'var(--vee-green-glow)';
  const mediaNav = [{
    id: 'library',
    label: 'Library',
    icon: 'grid'
  }, {
    id: 'watching',
    label: 'Watching',
    icon: 'play'
  }, {
    id: 'backlog',
    label: 'Backlog',
    icon: 'bookmark'
  }, {
    id: 'completed',
    label: 'Completed',
    icon: 'check'
  }, {
    id: 'archived',
    label: 'Archived',
    icon: 'archive'
  }];
  const gamesNav = [{
    id: 'library',
    label: 'Library',
    icon: 'grid'
  }, {
    id: 'installed',
    label: 'Installed',
    icon: 'hardDrive'
  }, {
    id: 'archived',
    label: 'Archived',
    icon: 'archive'
  }];
  const nav = isGames ? gamesNav : mediaNav;
  const name = account && (account.displayName || account.username) || 'operator';
  const handle = account && account.username || 'operator';
  const initials = name.replace(/[^A-Za-z0-9 ]/g, '').split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase() || 'OP';
  const mediaTypes = [{
    id: 'Series',
    icon: 'tv',
    c: 'var(--vee-green)'
  }, {
    id: 'Film',
    icon: 'film',
    c: 'var(--vee-cyan)'
  }, {
    id: 'Podcast',
    icon: 'mic',
    c: 'var(--vee-magenta)'
  }, {
    id: 'Video series',
    icon: 'layers',
    c: 'var(--vee-amber)'
  }];
  const gameTypes = [{
    id: 'Native',
    icon: 'monitor',
    c: 'var(--vee-azure)'
  }, {
    id: 'Emulated',
    icon: 'cpu',
    c: 'var(--vee-amber)'
  }];
  const groups = isGames ? gameTypes : mediaTypes;
  const groupLabel = isGames ? 'Type' : 'Types';
  const itemStyle = on => ({
    display: 'flex',
    alignItems: 'center',
    gap: 11,
    padding: '9px 12px',
    borderRadius: 'var(--radius-sm)',
    cursor: 'pointer',
    fontSize: 13,
    color: on ? accentOn : 'var(--text-body)',
    background: on ? accent : 'transparent',
    fontWeight: on ? 700 : 400,
    transition: 'background var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out)'
  });
  const DomainTab = ({
    id,
    label,
    icon,
    c
  }) => {
    const on = domain === id;
    return /*#__PURE__*/React.createElement("button", {
      onClick: () => onDomain(id),
      style: {
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 7,
        padding: '8px 6px',
        cursor: 'pointer',
        fontFamily: 'var(--font-pixel)',
        fontSize: 10,
        letterSpacing: 'var(--tracking-caps)',
        textTransform: 'uppercase',
        border: '1px solid',
        borderColor: on ? c : 'transparent',
        borderRadius: 'var(--radius-sm)',
        background: on ? `color-mix(in srgb, ${c} 18%, transparent)` : 'transparent',
        color: on ? c : 'var(--text-dim)',
        transition: 'all var(--dur-fast) var(--ease-out)'
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: icon,
      size: 14
    }), label);
  };
  return /*#__PURE__*/React.createElement("aside", {
    style: {
      width: 'var(--app-sidebar-w)',
      flex: 'none',
      height: '100%',
      background: 'var(--vee-surface-1)',
      borderRight: '1px solid var(--vee-line)',
      display: 'flex',
      flexDirection: 'column',
      fontFamily: 'var(--font-mono)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '18px 18px 14px',
      display: 'flex',
      alignItems: 'center',
      gap: 11,
      borderBottom: '1px solid var(--vee-line)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 34,
      height: 34,
      display: 'grid',
      placeItems: 'center',
      background: 'var(--vee-surface-3)',
      border: '1px solid var(--vee-line-strong)',
      borderRadius: 'var(--radius-sm)'
    }
  }, /*#__PURE__*/React.createElement(PlayMark, {
    size: 22,
    animated: true
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-pixel)',
      fontSize: 18,
      letterSpacing: 'var(--tracking-caps)',
      color: 'var(--text-strong)'
    }
  }, "VEE", /*#__PURE__*/React.createElement("span", {
    style: {
      color: accent
    }
  }, "_"))), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '12px 12px 4px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6,
      padding: 4,
      background: 'var(--vee-surface-3)',
      borderRadius: 'var(--radius-md)',
      border: '1px solid var(--vee-line)'
    }
  }, /*#__PURE__*/React.createElement(DomainTab, {
    id: "media",
    label: "Media",
    icon: "play",
    c: "var(--vee-green)"
  }), /*#__PURE__*/React.createElement(DomainTab, {
    id: "games",
    label: "Games",
    icon: "gamepad",
    c: "var(--vee-azure)"
  }))), /*#__PURE__*/React.createElement("nav", {
    style: {
      padding: 12,
      display: 'flex',
      flexDirection: 'column',
      gap: 2,
      overflowY: 'auto'
    }
  }, nav.map(n => /*#__PURE__*/React.createElement("div", {
    key: n.id,
    style: itemStyle(active === n.id),
    onClick: () => onNav(n.id),
    onMouseEnter: e => {
      if (active !== n.id) e.currentTarget.style.background = 'var(--vee-surface-2)';
    },
    onMouseLeave: e => {
      if (active !== n.id) e.currentTarget.style.background = 'transparent';
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: n.icon,
    size: 16
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1
    }
  }, n.label), counts[n.id] != null && /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      color: active === n.id ? accentOn : 'var(--text-dim)'
    }
  }, counts[n.id]))), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 10,
      letterSpacing: 'var(--tracking-caps)',
      textTransform: 'uppercase',
      color: 'var(--text-faint)',
      padding: '16px 12px 8px'
    }
  }, groupLabel), groups.map(t => /*#__PURE__*/React.createElement("div", {
    key: t.id,
    style: itemStyle(active === t.id),
    onClick: () => onNav(t.id),
    onMouseEnter: e => {
      if (active !== t.id) e.currentTarget.style.background = 'var(--vee-surface-2)';
    },
    onMouseLeave: e => {
      if (active !== t.id) e.currentTarget.style.background = 'transparent';
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: active === t.id ? accentOn : t.c,
      display: 'flex'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: t.icon,
    size: 16
  })), /*#__PURE__*/React.createElement("span", null, t.id)))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 'auto',
      padding: 12,
      borderTop: '1px solid var(--vee-line)',
      position: 'relative'
    }
  }, menuOpen && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    onClick: () => setMenuOpen(false),
    style: {
      position: 'fixed',
      inset: 0,
      zIndex: 30
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 12,
      right: 12,
      bottom: 'calc(100% - 4px)',
      zIndex: 31,
      background: 'var(--vee-surface-2)',
      border: '1px solid var(--vee-line-strong)',
      borderRadius: 'var(--radius-md)',
      boxShadow: 'var(--shadow-lg)',
      overflow: 'hidden',
      animation: 'vee-fade-in .14s var(--ease-out) both'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '11px 13px',
      borderBottom: '1px solid var(--vee-line)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: 'var(--text-strong)'
    }
  }, name), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 10.5,
      color: accent,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    }
  }, "@", handle)), /*#__PURE__*/React.createElement("div", {
    onClick: () => {
      setMenuOpen(false);
      onOpenSettings && onOpenSettings();
    },
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      padding: '10px 13px',
      cursor: 'pointer',
      fontSize: 12.5,
      color: 'var(--text-body)'
    },
    onMouseEnter: e => {
      e.currentTarget.style.background = 'var(--vee-surface-3)';
    },
    onMouseLeave: e => {
      e.currentTarget.style.background = 'transparent';
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "settings",
    size: 15
  }), /*#__PURE__*/React.createElement("span", null, "Settings")))), /*#__PURE__*/React.createElement("div", {
    onClick: () => setMenuOpen(s => !s),
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      padding: 6,
      margin: -6,
      borderRadius: 'var(--radius-sm)',
      cursor: 'pointer'
    },
    onMouseEnter: e => {
      e.currentTarget.style.background = 'var(--vee-surface-2)';
    },
    onMouseLeave: e => {
      e.currentTarget.style.background = 'transparent';
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 30,
      height: 30,
      flex: 'none',
      overflow: 'hidden',
      display: 'grid',
      placeItems: 'center',
      background: 'var(--vee-surface-3)',
      border: '1px solid var(--vee-line-strong)',
      borderRadius: 'var(--radius-sm)',
      fontFamily: 'var(--font-pixel)',
      fontSize: 11,
      color: accent
    }
  }, account && account.avatar ? /*#__PURE__*/React.createElement("img", {
    src: account.avatar,
    alt: "",
    style: {
      width: '100%',
      height: '100%',
      objectFit: 'cover'
    }
  }) : initials), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: 'var(--text-strong)',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    }
  }, name), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 10,
      color: 'var(--text-dim)'
    }
  }, "local profile")), /*#__PURE__*/React.createElement("span", {
    style: {
      color: menuOpen ? 'var(--text-strong)' : 'var(--text-dim)',
      display: 'flex',
      transition: 'transform var(--dur-fast)',
      transform: menuOpen ? 'rotate(180deg)' : 'none'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "chevU",
    size: 16
  })))));
}
window.Sidebar = Sidebar;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/vee-app/Sidebar.jsx", error: String((e && e.message) || e) }); }

// ui_kits/vee-app/TagInput.jsx
try { (() => {
/* Chip-based tag editor: type a tag and press Enter (or comma) to add it,
   click the × to remove. Terminal-flavored: each tag is prefixed with "#".
   Used for genres on both the add/edit form and the detail screen. */
function TagInput({
  value = [],
  onChange,
  placeholder = 'add a tag…',
  accent = 'var(--accent)',
  suggestions = [],
  label
}) {
  const {
    Icon
  } = window;
  const [draft, setDraft] = React.useState('');
  const inputRef = React.useRef(null);
  const tags = Array.isArray(value) ? value : [];
  const norm = s => s.trim().replace(/^#+/, '').trim();
  const add = raw => {
    const t = norm(raw);
    if (!t) return;
    if (tags.some(x => x.toLowerCase() === t.toLowerCase())) {
      setDraft('');
      return;
    }
    onChange([...tags, t]);
    setDraft('');
  };
  const remove = t => onChange(tags.filter(x => x !== t));
  const onKey = e => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      add(draft);
    } else if (e.key === 'Backspace' && !draft && tags.length) {
      remove(tags[tags.length - 1]);
    }
  };
  const open = suggestions.filter(s => !tags.some(t => t.toLowerCase() === s.toLowerCase()));
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 6
    }
  }, label && /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      letterSpacing: 'var(--tracking-caps)',
      textTransform: 'uppercase',
      color: 'var(--text-dim)',
      fontFamily: 'var(--font-mono)'
    }
  }, label), /*#__PURE__*/React.createElement("div", {
    onClick: () => inputRef.current && inputRef.current.focus(),
    style: {
      display: 'flex',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: 7,
      minHeight: 42,
      padding: '8px 10px',
      cursor: 'text',
      background: 'var(--vee-surface-2)',
      border: '1px solid var(--vee-line-strong)',
      borderRadius: 'var(--radius-sm)'
    }
  }, tags.map(t => /*#__PURE__*/React.createElement("span", {
    key: t,
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 5,
      padding: '4px 6px 4px 9px',
      fontFamily: 'var(--font-mono)',
      fontSize: 12,
      color: accent,
      background: `color-mix(in srgb, ${accent} 14%, transparent)`,
      border: `1px solid color-mix(in srgb, ${accent} 40%, transparent)`,
      borderRadius: 'var(--radius-full)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      opacity: 0.7
    }
  }, "#"), t, /*#__PURE__*/React.createElement("button", {
    type: "button",
    "aria-label": `remove ${t}`,
    onClick: e => {
      e.stopPropagation();
      remove(t);
    },
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: 16,
      height: 16,
      padding: 0,
      marginLeft: 1,
      background: 'transparent',
      border: 'none',
      color: accent,
      cursor: 'pointer',
      opacity: 0.75
    },
    onMouseEnter: e => e.currentTarget.style.opacity = 1,
    onMouseLeave: e => e.currentTarget.style.opacity = 0.75
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "x",
    size: 12,
    strokeWidth: 2.5
  })))), /*#__PURE__*/React.createElement("input", {
    ref: inputRef,
    value: draft,
    onChange: e => setDraft(e.target.value),
    onKeyDown: onKey,
    onBlur: () => add(draft),
    placeholder: tags.length ? '' : placeholder,
    style: {
      flex: 1,
      minWidth: 90,
      border: 'none',
      outline: 'none',
      background: 'transparent',
      color: 'var(--text-strong)',
      fontFamily: 'var(--font-mono)',
      fontSize: 13,
      padding: '3px 2px'
    }
  })), open.length > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: 6,
      alignItems: 'center'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 10,
      color: 'var(--text-faint)',
      fontFamily: 'var(--font-mono)'
    }
  }, "suggested:"), open.slice(0, 8).map(s => /*#__PURE__*/React.createElement("button", {
    key: s,
    type: "button",
    onClick: () => add(s),
    style: {
      padding: '3px 9px',
      fontFamily: 'var(--font-mono)',
      fontSize: 11,
      color: 'var(--text-dim)',
      background: 'transparent',
      border: '1px dashed var(--vee-line-strong)',
      borderRadius: 'var(--radius-full)',
      cursor: 'pointer'
    },
    onMouseEnter: e => {
      e.currentTarget.style.color = accent;
      e.currentTarget.style.borderColor = accent;
    },
    onMouseLeave: e => {
      e.currentTarget.style.color = 'var(--text-dim)';
      e.currentTarget.style.borderColor = 'var(--vee-line-strong)';
    }
  }, "+ ", s))));
}
window.TagInput = TagInput;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/vee-app/TagInput.jsx", error: String((e && e.message) || e) }); }

// ui_kits/vee-app/TitleBar.jsx
try { (() => {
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
  min: /*#__PURE__*/React.createElement("svg", {
    width: "12",
    height: "12",
    viewBox: "0 0 12 12",
    shapeRendering: "crispEdges"
  }, /*#__PURE__*/React.createElement("rect", {
    x: "1",
    y: "6",
    width: "10",
    height: "1.4",
    fill: "currentColor"
  })),
  max: /*#__PURE__*/React.createElement("svg", {
    width: "12",
    height: "12",
    viewBox: "0 0 12 12",
    shapeRendering: "crispEdges"
  }, /*#__PURE__*/React.createElement("rect", {
    x: "1.5",
    y: "1.5",
    width: "9",
    height: "9",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.4"
  }), /*#__PURE__*/React.createElement("rect", {
    x: "1.5",
    y: "1.5",
    width: "9",
    height: "2.6",
    fill: "currentColor"
  })),
  close: /*#__PURE__*/React.createElement("svg", {
    width: "12",
    height: "12",
    viewBox: "0 0 12 12"
  }, /*#__PURE__*/React.createElement("line", {
    x1: "2",
    y1: "2",
    x2: "10",
    y2: "10",
    stroke: "currentColor",
    strokeWidth: "1.5"
  }), /*#__PURE__*/React.createElement("line", {
    x1: "10",
    y1: "2",
    x2: "2",
    y2: "10",
    stroke: "currentColor",
    strokeWidth: "1.5"
  }))
};
function TitleBar({
  script,
  boot,
  domain
}) {
  return /*#__PURE__*/React.createElement("div", {
    className: "vee-titlebar",
    style: {
      flex: 'none',
      height: 38,
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      padding: '0 0 0 16px',
      background: 'var(--vee-surface-2)',
      borderBottom: '1px solid var(--vee-line)',
      fontFamily: 'var(--font-mono)',
      position: 'relative',
      zIndex: 20,
      userSelect: 'none'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'flex',
      alignItems: 'baseline',
      gap: 8,
      fontSize: 11.5
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-dim)'
    }
  }, "vee"), /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-faint)'
    }
  }, "\xB7"), /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-body)',
      letterSpacing: 'var(--tracking-wide)'
    }
  }, script), /*#__PURE__*/React.createElement("span", {
    className: "vee-tb__cursor",
    style: {
      color: 'var(--vee-green)'
    }
  }, "_")), /*#__PURE__*/React.createElement("span", {
    className: "no-drag",
    style: {
      marginLeft: 16,
      fontSize: 10.5,
      color: 'var(--text-faint)',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      display: 'flex',
      alignItems: 'center',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 5,
      height: 5,
      borderRadius: '50%',
      background: 'var(--vee-green)',
      boxShadow: '0 0 6px var(--vee-green-glow)',
      flex: 'none'
    }
  }), boot), /*#__PURE__*/React.createElement("div", {
    style: {
      marginLeft: 'auto',
      display: 'flex',
      height: '100%'
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: "vee-tb__win",
    "aria-label": "Minimize",
    title: "Minimize",
    onClick: e => e.preventDefault()
  }, WinGlyph.min), /*#__PURE__*/React.createElement("button", {
    className: "vee-tb__win",
    "aria-label": "Maximize",
    title: "Maximize",
    onClick: e => e.preventDefault()
  }, WinGlyph.max), /*#__PURE__*/React.createElement("button", {
    className: "vee-tb__win vee-tb__win--close",
    "aria-label": "Close",
    title: "Close",
    onClick: e => e.preventDefault()
  }, WinGlyph.close)));
}
window.TitleBar = TitleBar;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/vee-app/TitleBar.jsx", error: String((e && e.message) || e) }); }

// ui_kits/vee-app/WelcomeModal.jsx
try { (() => {
/* WelcomeModal: first-run setup wizard. Shown once (the App gates it on a
   localStorage flag); walks a new operator through the basics that also live in
   Settings: profile (name, username, avatar) and game locations (default disk,
   ROM folder, emulator). Terminal-styled, three steps with a phosphor stepper. */
function WelcomeModal({
  open,
  account,
  onComplete
}) {
  const DS = window.VeeDesignSystem_330a50;
  const {
    Dialog,
    Input,
    Select,
    Button
  } = DS;
  const {
    Icon
  } = window;
  const {
    PlayMark
  } = DS;
  const [step, setStep] = React.useState(0); // 0 intro · 1 profile · 2 games
  const [draft, setDraft] = React.useState(account);
  const avatarRef = React.useRef(null);
  React.useEffect(() => {
    if (open) {
      setStep(0);
      setDraft(account);
    }
  }, [open]);
  const set = (k, v) => setDraft(d => ({
    ...d,
    [k]: v
  }));
  const onAvatar = e => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => set('avatar', r.result);
    r.readAsDataURL(f);
    e.target.value = '';
  };
  const name = draft.displayName || draft.username || 'operator';
  const initials = name.replace(/[^A-Za-z0-9 ]/g, '').split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase() || 'OP';
  const Field = ({
    icon,
    label,
    k,
    placeholder,
    mono
  }) => /*#__PURE__*/React.createElement(Input, {
    label: label,
    showPrefix: true,
    prefix: /*#__PURE__*/React.createElement(Icon, {
      name: icon,
      size: 14
    }),
    value: draft[k] || '',
    onChange: e => set(k, e.target.value),
    placeholder: placeholder,
    style: mono ? {
      fontFamily: 'var(--font-mono)'
    } : undefined
  });
  const Stepper = () => /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 7
    }
  }, [0, 1, 2].map(i => /*#__PURE__*/React.createElement("span", {
    key: i,
    style: {
      width: i === step ? 22 : 7,
      height: 7,
      borderRadius: 'var(--radius-full)',
      background: i <= step ? 'var(--vee-green)' : 'var(--vee-surface-3)',
      boxShadow: i === step ? '0 0 8px var(--vee-green-glow)' : 'none',
      transition: 'all var(--dur-med) var(--ease-out)'
    }
  })));
  const footer = step === 0 ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("span", {
    style: {
      marginRight: 'auto'
    }
  }, /*#__PURE__*/React.createElement(Stepper, null)), /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    onClick: () => setStep(1),
    iconRight: /*#__PURE__*/React.createElement(Icon, {
      name: "chevR",
      size: 15,
      strokeWidth: 2.5
    })
  }, "[ GET STARTED ]")) : step === 1 ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("span", {
    style: {
      marginRight: 'auto'
    }
  }, /*#__PURE__*/React.createElement(Stepper, null)), /*#__PURE__*/React.createElement(Button, {
    variant: "ghost",
    onClick: () => setStep(0),
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "chevL",
      size: 14
    })
  }, "Back"), /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    onClick: () => setStep(2),
    iconRight: /*#__PURE__*/React.createElement(Icon, {
      name: "chevR",
      size: 15,
      strokeWidth: 2.5
    })
  }, "Next")) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("span", {
    style: {
      marginRight: 'auto'
    }
  }, /*#__PURE__*/React.createElement(Stepper, null)), /*#__PURE__*/React.createElement(Button, {
    variant: "ghost",
    onClick: () => setStep(1),
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "chevL",
      size: 14
    })
  }, "Back"), /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    onClick: () => onComplete && onComplete(draft),
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "check",
      size: 15,
      strokeWidth: 2.5
    })
  }, "[ ENTER VEE ]"));
  return /*#__PURE__*/React.createElement(Dialog, {
    open: open,
    onClose: () => onComplete && onComplete(draft),
    width: 500,
    title: "welcome.sh",
    footer: footer
  }, step === 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      textAlign: 'center',
      gap: 18,
      padding: '8px 0 4px'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 72,
      height: 72,
      display: 'grid',
      placeItems: 'center',
      background: 'var(--vee-surface-3)',
      border: '1px solid var(--vee-line-strong)',
      borderRadius: 'var(--radius-md)',
      filter: 'drop-shadow(0 0 14px var(--vee-green-glow))'
    }
  }, /*#__PURE__*/React.createElement(PlayMark, {
    size: 46,
    animated: true
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 400,
      fontSize: 38,
      color: 'var(--text-strong)',
      lineHeight: 1,
      letterSpacing: 'var(--tracking-tight)'
    }
  }, "Welcome to Vee"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      color: 'var(--text-dim)',
      marginTop: 10,
      maxWidth: 360,
      lineHeight: 1.6
    }
  }, "Your local library for everything you watch and play. Let's set up the basics: it takes about 20 seconds, and you can change all of it later in Settings.")), /*#__PURE__*/React.createElement("ul", {
    style: {
      margin: '6px 0 0',
      padding: 0,
      listStyle: 'none',
      display: 'flex',
      flexDirection: 'column',
      gap: 9,
      width: '100%',
      maxWidth: 340,
      textAlign: 'left'
    }
  }, [{
    ic: 'settings',
    t: 'Name your operator profile'
  }, {
    ic: 'folder',
    t: 'Point Vee at your games & ROMs'
  }, {
    ic: 'terminal',
    t: 'Everything stays on this machine'
  }].map(r => /*#__PURE__*/React.createElement("li", {
    key: r.t,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 11,
      fontSize: 12.5,
      color: 'var(--text-body)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 28,
      height: 28,
      flex: 'none',
      display: 'grid',
      placeItems: 'center',
      borderRadius: 'var(--radius-sm)',
      background: 'var(--vee-surface-3)',
      border: '1px solid var(--vee-line)',
      color: 'var(--vee-green)'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: r.ic,
    size: 14
  })), r.t)))), step === 1 && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 18
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11.5,
      color: 'var(--text-dim)',
      lineHeight: 1.6
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--vee-green)'
    }
  }, '>'), " set up your operator profile"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 16
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 60,
      height: 60,
      flex: 'none',
      overflow: 'hidden',
      display: 'grid',
      placeItems: 'center',
      background: 'var(--vee-surface-3)',
      border: '1px solid var(--vee-line-strong)',
      borderRadius: 'var(--radius-md)',
      fontFamily: 'var(--font-pixel)',
      fontSize: 19,
      color: 'var(--vee-green)'
    }
  }, draft.avatar ? /*#__PURE__*/React.createElement("img", {
    src: draft.avatar,
    alt: "",
    style: {
      width: '100%',
      height: '100%',
      objectFit: 'cover'
    }
  }) : initials), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    size: "sm",
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "upload",
      size: 13
    }),
    onClick: () => avatarRef.current && avatarRef.current.click()
  }, "Upload icon"), draft.avatar && /*#__PURE__*/React.createElement(Button, {
    variant: "ghost",
    size: "sm",
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "x",
      size: 13
    }),
    onClick: () => set('avatar', '')
  }, "Remove")), /*#__PURE__*/React.createElement("input", {
    ref: avatarRef,
    type: "file",
    accept: "image/*",
    onChange: onAvatar,
    style: {
      display: 'none'
    }
  })), /*#__PURE__*/React.createElement(Field, {
    icon: "note",
    label: "Display name",
    k: "displayName",
    placeholder: "Op Erator"
  }), /*#__PURE__*/React.createElement(Field, {
    icon: "terminal",
    label: "Username",
    k: "username",
    placeholder: "operator",
    mono: true
  })), step === 2 && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 18
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11.5,
      color: 'var(--text-dim)',
      lineHeight: 1.6
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--vee-green)'
    }
  }, '>'), " where do your games live?"), /*#__PURE__*/React.createElement(Field, {
    icon: "folder",
    label: "Default game disk / install folder",
    k: "defaultGameDir",
    placeholder: "D:\\\\Games",
    mono: true
  }), /*#__PURE__*/React.createElement(Field, {
    icon: "hardDrive",
    label: "ROM library folder (emulated)",
    k: "defaultRomDir",
    placeholder: "D:\\\\ROMs",
    mono: true
  }), /*#__PURE__*/React.createElement(Select, {
    label: "Default emulator for ROMs",
    value: draft.defaultEmulator || 'RetroArch',
    onChange: e => set('defaultEmulator', e.target.value),
    options: ['RetroArch', 'Dolphin', 'PCSX2', 'DuckStation', 'Cemu', 'Ryujinx', 'Other']
  })));
}
window.WelcomeModal = WelcomeModal;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/vee-app/WelcomeModal.jsx", error: String((e && e.message) || e) }); }

// ui_kits/vee-app/data.js
try { (() => {
/* Sample library data for the Vee app UI kit.
   Vee is a LOCAL desktop app (runs on the user's own machine: no accounts,
   no login). It tracks two domains that share one harmonic space:

   • MEDIA  (domain:"media"): Series / Film / Podcast / Video series.
       Episodic: value = episodes watched, total = total episodes (0 = ongoing),
                 epMinute = minutes into the CURRENT episode, epDuration = ep length.
       Film:     value = minutes watched, total = total runtime (min).
       `notes` = free-form observação, editable inline on the detail screen.

   • GAMES  (domain:"game"): only two states: "installed" / "archived".
       gameType = how the game runs locally: "Native" (a normal executable) or
                  "Emulated" (a ROM run through an emulator). This drives the
                  type accent + filter. Other Playnite-style fields: cover, icon,
                  launcher (URI / path: installed only), platform, developer,
                  publisher, genres, year, lastPlayed,
                  installDir, rating, description.            */
window.VEE_DATA = {
  /* Local operator profile: stored on this machine, edited in Settings. */
  profile: {
    username: "operator",
    displayName: "Op Erator",
    avatar: "",
    // data-URL once the user uploads one
    defaultGameDir: "D:\\Games",
    // where new native games install
    defaultRomDir: "D:\\ROMs",
    // where ROMs live for emulated titles
    defaultEmulator: "RetroArch",
    // emulator launched for ROMs
    mcpEnabled: false,
    // local MCP server toggle
    mcpKey: "" // generated on first enable
  },
  items: [/* ── MEDIA ── */
  {
    id: 1,
    domain: "media",
    title: "The Expanse",
    type: "Series",
    status: "watching",
    value: 7,
    total: 24,
    unit: "eps",
    epMinute: 18,
    epDuration: 58,
    rating: 5,
    year: 2015,
    subtitle: "S3 · E7",
    genres: ["Sci-Fi", "Drama"],
    synopsis: "A hardened detective and a rogue ship's crew unravel a conspiracy that threatens peace across the colonized solar system.",
    notes: "Read the books first: the show diverges around S4. Belter creole is worth the subtitles."
  }, {
    id: 2,
    domain: "media",
    title: "Severance",
    type: "Series",
    status: "watching",
    value: 4,
    total: 9,
    unit: "eps",
    epMinute: 33,
    epDuration: 50,
    rating: 5,
    year: 2022,
    subtitle: "S1 · E4",
    genres: ["Thriller", "Sci-Fi"],
    synopsis: "Employees surgically divide their memories between work and personal lives, until the boundary starts to crack.",
    notes: ""
  }, {
    id: 3,
    domain: "media",
    title: "Darknet Diaries",
    type: "Podcast",
    status: "watching",
    value: 132,
    total: 148,
    unit: "eps",
    epMinute: 12,
    epDuration: 64,
    rating: 4,
    year: 2017,
    subtitle: "Ep 132 / 148",
    genres: ["Tech", "True Crime"],
    synopsis: "True stories from the dark side of the internet: hackers, breaches, and the people behind them.",
    notes: "Ep 100 (NSA) and the Stuxnet two-parter are the best entry points."
  }, {
    id: 4,
    domain: "media",
    title: "Blade Runner 2049",
    type: "Film",
    status: "completed",
    value: 164,
    total: 164,
    unit: "min",
    rating: 5,
    year: 2017,
    subtitle: "2h 44m",
    genres: ["Sci-Fi"],
    synopsis: "A young blade runner uncovers a long-buried secret that could plunge what's left of society into chaos.",
    notes: "Watch in the dark, loud. The Wallace scenes are reference material for the lighting."
  }, {
    id: 5,
    domain: "media",
    title: "Andor",
    type: "Series",
    status: "completed",
    value: 12,
    total: 12,
    unit: "eps",
    epMinute: 0,
    epDuration: 48,
    rating: 5,
    year: 2022,
    subtitle: "Season 1",
    genres: ["Sci-Fi", "Drama"],
    synopsis: "The making of a reluctant revolutionary in the years before the rebellion takes shape.",
    notes: ""
  }, {
    id: 6,
    domain: "media",
    title: "Fireship",
    type: "Video series",
    status: "watching",
    value: 48,
    total: 0,
    unit: "videos",
    epMinute: 3,
    epDuration: 11,
    rating: 4,
    year: 2018,
    subtitle: "Ongoing",
    genres: ["Tech", "Dev"],
    synopsis: "High-intensity code tutorials and tech news, one hundred seconds at a time.",
    notes: ""
  }, {
    id: 7,
    domain: "media",
    title: "Dune: Part Two",
    type: "Film",
    status: "backlog",
    value: 0,
    total: 166,
    unit: "min",
    rating: 0,
    year: 2024,
    subtitle: "2h 46m",
    genres: ["Sci-Fi"],
    synopsis: "Paul Atreides unites with the Fremen to wage war against the conspirators who destroyed his family.",
    notes: "IMAX rip when it lands. Save for a free evening."
  }, {
    id: 9,
    domain: "media",
    title: "Mr. Robot",
    type: "Series",
    status: "completed",
    value: 45,
    total: 45,
    unit: "eps",
    epMinute: 0,
    epDuration: 47,
    rating: 5,
    year: 2015,
    subtitle: "Complete",
    genres: ["Thriller", "Drama"],
    synopsis: "A cybersecurity engineer and vigilante hacker is recruited to take down the corporation he's paid to protect.",
    notes: ""
  }, {
    id: 11,
    domain: "media",
    title: "Arcane",
    type: "Series",
    status: "watching",
    value: 6,
    total: 18,
    unit: "eps",
    epMinute: 22,
    epDuration: 42,
    rating: 5,
    year: 2021,
    subtitle: "S2 · E1",
    genres: ["Animation", "Action"],
    synopsis: "Two sisters fight on opposing sides of a war between cities of progress and the oppressed underground.",
    notes: "The hand-painted style is unreal: pause on the establishing shots."
  }, {
    id: 12,
    domain: "media",
    title: "Foundation",
    type: "Series",
    status: "archived",
    value: 20,
    total: 20,
    unit: "eps",
    epMinute: 0,
    epDuration: 55,
    rating: 3,
    year: 2021,
    subtitle: "Archived",
    genres: ["Sci-Fi"],
    synopsis: "A band of exiles races to save humanity from collapse as a galactic empire begins to crumble.",
    notes: "Gorgeous but cold. Shelved after S1: revisit if S3 reviews are strong."
  }, /* ── GAMES · Native (normal executables) ── */
  {
    id: 101,
    domain: "game",
    title: "Hollow Knight",
    status: "installed",
    gameType: "Native",
    platform: "PC",
    developer: "Team Cherry",
    publisher: "Team Cherry",
    year: 2017,
    genres: ["Metroidvania", "Action"],
    rating: 5,
    playtime: 47,
    lastPlayed: "2 days ago",
    installSize: 9,
    installDir: "D:\\Games\\HollowKnight",
    launcher: "D:\\Games\\HollowKnight\\hollow_knight.exe",
    description: "A 2D action-adventure through the ruined insect kingdom of Hallownest: vast, hand-drawn, and unforgiving.",
    notes: ""
  }, {
    id: 102,
    domain: "game",
    title: "Hades",
    status: "installed",
    gameType: "Native",
    platform: "PC",
    developer: "Supergiant Games",
    publisher: "Supergiant Games",
    year: 2020,
    genres: ["Roguelike", "Action"],
    rating: 4,
    playtime: 64,
    lastPlayed: "yesterday",
    installSize: 15,
    installDir: "D:\\Games\\Hades",
    launcher: "D:\\Games\\Hades\\Hades.exe",
    description: "Defy the god of the dead in a rogue-like dungeon crawler from the makers of Bastion and Transistor.",
    notes: ""
  }, {
    id: 103,
    domain: "game",
    title: "Disco Elysium",
    status: "archived",
    gameType: "Native",
    platform: "PC",
    developer: "ZA/UM",
    publisher: "ZA/UM",
    year: 2019,
    genres: ["RPG", "Mystery"],
    rating: 5,
    playtime: 28,
    lastPlayed: "8 months ago",
    installSize: 0,
    installDir: "",
    launcher: "",
    description: "A groundbreaking detective RPG where your skills argue inside your own head. No combat: only consequence.",
    notes: ""
  }, {
    id: 104,
    domain: "game",
    title: "Celeste",
    status: "installed",
    gameType: "Native",
    platform: "PC",
    developer: "Maddy Makes Games",
    publisher: "Maddy Makes Games",
    year: 2018,
    genres: ["Platformer"],
    rating: 5,
    playtime: 19,
    lastPlayed: "last week",
    installSize: 2,
    installDir: "D:\\Games\\Celeste",
    launcher: "D:\\Games\\Celeste\\Celeste.exe",
    description: "Help Madeline survive her journey to the top of Celeste Mountain in this tight, heartfelt platformer.",
    notes: ""
  }, {
    id: 105,
    domain: "game",
    title: "Elden Ring",
    status: "installed",
    gameType: "Native",
    platform: "PC",
    developer: "FromSoftware",
    publisher: "Bandai Namco",
    year: 2022,
    genres: ["Souls-like", "RPG"],
    rating: 5,
    playtime: 112,
    lastPlayed: "today",
    installSize: 60,
    installDir: "D:\\Games\\EldenRing",
    launcher: "D:\\Games\\EldenRing\\eldenring.exe",
    description: "An open-world action-RPG forged by FromSoftware and George R. R. Martin in the Lands Between.",
    notes: ""
  }, {
    id: 106,
    domain: "game",
    title: "Stardew Valley",
    status: "archived",
    gameType: "Native",
    platform: "PC",
    developer: "ConcernedApe",
    publisher: "ConcernedApe",
    year: 2016,
    genres: ["Sim", "RPG"],
    rating: 4,
    playtime: 86,
    lastPlayed: "1 year ago",
    installSize: 0,
    installDir: "",
    launcher: "",
    description: "Inherit a run-down farm and build a new life in the countryside: farming, fishing, mining, and friendship.",
    notes: ""
  }, {
    id: 108,
    domain: "game",
    title: "Tunic",
    status: "installed",
    gameType: "Native",
    platform: "PC",
    developer: "Andrew Shouldice",
    publisher: "Finji",
    year: 2022,
    genres: ["Adventure", "Puzzle"],
    rating: 4,
    playtime: 11,
    lastPlayed: "3 days ago",
    installSize: 4,
    installDir: "D:\\Games\\Tunic",
    launcher: "D:\\Games\\Tunic\\Tunic.exe",
    description: "A tiny fox explores a wondrous land in an isometric action-adventure inspired by old-school manuals.",
    notes: ""
  }, /* ── GAMES · Emulated (ROMs run through an emulator) ── */
  {
    id: 109,
    domain: "game",
    title: "Chrono Trigger",
    status: "installed",
    gameType: "Emulated",
    platform: "SNES",
    developer: "Square",
    publisher: "Square",
    year: 1995,
    genres: ["JRPG", "Adventure"],
    rating: 5,
    playtime: 38,
    lastPlayed: "4 days ago",
    installSize: 1,
    installDir: "D:\\ROMs\\SNES",
    launcher: "D:\\Emulators\\RetroArch\\retroarch.exe -L snes9x \"D:\\ROMs\\SNES\\ChronoTrigger.sfc\"",
    description: "A time-spanning JRPG masterpiece: chase a thousand-year catastrophe across eras with a party you choose.",
    notes: "Run on Snes9x core. New Game+ for the 13 endings."
  }, {
    id: 110,
    domain: "game",
    title: "Super Metroid",
    status: "installed",
    gameType: "Emulated",
    platform: "SNES",
    developer: "Nintendo R&D1",
    publisher: "Nintendo",
    year: 1994,
    genres: ["Metroidvania", "Action"],
    rating: 5,
    playtime: 14,
    lastPlayed: "last week",
    installSize: 1,
    installDir: "D:\\ROMs\\SNES",
    launcher: "D:\\Emulators\\RetroArch\\retroarch.exe -L snes9x \"D:\\ROMs\\SNES\\SuperMetroid.sfc\"",
    description: "Samus hunts the last Metroid through the depths of planet Zebes: the blueprint for the whole genre.",
    notes: ""
  }, {
    id: 111,
    domain: "game",
    title: "The Legend of Zelda: Ocarina of Time",
    status: "archived",
    gameType: "Emulated",
    platform: "N64",
    developer: "Nintendo EAD",
    publisher: "Nintendo",
    year: 1998,
    genres: ["Action", "Adventure"],
    rating: 5,
    playtime: 52,
    lastPlayed: "5 months ago",
    installSize: 0,
    installDir: "",
    launcher: "",
    description: "Link travels through time to stop Ganondorf: the 3D action-adventure that defined a generation.",
    notes: ""
  }]
};
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/vee-app/data.js", error: String((e && e.message) || e) }); }

__ds_ns.PlayMark = __ds_scope.PlayMark;

__ds_ns.Badge = __ds_scope.Badge;

__ds_ns.Button = __ds_scope.Button;

__ds_ns.IconButton = __ds_scope.IconButton;

__ds_ns.Tag = __ds_scope.Tag;

__ds_ns.Dialog = __ds_scope.Dialog;

__ds_ns.Input = __ds_scope.Input;

__ds_ns.Select = __ds_scope.Select;

__ds_ns.Switch = __ds_scope.Switch;

__ds_ns.Textarea = __ds_scope.Textarea;

__ds_ns.GameCard = __ds_scope.GameCard;

__ds_ns.MediaCard = __ds_scope.MediaCard;

__ds_ns.ProgressBar = __ds_scope.ProgressBar;

__ds_ns.Rating = __ds_scope.Rating;

__ds_ns.StatBlock = __ds_scope.StatBlock;

})();
