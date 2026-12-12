import React from 'react';
import { Badge } from '../core/Badge.jsx';
import { Rating } from './Rating.jsx';

/* How a game runs locally: each type gets a recognizable hue.
   Native = a normal executable; Emulated = a ROM run through an emulator. */
const TYPE = {
  Native:   { c: 'var(--vee-azure)' },
  Emulated: { c: 'var(--vee-amber)' },
};

const CSS = `
.vee-gcard{
  display:flex;flex-direction:column;gap:0;width:100%;font-family:var(--font-mono);
  background:var(--vee-surface-1);border:1px solid var(--vee-line);
  border-radius:var(--radius-md);overflow:hidden;cursor:pointer;
  transition:border-color var(--dur-med) var(--ease-out),transform var(--dur-med) var(--ease-out),box-shadow var(--dur-med) var(--ease-out);
}
.vee-gcard:hover{ transform:translateY(-3px);border-color:var(--vee-azure-dim);box-shadow:var(--shadow-md); }
.vee-gcard__poster{ position:relative;aspect-ratio:2/3;overflow:hidden;background:var(--vee-surface-3); }
.vee-gcard__poster img{ width:100%;height:100%;object-fit:cover;display:block; }
.vee-gcard__ph{ position:absolute;inset:0;display:flex;align-items:center;justify-content:center; }
.vee-gcard__ph-init{ font-family:var(--font-display);font-weight:400;font-size:58px;color:rgba(255,255,255,.9);letter-spacing:0.01em; }
.vee-gcard__poster::after{ content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 42%,rgba(7,8,10,.86) 100%);pointer-events:none; }
.vee-gcard__badge{ position:absolute;top:8px;left:8px;z-index:2; }
.vee-gcard__type{ position:absolute;top:8px;right:8px;z-index:2;display:flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:var(--radius-sm);background:rgba(7,8,10,.74);backdrop-filter:blur(4px);border:1px solid var(--vee-line);color:var(--vee-azure); }
.vee-gcard__icon{ position:absolute;left:10px;bottom:10px;z-index:2;width:34px;height:34px;border-radius:var(--radius-sm);overflow:hidden;border:1px solid var(--vee-line-strong);background:var(--vee-surface-2);display:flex;align-items:center;justify-content:center;box-shadow:var(--shadow-sm); }
.vee-gcard__icon img{ width:100%;height:100%;object-fit:cover;display:block; }
.vee-gcard__icon-init{ font-family:var(--font-pixel);font-size:11px;color:var(--vee-azure); }
.vee-gcard__launch{ position:absolute;right:10px;bottom:10px;z-index:2;display:flex;align-items:center;gap:5px;padding:4px 8px;border-radius:var(--radius-full);background:rgba(7,8,10,.72);backdrop-filter:blur(4px);border:1px solid var(--vee-green-dim);color:var(--vee-green);font-size:9px;letter-spacing:var(--tracking-caps);text-transform:uppercase; }
.vee-gcard__launch i{ width:6px;height:6px;border-radius:50%;background:var(--vee-green);box-shadow:0 0 6px var(--vee-green-glow); }
.vee-gcard__body{ padding:12px 12px 14px;display:flex;flex-direction:column;gap:9px; }
.vee-gcard__title{ font-family:var(--font-display);font-weight:400;font-size:21px;color:var(--text-strong);line-height:1;letter-spacing:var(--tracking-tight);overflow:hidden;text-overflow:ellipsis;white-space:nowrap; }
.vee-gcard__sub{ font-size:11px;color:var(--text-dim);letter-spacing:var(--tracking-wide);margin-top:3px;display:flex;align-items:center;gap:6px;overflow:hidden;white-space:nowrap; }
.vee-gcard__src{ flex:none; }
.vee-gcard__meta{ display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px;color:var(--text-dim);white-space:nowrap; }
.vee-gcard__play{ display:inline-flex;align-items:center;gap:5px; }
`;
if (typeof document !== 'undefined' && !document.getElementById('vee-gcard-css')) {
  const el = document.createElement('style'); el.id = 'vee-gcard-css'; el.textContent = CSS; document.head.appendChild(el);
}

const GAMEPAD = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'block' }}>
    <line x1="6" x2="10" y1="11" y2="11" /><line x1="8" x2="8" y1="9" y2="13" /><line x1="15" x2="15.01" y1="12" y2="12" /><line x1="18" x2="18.01" y1="10" y2="10" />
    <path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z" />
  </svg>
);

/**
 * Poster card for a game in the library, Playnite-flavored: portrait cover,
 * a small launcher icon chip, type, genres, rating, and an "installed" cue.
 */
export function GameCard({
  title, cover, icon, status = 'installed', platform, gameType = 'Native',
  year, genres = [], rating, hasLauncher = false, className = '', ...rest
}) {
  const s = TYPE[gameType] || TYPE.Native;
  const rt = rating != null && rating !== '' ? Number(rating) : NaN;
  const installed = status === 'installed';
  const initials = (title || '?').replace(/[^A-Za-z0-9 ]/g, '').split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase() || '?';
  const sub = [platform, year].filter(Boolean).join(' · ');
  return (
    <article className={['vee-gcard', className].filter(Boolean).join(' ')} {...rest}>
      <div className="vee-gcard__poster">
        {cover
          ? <img src={cover} alt={title} />
          : <div className="vee-gcard__ph" style={{ background: 'radial-gradient(120% 120% at 30% 20%, color-mix(in srgb, var(--vee-azure) 30%, var(--vee-surface-2)), var(--vee-surface-3))' }}>
              <span className="vee-gcard__ph-init">{initials}</span>
            </div>}
        <div className="vee-gcard__badge"><Badge status={status} /></div>
        <span className="vee-gcard__type" title="Game">{GAMEPAD}</span>
        {/* launcher icon chip (Playnite signature) */}
        <span className="vee-gcard__icon">
          {icon ? <img src={icon} alt="" /> : <span className="vee-gcard__icon-init">{initials.slice(0, 2)}</span>}
        </span>
        {installed && hasLauncher && <span className="vee-gcard__launch"><i />Ready</span>}
      </div>
      <div className="vee-gcard__body">
        <div>
          <div className="vee-gcard__title">{title}</div>
          {sub && (
            <div className="vee-gcard__sub">
              <span className="vee-gcard__src" style={{ color: s.c }}>{gameType}</span>
              <span>· {sub}</span>
            </div>
          )}
        </div>
        <div className="vee-gcard__meta">
          <span className="vee-gcard__play">{(genres && genres.length) ? genres.slice(0, 2).join(' · ') : platform}</span>
          {!isNaN(rt) && rt > 0 ? <Rating value={rt} size={13} showValue={false} /> : <span style={{ color: 'var(--text-faint)' }}>unrated</span>}
        </div>
      </div>
    </article>
  );
}
