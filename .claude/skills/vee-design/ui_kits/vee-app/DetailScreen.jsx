/* inline editable numeric field used in the progress tracker */
(function () {
  if (typeof document === 'undefined' || document.getElementById('vee-numbox-css')) return;
  const el = document.createElement('style'); el.id = 'vee-numbox-css';
  el.textContent = `.vee-numbox{ -moz-appearance:textfield; background:var(--vee-surface-3); border:1px solid var(--vee-line-strong); color:var(--text-strong); border-radius:var(--radius-sm); outline:none; text-align:center; transition:border-color var(--dur-fast),box-shadow var(--dur-fast); }
.vee-numbox:focus{ border-color:var(--vee-green-dim); box-shadow:0 0 0 3px var(--vee-green-glow); }
.vee-numbox::-webkit-outer-spin-button,.vee-numbox::-webkit-inner-spin-button{ -webkit-appearance:none; margin:0; }`;
  document.head.appendChild(el);
})();

function NumBox({ value, onChange, suffix, big, width }) {
  const w = width || (big ? 70 : 60);
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
      <input className="vee-numbox" type="number" min="0" value={value}
        onChange={(e) => onChange(Math.max(0, parseInt(e.target.value || '0', 10)))}
        onFocus={(e) => e.target.select()}
        style={{ width: w, fontFamily: big ? 'var(--font-display)' : 'var(--font-mono)', fontWeight: big ? 400 : 700, fontSize: big ? 26 : 13, padding: big ? '4px 6px' : '6px 8px' }} />
      {suffix && <span style={{ fontSize: 11, color: 'var(--text-dim)' }}>{suffix}</span>}
    </span>
  );
}

/* Inline, click-to-edit free-form notes: editable WITHOUT opening the edit modal. */
function InlineNotes({ value, onSave, accent }) {
  const { Icon } = window;
  const [editing, setEditing] = React.useState(false);
  const [draft, setDraft] = React.useState(value || '');
  const ref = React.useRef(null);
  React.useEffect(() => { setDraft(value || ''); }, [value]);
  React.useEffect(() => { if (editing && ref.current) { ref.current.focus(); ref.current.setSelectionRange(ref.current.value.length, ref.current.value.length); } }, [editing]);
  const commit = () => { setEditing(false); if ((draft || '') !== (value || '')) onSave(draft.trim()); };
  const cancel = () => { setDraft(value || ''); setEditing(false); };

  return (
    <div style={{ background: 'var(--vee-surface-1)', border: '1px solid var(--vee-line)', borderRadius: 'var(--radius-md)', padding: 18, marginTop: 18 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: 8 }}><Icon name="note" size={13} /> Notes</span>
        {!editing && (
          <button onClick={() => setEditing(true)} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: 'transparent', border: 'none', cursor: 'pointer', color: accent, fontFamily: 'var(--font-mono)', fontSize: 11 }}>
            <Icon name="pencil" size={12} /> {value ? 'Edit' : 'Add note'}
          </button>
        )}
      </div>
      {editing ? (
        <div>
          <textarea ref={ref} value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={commit}
            onKeyDown={(e) => { if (e.key === 'Escape') cancel(); if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) commit(); }}
            placeholder="Jot an observation… (⌘/Ctrl+Enter to save, Esc to cancel)" rows={3}
            style={{ width: '100%', resize: 'vertical', background: 'var(--vee-surface-3)', border: `1px solid ${accent}`, borderRadius: 'var(--radius-sm)', color: 'var(--text-strong)', fontFamily: 'var(--font-mono)', fontSize: 13, lineHeight: 1.6, padding: '10px 12px', outline: 'none', boxSizing: 'border-box' }} />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 8 }}>
            <button onMouseDown={(e) => { e.preventDefault(); cancel(); }} style={{ background: 'transparent', border: '1px solid var(--vee-line-strong)', borderRadius: 'var(--radius-sm)', color: 'var(--text-body)', fontFamily: 'var(--font-mono)', fontSize: 11, padding: '5px 11px', cursor: 'pointer' }}>Cancel</button>
            <button onMouseDown={(e) => { e.preventDefault(); commit(); }} style={{ background: accent, border: '1px solid transparent', borderRadius: 'var(--radius-sm)', color: 'var(--accent-on)', fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, padding: '5px 11px', cursor: 'pointer' }}>Save</button>
          </div>
        </div>
      ) : value ? (
        <p onClick={() => setEditing(true)} style={{ margin: 0, fontSize: 13.5, color: 'var(--text-body)', lineHeight: 1.65, whiteSpace: 'pre-wrap', cursor: 'text' }}>{value}</p>
      ) : (
        <p onClick={() => setEditing(true)} style={{ margin: 0, fontSize: 13, color: 'var(--text-faint)', fontStyle: 'italic', cursor: 'text' }}>No notes yet: click to add an observation.</p>
      )}
    </div>
  );
}

