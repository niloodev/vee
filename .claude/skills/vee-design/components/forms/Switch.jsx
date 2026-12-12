import React from 'react';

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
  const el = document.createElement('style'); el.id = 'vee-switch-css'; el.textContent = CSS; document.head.appendChild(el);
}

/** On/off toggle switch. Controlled via `checked` or uncontrolled. */
export function Switch({ checked, defaultChecked, onChange, disabled = false, label, className = '', ...rest }) {
  const cls = ['vee-switch', disabled ? 'vee-switch--disabled' : '', className].filter(Boolean).join(' ');
  return (
    <label className={cls}>
      <input type="checkbox" checked={checked} defaultChecked={defaultChecked} onChange={onChange} disabled={disabled} {...rest} />
      <span className="vee-switch__track"><span className="vee-switch__knob" /></span>
      {label && <span>{label}</span>}
    </label>
  );
}
