import React from 'react';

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
  const el = document.createElement('style'); el.id = 'vee-ta-css'; el.textContent = CSS; document.head.appendChild(el);
}

/** Multi-line text field, styled to match Input. Optional label, hint and char counter. */
export function Textarea({ label, hint, rows = 4, maxLength, value, id, className = '', ...rest }) {
  const count = typeof value === 'string' ? value.length : null;
  return (
    <label className={['vee-ta', className].filter(Boolean).join(' ')} htmlFor={id}>
      {label && <span className="vee-ta__label">{label}</span>}
      <span className="vee-ta__box">
        <textarea id={id} rows={rows} maxLength={maxLength} value={value} {...rest} />
      </span>
      {(hint || maxLength) && (
        <span className="vee-ta__hint">
          <span>{hint}</span>
          {maxLength && <span>{count != null ? count : 0}/{maxLength}</span>}
        </span>
      )}
    </label>
  );
}