const StepBtn = ({ onClick, children, label }) => (
  <button onClick={onClick} aria-label={label} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5, height: 34, padding: '0 12px', background: 'var(--vee-surface-3)', border: '1px solid var(--vee-line-strong)', borderRadius: 'var(--radius-sm)', color: 'var(--text-body)', fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
    onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--vee-surface-2)'; e.currentTarget.style.color = 'var(--text-strong)'; }}
    onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--vee-surface-3)'; e.currentTarget.style.color = 'var(--text-body)'; }}>{children}</button>
);

const panelLabel = { fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--text-dim)', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 };

function readImg(file, cb) { const r = new FileReader(); r.onload = () => cb(r.result); r.readAsDataURL(file); }

function DetailScreen({ item, onBack, onUpdate, onEdit, onDelete }) {
  const DS = window.VeeDesignSystem_330a50;
  const { Button, IconButton, Badge, Tag, ProgressBar, Rating, Select, Input } = DS;
  const { Icon, CoverSearch } = window;
  const [it, setIt] = React.useState(item);
  const [coverSearch, setCoverSearch] = React.useState(false);
  const coverRef = React.useRef(null);
  const iconRef = React.useRef(null);
  React.useEffect(() => { setIt(item); }, [item]);
  const patch = (p) => { const next = { ...it, ...p }; setIt(next); onUpdate && onUpdate(next); };

  const isGame = (it.domain || 'media') === 'game';
  const accent = isGame ? 'var(--vee-azure)' : 'var(--vee-green)';

  const initials = it.title.replace(/[^A-Za-z0-9 ]/g, '').split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();

  // top-bar archive/restore: domain-aware
  const archived = it.status === 'archived';
  const topAction = isGame
    ? (archived
        ? <Button variant="secondary" size="sm" icon={<Icon name="hardDrive" size={15} />} onClick={() => patch({ status: 'installed' })}>Install</Button>
        : <Button variant="secondary" size="sm" icon={<Icon name="archive" size={15} />} onClick={() => patch({ status: 'archived', launcher: '' })}>Archive</Button>)
    : (archived
        ? <Button variant="secondary" size="sm" icon={<Icon name="rotate" size={15} />} onClick={() => patch({ status: it.prevStatus || 'backlog', prevStatus: undefined })}>Restore</Button>
        : <Button variant="secondary" size="sm" icon={<Icon name="archive" size={15} />} onClick={() => patch({ status: 'archived', prevStatus: it.status })}>Archive</Button>);

  const tc = isGame ? accent : ({ Series: 'var(--vee-green)', Film: 'var(--vee-cyan)', Podcast: 'var(--vee-magenta)', 'Video series': 'var(--vee-amber)' }[it.type]);

  return (
    <div style={{ flex: 1, minWidth: 0, height: '100%', overflowY: 'auto', fontFamily: 'var(--font-mono)' }}>
      {/* top bar */}
      <div style={{ position: 'sticky', top: 0, zIndex: 5, display: 'flex', alignItems: 'center', gap: 12, padding: '14px 32px', background: 'color-mix(in srgb, var(--vee-bg) 88%, transparent)', backdropFilter: 'blur(8px)', borderBottom: '1px solid var(--vee-line)' }}>
        <Button variant="ghost" size="sm" icon={<Icon name="chevL" size={16} />} onClick={onBack}>{isGame ? 'Games' : 'Library'}</Button>
        <span style={{ fontSize: 12, color: 'var(--text-faint)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>/ {it.title}</span>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, flexShrink: 0 }}>
          <Button variant="secondary" size="sm" icon={<Icon name="pencil" size={14} />} onClick={() => onEdit && onEdit(it)}>Edit</Button>
          {topAction}
          <Button variant="danger" size="sm" icon={<Icon name="x" size={15} />} onClick={() => onDelete && onDelete(it.id)}>Delete</Button>
        </div>
      </div>

      <div style={{ padding: '32px', display: 'grid', gridTemplateColumns: '260px 1fr', gap: 36, maxWidth: 1040 }}>
        {/* poster column */}
        <div>
          <div style={{ position: 'relative', aspectRatio: '2/3', borderRadius: 'var(--radius-md)', overflow: 'hidden', border: '1px solid var(--vee-line)', background: `radial-gradient(120% 120% at 30% 20%, color-mix(in srgb, ${tc} 34%, var(--vee-surface-2)), var(--vee-surface-3))`, display: 'grid', placeItems: 'center', boxShadow: 'var(--shadow-md)' }}>
            {it.cover
              ? <img src={it.cover} alt={it.title} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
              : <span style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 80, color: 'rgba(255,255,255,.92)' }}>{initials}</span>}
            <span style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '45%', background: 'linear-gradient(180deg,transparent,rgba(7,8,10,.82))', pointerEvents: 'none' }} />
            {/* game launcher icon chip */}
            {isGame && (
              <span style={{ position: 'absolute', top: 10, left: 10, width: 40, height: 40, borderRadius: 'var(--radius-sm)', overflow: 'hidden', border: '1px solid var(--vee-line-strong)', background: 'var(--vee-surface-2)', display: 'grid', placeItems: 'center', boxShadow: 'var(--shadow-sm)' }}>
                {it.icon ? <img src={it.icon} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Icon name="gamepad" size={18} style={{ color: accent }} />}
              </span>
            )}
            <div style={{ position: 'absolute', bottom: 10, left: 10, right: 10, display: 'flex', gap: 6 }}>
              <Button variant="secondary" size="sm" icon={<Icon name="upload" size={13} />} onClick={() => coverRef.current && coverRef.current.click()} style={{ flex: 1 }}>Upload</Button>
              <Button variant="secondary" size="sm" icon={<Icon name="globe" size={13} />} onClick={() => setCoverSearch(true)} style={{ flex: 1 }}>Search</Button>
              {it.cover && <IconButton size="sm" bordered aria-label="Remove cover" onClick={() => patch({ cover: '' })}><Icon name="x" size={14} /></IconButton>}
            </div>
            <input ref={coverRef} type="file" accept="image/*" onChange={(e) => { const f = e.target.files && e.target.files[0]; if (f) readImg(f, (d) => patch({ cover: d })); e.target.value = ''; }} style={{ display: 'none' }} />
          </div>

          {/* primary action */}
          <div style={{ marginTop: 14 }}>
            {isGame ? (
              archived
                ? <Button variant="primary" block icon={<Icon name="hardDrive" size={15} />} onClick={() => patch({ status: 'installed' })}>Install game</Button>
                : (it.launcher
                    ? <Button variant="primary" block icon={<Icon name="play" size={15} fill="var(--accent-on)" strokeWidth={0} />} onClick={() => { try { window.open(it.launcher, '_blank'); } catch (e) {} }}>Launch game</Button>
                    : <Button variant="secondary" block icon={<Icon name="link" size={15} />} disabled>Set a launcher below</Button>)
            ) : (
              it.type === 'Film'
                ? <Button variant="primary" block icon={<Icon name="play" size={15} fill="var(--accent-on)" strokeWidth={0} />} onClick={() => patch({ value: it.total, status: 'completed' })}>Mark watched</Button>
                : <Button variant="primary" block icon={<Icon name="plus" size={16} strokeWidth={2.5} />} onClick={() => patch({ value: Math.min((it.total || 99999), it.value + 1), epMinute: 0, status: (it.value + 1) >= it.total && it.total > 0 ? 'completed' : 'watching' })}>Log next episode</Button>
            )}
          </div>

          {/* game: launcher icon upload */}
          {isGame && (
            <div style={{ marginTop: 12, background: 'var(--vee-surface-1)', border: '1px solid var(--vee-line)', borderRadius: 'var(--radius-md)', padding: 12, display: 'flex', alignItems: 'center', gap: 11 }}>
              <span style={{ width: 36, height: 36, flex: 'none', borderRadius: 'var(--radius-sm)', overflow: 'hidden', border: '1px solid var(--vee-line-strong)', background: 'var(--vee-surface-2)', display: 'grid', placeItems: 'center' }}>
                {it.icon ? <img src={it.icon} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Icon name="gamepad" size={16} style={{ color: accent }} />}
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 11, letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--text-dim)' }}>Launcher icon</div>
                <div style={{ display: 'flex', gap: 10, marginTop: 5 }}>
                  <button onClick={() => iconRef.current && iconRef.current.click()} style={{ background: 'transparent', border: 'none', color: accent, fontFamily: 'var(--font-mono)', fontSize: 11, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4, padding: 0 }}><Icon name="upload" size={12} /> Upload</button>
                  {it.icon && <button onClick={() => patch({ icon: '' })} style={{ background: 'transparent', border: 'none', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)', fontSize: 11, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4, padding: 0 }}><Icon name="x" size={12} /> Remove</button>}
                </div>
              </div>
              <input ref={iconRef} type="file" accept="image/*" onChange={(e) => { const f = e.target.files && e.target.files[0]; if (f) readImg(f, (d) => patch({ icon: d })); e.target.value = ''; }} style={{ display: 'none' }} />
            </div>
          )}
        </div>

        {/* details column */}
        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10, flexWrap: 'wrap' }}>
            <span style={{ color: tc, display: 'flex' }}><Icon name={isGame ? 'gamepad' : ({ Series: 'tv', Film: 'film', Podcast: 'mic', 'Video series': 'layers' }[it.type])} size={16} /></span>
            <span style={{ fontFamily: 'var(--font-pixel)', fontSize: 10, letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: tc }}>{isGame ? it.gameType : it.type}</span>
            <span style={{ fontSize: 12, color: 'var(--text-faint)' }}>· {it.year}{isGame && it.platform ? ` · ${it.platform}` : ''}</span>
            <Badge status={it.status} />
          </div>
          <h1 style={{ margin: '0 0 14px', fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 56, color: 'var(--text-strong)', letterSpacing: 'var(--tracking-tight)', lineHeight: 0.95 }}>{it.title}</h1>
          <p style={{ margin: '0 0 18px', maxWidth: 560, fontSize: 13.5, color: 'var(--text-body)', lineHeight: 1.65 }}>{isGame ? it.description : it.synopsis}</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 26 }}>
            {(it.genres || []).map((g) => <Tag key={g}>{g}</Tag>)}
          </div>

          {isGame ? (
            <GamePanel it={it} patch={patch} accent={accent} />
          ) : (
            <MediaPanel it={it} patch={patch} />
          )}

          {/* inline notes: both domains */}
          <InlineNotes value={it.notes} onSave={(v) => patch({ notes: v })} accent={accent} />
        </div>
      </div>
      {CoverSearch && <CoverSearch open={coverSearch} title={it.title} onClose={() => setCoverSearch(false)}
        onPick={(src) => { patch({ cover: src }); setCoverSearch(false); }} />}
    </div>
  );
}

