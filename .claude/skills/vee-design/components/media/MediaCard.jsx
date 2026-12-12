import React from 'react';
import { Badge } from '../core/Badge.jsx';
import { ProgressBar } from './ProgressBar.jsx';
import { Rating } from './Rating.jsx';

const TYPE = {
  'Series':       { c: 'var(--vee-green)',   g: '◧' },
  'Film':         { c: 'var(--vee-cyan)',    g: '▶' },
  'Podcast':      { c: 'var(--vee-magenta)', g: '◉' },
  'Video series': { c: 'var(--vee-amber)',   g: '⊞' },
};

const CSS = `
.vee-mcard{
  display:flex;flex-direction:column;gap:0;width:100%;font-family:var(--font-mono);
  background:var(--vee-surface-1);border:1px solid var(--vee-line);
  border-radius:var(--radius-md);overflow:hidden;cursor:pointer;
  transition:border-color var(--dur-med) var(--ease-out),transform var(--dur-med) var(--ease-out),box-shadow var(--dur-med) var(--ease-out);
}
.vee-mcard:hover{ transform:translateY(-3px);border-color:var(--vee-line-strong);box-shadow:var(--shadow-md); }
.vee-mcard__poster{ position:relative;aspect-ratio:2/3;overflow:hidden;background:var(--vee-surface-3); }
.vee-mcard__poster img{ width:100%;height:100%;object-fit:cover;display:block; }
.vee-mcard__ph{ position:absolute;inset:0;display:flex;align-items:center;justify-content:center; }
.vee-mcard__ph-init{ font-family:var(--font-display);font-weight:400;font-size:58px;color:rgba(255,255,255,.9);letter-spacing:0.01em; }
.vee-mcard__poster::after{ content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 45%,rgba(7,8,10,.82) 100%);pointer-events:none; }
.vee-mcard__badge{ position:absolute;top:8px;left:8px;z-index:2; }
.vee-mcard__type{ position:absolute;top:8px;right:8px;z-index:2;display:flex;align-items:center;justify-content:center;width:24px;height:24px;font-size:13px;border-radius:var(--radius-sm);background:rgba(7,8,10,.74);backdrop-filter:blur(4px);border:1px solid var(--vee-line); }
.vee-mcard__body{ padding:12px 12px 14px;display:flex;flex-direction:column;gap:10px; }
.vee-mcard__title{ font-family:var(--font-display);font-weight:400;font-size:21px;color:var(--text-strong);line-height:1;letter-spacing:var(--tracking-tight);overflow:hidden;text-overflow:ellipsis;white-space:nowrap; }
.vee-mcard__sub{ font-size:11px;color:var(--text-dim);letter-spacing:var(--tracking-wide);margin-top:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap; }
.vee-mcard__prog{ display:flex;flex-direction:column;gap:5px; }
.vee-mcard__progmeta{ display:flex;align-items:baseline;justify-content:space-between;gap:8px;font-size:11px;color:var(--text-dim);white-space:nowrap; }
.vee-mcard__progmeta .cnt{ overflow:hidden;text-overflow:ellipsis;min-width:0; }
.vee-mcard__progmeta .pct{ color:var(--text-body);flex:none; }
`;
if (typeof document !== 'undefined' && !document.getElementById('vee-mcard-css')) {
  const el = document.createElement('style'); el.id = 'vee-mcard-css'; el.textContent = CSS; document.head.appendChild(el);
}

/** Poster card for a library item: cover, status, type, progress, rating. */
export function MediaCard({
  title, type = 'Series', status = 'watching', cover,
  value, total, unit = '', rating, subtitle, showProgress = true,
  className = '', ...rest
}) {
  const t = TYPE[type] || TYPE['Series'];
  // Coerce so string props (e.g. from template attributes) still work.
  const v = value != null && value !== '' ? Number(value) : NaN;
  const tot = total != null && total !== '' ? Number(total) : NaN;
  const rt = rating != null && rating !== '' ? Number(rating) : NaN;
  const initials = (title || '?').replace(/[^A-Za-z0-9 ]/g, '').split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase() || '?';
  return (
    <article className={['vee-mcard', className].filter(Boolean).join(' ')} {...rest}>
      <div className="vee-mcard__poster">
        {cover
          ? <img src={cover} alt={title} />
          : <div className="vee-mcard__ph" style={{ background: `radial-gradient(120% 120% at 30% 20%, color-mix(in srgb, ${t.c} 32%, var(--vee-surface-2)), var(--vee-surface-3))` }}>
              <span className="vee-mcard__ph-init">{initials}</span>
            </div>}
        <div className="vee-mcard__badge"><Badge status={status} /></div>
        <span className="vee-mcard__type" style={{ color: t.c }} title={type}>{t.g}</span>
      </div>
      <div className="vee-mcard__body">
        <div>
          <div className="vee-mcard__title">{title}</div>
          {subtitle && <div className="vee-mcard__sub">{subtitle}</div>}
        </div>
        {showProgress && !isNaN(v) && !isNaN(tot) && tot > 0 && (
          <div className="vee-mcard__prog">
            <div className="vee-mcard__progmeta">
              <span className="cnt">{v} / {tot}{unit ? ` ${unit}` : ''}</span>
              <span className="pct">{Math.min(100, Math.round((v / tot) * 100))}%</span>
            </div>
            <ProgressBar value={v} total={tot} showCount={false} label={null} />
          </div>
        )}
        {!isNaN(rt) && rt > 0 && <Rating value={rt} size={14} />}
      </div>
    </article>
  );
}
