import React from 'react';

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
  const el = document.createElement('style'); el.id = 'vee-iconbtn-css'; el.textContent = CSS; document.head.appendChild(el);
}

/** Square icon-only button for toolbars and card actions. */
export function IconButton({ size = 'md', bordered = false, active = false, disabled = false, children, className = '', ...rest }) {
  const cls = ['vee-iconbtn', `vee-iconbtn--${size}`, bordered ? 'vee-iconbtn--bordered' : '', active ? 'vee-iconbtn--active' : '', className].filter(Boolean).join(' ');
  return <button className={cls} disabled={disabled} {...rest}>{children}</button>;
}
