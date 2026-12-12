import React from 'react';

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
export function Button({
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
  const cls = [
    'vee-btn',
    `vee-btn--${variant}`,
    `vee-btn--${size}`,
    block ? 'vee-btn--block' : '',
    className,
  ].filter(Boolean).join(' ');

  return (
    <button className={cls} disabled={disabled} {...rest}>
      {icon && <span className="vee-btn__ico">{icon}</span>}
      {children}
      {iconRight && <span className="vee-btn__ico">{iconRight}</span>}
    </button>
  );
}
