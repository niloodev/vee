import React from 'react';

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
  const el = document.createElement('style'); el.id = 'vee-input-css'; el.textContent = CSS; document.head.appendChild(el);
}

/** Terminal-styled text input with optional label, prefix glyph and hint/error. */
export function Input({
  label, hint, error, size = 'md', prefix = '▸', showPrefix = true,
  required = false, disabled = false, id, className = '', ...rest
}) {
  const boxCls = ['vee-input', `vee-input--${size}`, error ? 'vee-input--invalid' : '', disabled ? 'vee-input--disabled' : ''].filter(Boolean).join(' ');
  return (
    <label className={['vee-field', className].filter(Boolean).join(' ')} htmlFor={id}>
      {label && <span className="vee-field__label">{label}{required && <span className="req"> *</span>}</span>}
      <span className={boxCls}>
        {showPrefix && <span className="vee-input__prefix">{prefix}</span>}
        <input id={id} disabled={disabled} {...rest} />
      </span>
      {(error || hint) && <span className={['vee-field__hint', error ? 'vee-field__hint--error' : ''].filter(Boolean).join(' ')}>{error || hint}</span>}
    </label>
  );
}
