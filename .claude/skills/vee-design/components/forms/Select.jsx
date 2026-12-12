import React from 'react';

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
  const el = document.createElement('style'); el.id = 'vee-select-css'; el.textContent = CSS; document.head.appendChild(el);
}

/** Native select styled to match the terminal aesthetic. */
export function Select({ label, options = [], children, className = '', id, ...rest }) {
  return (
    <label className={['vee-select', className].filter(Boolean).join(' ')} htmlFor={id}>
      {label && <span className="vee-select__label">{label}</span>}
      <span className="vee-select__box">
        <select id={id} {...rest}>
          {children || options.map((o) => {
            const val = typeof o === 'string' ? o : o.value;
            const lbl = typeof o === 'string' ? o : o.label;
            return <option key={val} value={val}>{lbl}</option>;
          })}
        </select>
        <span className="vee-select__caret">▼</span>
      </span>
    </label>
  );
}