/* ── GAME tracking / launcher / metadata panel ── */
function GamePanel({ it, patch, accent }) {
  const DS = window.VeeDesignSystem_330a50;
  const { Rating, Select, Input } = DS;
  const { Icon, TagInput } = window;
  const archived = it.status === 'archived';
  const meta = [
    { ic: 'cpu', label: 'Developer', val: it.developer },
    { ic: 'globe', label: 'Publisher', val: it.publisher },
    { ic: 'monitor', label: 'Platform', val: it.platform },
    { ic: it.gameType === 'Emulated' ? 'cpu' : 'monitor', label: 'Type', val: it.gameType },
    { ic: 'calendar', label: 'Year', val: it.year || '·' },
    { ic: 'refresh', label: 'Last played', val: it.lastPlayed || '·' },
  ];
  return (
    <div style={{ background: 'var(--vee-surface-1)', border: '1px solid var(--vee-line)', borderRadius: 'var(--radius-md)', padding: 22 }}>
      <div style={panelLabel}><Icon name="gamepad" size={13} /> Game details</div>

      {/* genre tags */}
      <div style={{ marginBottom: 20 }}>
        <TagInput label="Genres" value={it.genres || []} onChange={(g) => patch({ genres: g })} accent={accent}
          placeholder="add a genre: Enter to confirm" suggestions={['Action', 'RPG', 'Metroidvania', 'Roguelike', 'Strategy', 'Shooter', 'Platformer', 'Puzzle', 'Adventure', 'Indie']} />
      </div>

      {/* launcher link: installed only */}
      <div style={{ borderTop: '1px solid var(--vee-line)', paddingTop: 18, marginBottom: 18 }}>
        {archived ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12, color: 'var(--text-dim)' }}>
            <Icon name="archive" size={15} /> Archived: install the game to set a launcher link.
          </div>
        ) : (
          <Input label="Launcher link" showPrefix prefix={<Icon name="link" size={13} />} value={it.launcher || ''}
            onChange={(e) => patch({ launcher: e.target.value })} placeholder="steam://rungameid/…  ·  path to .exe  ·  shell:AppsFolder\…" />
        )}
        {it.installDir && !archived && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11, color: 'var(--text-faint)', marginTop: 8 }}>
            <Icon name="folder" size={12} /> {it.installDir}
          </div>
        )}
      </div>

      {/* metadata grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14, borderTop: '1px solid var(--vee-line)', paddingTop: 18 }}>
        {meta.map((m) => (
          <div key={m.label}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10, letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--text-faint)', marginBottom: 5 }}><Icon name={m.ic} size={11} />{m.label}</div>
            <div style={{ fontSize: 13, color: 'var(--text-strong)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.val || '·'}</div>
          </div>
        ))}
      </div>

      {/* status + rating */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, alignItems: 'start', marginTop: 22, paddingTop: 20, borderTop: '1px solid var(--vee-line)' }}>
        <Select label="Status" value={it.status} onChange={(e) => { const s = e.target.value; patch(s === 'archived' ? { status: 'archived', launcher: '' } : { status: s }); }}
          options={[{ value: 'installed', label: 'Installed' }, { value: 'archived', label: 'Archived' }]} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={{ fontSize: 11, letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--text-dim)' }}>Your rating</span>
          <div style={{ paddingTop: 7 }}><Rating value={it.rating} onChange={(v) => patch({ rating: v })} size={22} /></div>
        </div>
      </div>
    </div>
  );
}

