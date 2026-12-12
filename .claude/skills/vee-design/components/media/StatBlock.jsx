import React from 'react';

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
  const el = document.createElement('style'); el.id = 'vee-stat-css'; el.textContent = CSS; document.head.appendChild(el);
}

/** Compact dashboard statistic: big pixel number + label + optional delta. */
export function StatBlock({ label, value, unit, sub, accent, className = '', ...rest }) {
  return (
    <div className={['vee-stat', className].filter(Boolean).join(' ')} {...rest}>
      <div className="vee-stat__label">{accent && <span className="vee-stat__dot" style={accent !== true ? { background: accent } : undefined} />}{label}</div>
      <div className="vee-stat__val" style={accent && accent !== true ? { color: accent } : undefined}>
        {value}{unit && <span className="unit">{unit}</span>}
      </div>
      {sub && <div className="vee-stat__sub">{sub}</div>}
    </div>
  );
}
