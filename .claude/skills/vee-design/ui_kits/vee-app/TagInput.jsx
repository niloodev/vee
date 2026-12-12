/* Chip-based tag editor: type a tag and press Enter (or comma) to add it,
   click the × to remove. Terminal-flavored: each tag is prefixed with "#".
   Used for genres on both the add/edit form and the detail screen. */
function TagInput({ value = [], onChange, placeholder = 'add a tag…', accent = 'var(--accent)', suggestions = [], label }) {
  const { Icon } = window;
  const [draft, setDraft] = React.useState('');
  const inputRef = React.useRef(null);

  const tags = Array.isArray(value) ? value : [];
  const norm = (s) => s.trim().replace(/^#+/, '').trim();
  const add = (raw) => {
    const t = norm(raw);
    if (!t) return;
    if (tags.some((x) => x.toLowerCase() === t.toLowerCase())) { setDraft(''); return; }
    onChange([...tags, t]);
    setDraft('');
  };
  const remove = (t) => onChange(tags.filter((x) => x !== t));

  const onKey = (e) => {
    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(draft); }
    else if (e.key === 'Backspace' && !draft && tags.length) { remove(tags[tags.length - 1]); }
  };

  const open = suggestions.filter((s) => !tags.some((t) => t.toLowerCase() === s.toLowerCase()));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label && <span style={{ fontSize: 11, letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>{label}</span>}
      <div onClick={() => inputRef.current && inputRef.current.focus()}
        style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 7, minHeight: 42, padding: '8px 10px', cursor: 'text',
          background: 'var(--vee-surface-2)', border: '1px solid var(--vee-line-strong)', borderRadius: 'var(--radius-sm)' }}>
        {tags.map((t) => (
          <span key={t} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 6px 4px 9px', fontFamily: 'var(--font-mono)', fontSize: 12,
            color: accent, background: `color-mix(in srgb, ${accent} 14%, transparent)`, border: `1px solid color-mix(in srgb, ${accent} 40%, transparent)`, borderRadius: 'var(--radius-full)' }}>
            <span style={{ opacity: 0.7 }}>#</span>{t}
            <button type="button" aria-label={`remove ${t}`} onClick={(e) => { e.stopPropagation(); remove(t); }}
              style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 16, height: 16, padding: 0, marginLeft: 1,
                background: 'transparent', border: 'none', color: accent, cursor: 'pointer', opacity: 0.75 }}
              onMouseEnter={(e) => e.currentTarget.style.opacity = 1} onMouseLeave={(e) => e.currentTarget.style.opacity = 0.75}>
              <Icon name="x" size={12} strokeWidth={2.5} />
            </button>
          </span>
        ))}
        <input ref={inputRef} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={onKey} onBlur={() => add(draft)}
          placeholder={tags.length ? '' : placeholder}
          style={{ flex: 1, minWidth: 90, border: 'none', outline: 'none', background: 'transparent', color: 'var(--text-strong)', fontFamily: 'var(--font-mono)', fontSize: 13, padding: '3px 2px' }} />
      </div>
      {open.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
          <span style={{ fontSize: 10, color: 'var(--text-faint)', fontFamily: 'var(--font-mono)' }}>suggested:</span>
          {open.slice(0, 8).map((s) => (
            <button key={s} type="button" onClick={() => add(s)}
              style={{ padding: '3px 9px', fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-dim)', background: 'transparent',
                border: '1px dashed var(--vee-line-strong)', borderRadius: 'var(--radius-full)', cursor: 'pointer' }}
              onMouseEnter={(e) => { e.currentTarget.style.color = accent; e.currentTarget.style.borderColor = accent; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-dim)'; e.currentTarget.style.borderColor = 'var(--vee-line-strong)'; }}>+ {s}</button>
          ))}
        </div>
      )}
    </div>
  );
}

window.TagInput = TagInput;