/* ── MEDIA progress tracker panel (unchanged behavior) ── */
function MediaPanel({ it, patch }) {
  const DS = window.VeeDesignSystem_330a50;
  const { IconButton, ProgressBar, Rating, Select } = DS;
  const { Icon } = window;
  const isFilm = it.type === 'Film';
  const hasTotal = it.total > 0;
  const clamp = (n, lo, hi) => Math.max(lo, hi != null ? Math.min(hi, n) : n);
  const bumpMin = (d) => { const v = clamp(it.value + d, 0, it.total || 99999); patch({ value: v, status: v >= it.total && it.total > 0 ? 'completed' : (v > 0 ? 'watching' : it.status) }); };
  const bumpEp = (d) => { const v = clamp(it.value + d, 0, it.total || 99999); patch({ value: v, epMinute: 0, status: v >= it.total && it.total > 0 ? 'completed' : (v > 0 ? 'watching' : it.status) }); };
  const bumpEpMin = (d) => {
    let min = it.epMinute + d, ep = it.value, dur = it.epDuration || 0;
    if (dur > 0 && min >= dur) { ep = clamp(ep + 1, 0, it.total || 99999); min = 0; }
    if (min < 0) { if (ep > 0) { ep -= 1; min = Math.max(0, dur - 5); } else min = 0; }
    patch({ epMinute: min, value: ep, status: ep >= it.total && it.total > 0 ? 'completed' : 'watching' });
  };
  return (
    <div style={{ background: 'var(--vee-surface-1)', border: '1px solid var(--vee-line)', borderRadius: 'var(--radius-md)', padding: 22 }}>
      <div style={panelLabel}><Icon name="zap" size={13} /> Progress tracker</div>
      {isFilm ? (
        <div style={{ marginBottom: 22 }}>
          <ProgressBar value={it.value} total={it.total} label="Runtime" unit="min" />
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
            <StepBtn onClick={() => bumpMin(-5)} label="-5 min">− 5m</StepBtn>
            <NumBox big value={it.value} suffix="min" onChange={(n) => patch({ value: clamp(n, 0, it.total || 99999), status: n >= it.total && it.total > 0 ? 'completed' : (n > 0 ? 'watching' : it.status) })} />
            <span style={{ fontSize: 18, color: 'var(--text-faint)', fontFamily: 'var(--font-display)' }}>/</span>
            <NumBox big value={it.total} suffix="min total" onChange={(n) => patch({ total: n })} />
            <StepBtn onClick={() => bumpMin(5)} label="+5 min">+ 5m</StepBtn>
            <StepBtn onClick={() => bumpMin(10)} label="+10 min">+ 10m</StepBtn>
            <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--text-dim)' }}>{Math.max(0, it.total - it.value)}m left</span>
          </div>
        </div>
      ) : (
        <>
          <div style={{ marginBottom: 20 }}>
            <ProgressBar value={it.value} total={it.total || it.value} label={hasTotal ? 'Episodes' : 'Episodes watched'} unit={it.unit} showCount={hasTotal} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
              <IconButton bordered aria-label="one fewer episode" onClick={() => bumpEp(-1)}><Icon name="x" size={14} style={{ transform: 'rotate(45deg)' }} /></IconButton>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 34, color: 'var(--text-strong)', minWidth: 44, textAlign: 'center' }}>{it.value}</span>
              <IconButton bordered aria-label="one more episode" onClick={() => bumpEp(1)}><Icon name="plus" size={14} /></IconButton>
              <span style={{ fontSize: 18, color: 'var(--text-faint)', fontFamily: 'var(--font-display)', marginLeft: 4 }}>/</span>
              <NumBox value={it.total} suffix="eps total (0 = ongoing)" onChange={(n) => patch({ total: n, status: it.value >= n && n > 0 ? 'completed' : (it.status === 'completed' ? 'watching' : it.status) })} />
              <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--text-dim)' }}>{hasTotal ? `${Math.max(0, it.total - it.value)} eps left` : 'ongoing'}</span>
            </div>
          </div>
          <div style={{ borderTop: '1px solid var(--vee-line)', paddingTop: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, gap: 10, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 11, letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--text-dim)' }}>Position · episode {it.value + 1}</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <NumBox value={it.epMinute} suffix="min in" onChange={(n) => patch({ epMinute: clamp(n, 0, it.epDuration || 99999) })} />
                <span style={{ color: 'var(--text-faint)' }}>/</span>
                <NumBox value={it.epDuration} suffix="min long" onChange={(n) => patch({ epDuration: n })} />
              </span>
            </div>
            <ProgressBar value={it.epMinute} total={it.epDuration || 1} showCount={false} label={null} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
              <StepBtn onClick={() => bumpEpMin(-5)} label="back 5 min">− 5m</StepBtn>
              <StepBtn onClick={() => bumpEpMin(5)} label="forward 5 min">+ 5m</StepBtn>
              <StepBtn onClick={() => bumpEpMin(10)} label="forward 10 min">+ 10m</StepBtn>
              <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--text-dim)' }}>finishing the episode advances to the next</span>
            </div>
          </div>
        </>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, alignItems: 'start', marginTop: 22, paddingTop: 20, borderTop: '1px solid var(--vee-line)' }}>
        <Select label="Status" value={it.status} onChange={(e) => patch({ status: e.target.value })}
          options={[{ value: 'watching', label: 'Watching' }, { value: 'backlog', label: 'Backlog' }, { value: 'completed', label: 'Completed' }, { value: 'dropped', label: 'Dropped' }, { value: 'archived', label: 'Archived' }]} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={{ fontSize: 11, letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--text-dim)' }}>Your rating</span>
          <div style={{ paddingTop: 7 }}><Rating value={it.rating} onChange={(v) => patch({ rating: v })} size={22} /></div>
        </div>
      </div>
    </div>
  );
}

window.DetailScreen = DetailScreen;
