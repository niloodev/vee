import React from 'react';
import { IconButton } from '../core/IconButton.jsx';

const CSS = `
@keyframes vee-dlg-in { from { opacity:0; transform:translateY(8px) scale(.985); } to { opacity:1; transform:none; } }
@keyframes vee-ov-in { from { opacity:0; } to { opacity:1; } }
.vee-overlay{
  position:fixed;inset:0;z-index:120;display:grid;place-items:center;padding:24px;
  background:color-mix(in srgb, var(--vee-black) 74%, transparent);
  backdrop-filter:blur(6px);animation:vee-ov-in var(--dur-med) var(--ease-out);
  font-family:var(--font-mono);
}
.vee-dialog{
  display:flex;flex-direction:column;width:100%;max-width:92vw;max-height:88vh;
  background:var(--vee-surface-1);border:1px solid var(--vee-line-strong);
  border-radius:var(--radius-lg);box-shadow:var(--shadow-lg);overflow:hidden;
  animation:vee-dlg-in var(--dur-med) var(--ease-out);
}
.vee-dialog__bar{
  display:flex;align-items:center;gap:10px;padding:11px 14px;flex:none;
  background:var(--vee-surface-2);border-bottom:1px solid var(--vee-line);
}
.vee-dialog__lights{ display:flex;gap:6px; }
.vee-dialog__lights i{ width:9px;height:9px;border-radius:50%;display:block; }
.vee-dialog__title{ font-size:12px;color:var(--text-body);letter-spacing:var(--tracking-wide); }
.vee-dialog__title b{ color:var(--vee-green);font-weight:400; }
.vee-dialog__body{ padding:22px 24px;overflow-y:auto; }
.vee-dialog__footer{
  display:flex;align-items:center;justify-content:flex-end;gap:10px;flex:none;
  padding:14px 20px;border-top:1px solid var(--vee-line);background:var(--vee-surface-1);
}
`;
if (typeof document !== 'undefined' && !document.getElementById('vee-dialog-css')) {
  const el = document.createElement('style'); el.id = 'vee-dialog-css'; el.textContent = CSS; document.head.appendChild(el);
}

/** Terminal-window modal dialog. Renders nothing when `open` is false. */
export function Dialog({ open, onClose, title = 'window.sh', footer, width = 540, children, className = '', ...rest }) {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape' && onClose) onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="vee-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget && onClose) onClose(); }}>
      <div className={['vee-dialog', className].filter(Boolean).join(' ')} style={{ width }} role="dialog" aria-modal="true" {...rest}>
        <div className="vee-dialog__bar">
          <span className="vee-dialog__lights">
            <i style={{ background: 'var(--vee-red)' }} />
            <i style={{ background: 'var(--vee-amber)' }} />
            <i style={{ background: 'var(--vee-green)' }} />
          </span>
          <span className="vee-dialog__title">vee: <b>{title}</b></span>
          <span style={{ marginLeft: 'auto' }}>
            <IconButton size="sm" aria-label="Close" onClick={onClose}>✕</IconButton>
          </span>
        </div>
        <div className="vee-dialog__body">{children}</div>
        {footer && <div className="vee-dialog__footer">{footer}</div>}
      </div>
    </div>
  );
}
