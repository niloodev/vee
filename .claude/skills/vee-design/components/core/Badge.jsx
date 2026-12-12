import React from 'react';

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
  const el = document.createElement('style'); el.id = 'vee-badge-css'; el.textContent = CSS; document.head.appendChild(el);
}

const STATUS = {
  watching:  { fg: 'var(--vee-green)',  br: 'var(--vee-green-dim)', label: 'Watching'  },
  completed: { fg: 'var(--vee-cyan)',   br: '#2c5e70',              label: 'Completed' },
  backlog:   { fg: 'var(--vee-amber)',  br: '#7a6328',              label: 'Backlog'   },
  dropped:   { fg: 'var(--vee-red)',    br: '#7a3535',              label: 'Dropped'   },
  installed: { fg: 'var(--vee-green)',  br: 'var(--vee-green-dim)', label: 'Installed' },
  archived:  { fg: 'var(--vee-fg-muted)',br: 'var(--vee-line-strong)', label: 'Archived' },
};

/** Status / state badge. Pass `status` for a media state, or set colors via `color`. */
export function Badge({ status, color, dot = true, solid = false, children, className = '', style, ...rest }) {
  const s = status ? STATUS[status] : null;
  const fg = color || (s ? s.fg : 'var(--text-body)');
  const br = s ? s.br : 'var(--vee-line-strong)';
  const cls = ['vee-badge', solid ? 'vee-badge--solid' : '', className].filter(Boolean).join(' ');
  const finalStyle = solid
    ? { background: fg, color: 'var(--accent-on)', ...style }
    : { color: fg, borderColor: br, ...style };
  return (
    <span className={cls} style={finalStyle} {...rest}>
      {dot && !solid && <span className="vee-badge__dot" style={{ background: fg }} />}
      {children || (s ? s.label : null)}
    </span>
  );
}
