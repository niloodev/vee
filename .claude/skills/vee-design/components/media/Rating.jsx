import React from 'react';

const CSS = `
.vee-rating{ display:inline-flex;align-items:center;gap:8px;font-family:var(--font-mono); }
.vee-rating__stars{ display:inline-flex;gap:2px; }
.vee-rating__star{ font-size:16px;line-height:1;color:var(--vee-fg-faint);background:none;border:none;padding:0;cursor:default; }
.vee-rating--interactive .vee-rating__star{ cursor:pointer;transition:transform var(--dur-fast) var(--ease-out); }
.vee-rating--interactive .vee-rating__star:hover{ transform:scale(1.18); }
.vee-rating__star--on{ color:var(--vee-amber); }
.vee-rating__num{ font-size:12px;color:var(--text-body); }
.vee-rating__num b{ color:var(--vee-amber);font-weight:700; }
`;
if (typeof document !== 'undefined' && !document.getElementById('vee-rating-css')) {
  const el = document.createElement('style'); el.id = 'vee-rating-css'; el.textContent = CSS; document.head.appendChild(el);
}

/** Star rating. Read-only by default; pass onChange to make it interactive. */
export function Rating({ value = 0, max = 5, onChange, showValue = true, size = 16, className = '', ...rest }) {
  const interactive = typeof onChange === 'function';
  const cls = ['vee-rating', interactive ? 'vee-rating--interactive' : '', className].filter(Boolean).join(' ');
  return (
    <span className={cls} {...rest}>
      <span className="vee-rating__stars">
        {Array.from({ length: max }).map((_, i) => {
          const on = i < Math.round(value);
          return (
            <button
              key={i}
              type="button"
              className={`vee-rating__star${on ? ' vee-rating__star--on' : ''}`}
              style={{ fontSize: size }}
              tabIndex={interactive ? 0 : -1}
              aria-label={`${i + 1} of ${max}`}
              onClick={interactive ? () => onChange(i + 1) : undefined}
            >{on ? '★' : '☆'}</button>
          );
        })}
      </span>
      {showValue && <span className="vee-rating__num"><b>{value || '-'}</b>/{max}</span>}
    </span>
  );
}
