import React from 'react';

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
  const el = document.createElement('style'); el.id = 'vee-tag-css'; el.textContent = CSS; document.head.appendChild(el);
}

/** Low-key metadata tag (genre, media type, label). Optional removable affordance. */
export function Tag({ accent = false, onRemove, children, className = '', ...rest }) {
  const cls = ['vee-tag', accent ? 'vee-tag--type' : '', className].filter(Boolean).join(' ');
  return (
    <span className={cls} {...rest}>
      {children}
      {onRemove && <span className="vee-tag__x" onClick={onRemove} role="button" aria-label="Remove">×</span>}
    </span>
  );
}
