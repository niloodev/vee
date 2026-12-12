import React from 'react';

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
  const el = document.createElement('style'); el.id = 'vee-progress-css'; el.textContent = CSS; document.head.appendChild(el);
}

/** Progress bar for episode/chapter completion. Continuous or segmented. */
export function ProgressBar({ value = 0, total = 100, label, showCount = true, unit = '', segmented = false, maxSegments = 24, className = '', ...rest }) {
  const pct = total > 0 ? Math.min(100, Math.round((value / total) * 100)) : 0;
  const done = pct >= 100;
  const cls = ['vee-progress', done ? 'vee-progress--done' : '', segmented ? 'vee-progress--seg' : '', className].filter(Boolean).join(' ');
  const segCount = Math.min(total, maxSegments);
  return (
    <div className={cls} {...rest}>
      {(label || showCount) && (
        <div className="vee-progress__top">
          {label ? <span className="vee-progress__label">{label}</span> : <span />}
          {showCount && <span className="vee-progress__val">{value} / {total}{unit && ` ${unit}`} · {pct}%</span>}
        </div>
      )}
      {segmented ? (
        <div className="vee-progress__track">
          {Array.from({ length: segCount }).map((_, i) => (
            <span key={i} className={`vee-progress__seg${i < (value / total) * segCount ? ' vee-progress__seg--on' : ''}`} />
          ))}
        </div>
      ) : (
        <div className="vee-progress__track"><div className="vee-progress__fill" style={{ width: `${pct}%` }} /></div>
      )}
    </div>
  );
}
