/* AI-fill loading shimmer */
(function () {
  if (typeof document === 'undefined' || document.getElementById('vee-ai-css')) return;
  const el = document.createElement('style'); el.id = 'vee-ai-css';
  el.textContent = `@keyframes vee-ai-sweep { 0% { transform:translateX(-110%);} 100% { transform:translateX(110%);} }
@keyframes vee-ai-dot { 0%,80%,100% { opacity:.25; transform:translateY(0);} 40% { opacity:1; transform:translateY(-3px);} }
.vee-ai-bar{ position:relative; overflow:hidden; }
.vee-ai-bar::after{ content:""; position:absolute; inset:0; width:45%; background:linear-gradient(90deg,transparent,var(--accent),transparent); animation:vee-ai-sweep 1.1s var(--ease-in-out) infinite; }
.vee-ai-dot{ width:7px;height:7px;border-radius:50%;background:var(--accent);animation:vee-ai-dot 1.1s var(--ease-in-out) infinite; }
@media (prefers-reduced-motion: reduce){ .vee-ai-bar::after,.vee-ai-dot{ animation:none !important; } }`;
  document.head.appendChild(el);
})();

function ContentModal({ open, item, onSave, onClose, domain }) {
  const DS = window.VeeDesignSystem_330a50;
  const { Dialog, Input, Select, Textarea, Rating, Button } = DS;
  const { Icon, CoverSearch, TagInput } = window;

  // domain of the thing being edited: from the item if editing, else the active domain
  const dom = item ? (item.domain || 'media') : (domain === 'games' ? 'game' : 'media');
  const isGame = dom === 'game';
  const accent = isGame ? 'var(--vee-azure)' : 'var(--vee-green)';

  const mediaBlank = {
    domain: 'media', title: '', type: 'Series', status: 'backlog',
    value: 0, total: 0, epMinute: 0, epDuration: 45,
    rating: 0, year: new Date().getFullYear(), genres: [], synopsis: '', notes: '', cover: '',
  };
  const gameBlank = {
    domain: 'game', title: '', status: 'installed', gameType: 'Native', platform: 'PC',
    developer: '', publisher: '', year: new Date().getFullYear(), genres: [],
    installDir: '', launcher: '', description: '', notes: '',
    rating: 0, cover: '', icon: '',
  };

  const [form, setForm] = React.useState(isGame ? gameBlank : mediaBlank);
  const [coverSearch, setCoverSearch] = React.useState(false);
  const [aiLoading, setAiLoading] = React.useState(false);
  const [aiError, setAiError] = React.useState('');
  const coverRef = React.useRef(null);
  const iconRef = React.useRef(null);

  React.useEffect(() => {
    if (!open) return;
    setCoverSearch(false); setAiError('');
    if (item) {
      if ((item.domain || 'media') === 'game') {
        setForm({
          domain: 'game', title: item.title || '', status: item.status || 'installed', gameType: item.gameType || 'Native', platform: item.platform || 'PC',
          developer: item.developer || '', publisher: item.publisher || '', year: item.year ?? new Date().getFullYear(),
          genres: item.genres || [],
          installDir: item.installDir || '', launcher: item.launcher || '', description: item.description || '', notes: item.notes || '',
          rating: item.rating ?? 0, cover: item.cover || '', icon: item.icon || '',
        });
      } else {
        setForm({
          domain: 'media', title: item.title || '', type: item.type || 'Series', status: item.status || 'backlog',
          value: item.value ?? 0, total: item.total ?? 0, epMinute: item.epMinute ?? 0, epDuration: item.epDuration ?? 45,
          rating: item.rating ?? 0, year: item.year ?? new Date().getFullYear(),
          genres: item.genres || [], synopsis: item.synopsis || '', notes: item.notes || '', cover: item.cover || '',
        });
      }
    } else {
      setForm(isGame ? gameBlank : mediaBlank);
    }
  }, [open, item, domain]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e && e.target ? e.target.value : e }));
  const onImg = (key) => (e) => { const f = e.target.files && e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => setForm((p) => ({ ...p, [key]: r.result })); r.readAsDataURL(f); e.target.value = ''; };
  const isFilm = form.type === 'Film';
  const isVideo = form.type === 'Video series';
  const archived = form.status === 'archived';

  const fillWithAI = async () => {
    if (!form.title.trim() || aiLoading) return;
    setAiError('');
    if (!(window.claude && window.claude.complete)) { setAiError('AI is unavailable in this preview.'); return; }
    setAiLoading(true);
    const prompt = isGame
      ? `You are a video-game metadata service. Return ONLY a minified JSON object (no markdown) for the game "${form.title.trim()}". Keys: gameType (one of "Native","Emulated": "Emulated" only for retro/console titles typically run via an emulator), platform (e.g. "PC", or the original console like "SNES","N64","GBA" for emulated), developer, publisher, year (integer), genresText (comma-separated, max 3), description (one spoiler-free sentence, max 200 chars). Estimate reasonably if unsure. JSON only.`
      : `You are a media metadata service. Return ONLY a minified JSON object (no markdown) describing "${form.title.trim()}"${form.type ? ` which is a ${form.type}` : ''}. Keys: type (one of "Series","Film","Podcast","Video series"), year (integer), total (integer: Film=runtime minutes; else total episodes, 0 if ongoing), epDuration (integer typical episode length min; Film=runtime), genresText (comma-separated, max 3), synopsis (one spoiler-free sentence, max 200 chars). Estimate reasonably if unsure. JSON only.`;
    try {
      const out = await window.claude.complete(prompt);
      let txt = String(out || '').trim();
      const a = txt.indexOf('{'), b = txt.lastIndexOf('}');
      if (a >= 0 && b > a) txt = txt.slice(a, b + 1);
      const data = JSON.parse(txt);
      setForm((f) => isGame ? ({
        ...f, gameType: data.gameType || f.gameType, platform: data.platform || f.platform,
        developer: data.developer || f.developer, publisher: data.publisher || f.publisher,
        year: data.year || f.year,
        genres: data.genresText ? data.genresText.split(',').map((s) => s.trim()).filter(Boolean) : f.genres,
        description: data.description || f.description,
      }) : ({
        ...f, type: data.type || f.type, year: data.year || f.year,
        total: data.total != null ? data.total : f.total,
        epDuration: data.epDuration != null ? data.epDuration : f.epDuration,
        genres: data.genresText ? data.genresText.split(',').map((s) => s.trim()).filter(Boolean) : f.genres,
        synopsis: data.synopsis || f.synopsis,
      }));
    } catch (e) { setAiError('Couldn’t parse AI response: try again.'); }
    setAiLoading(false);
  };

  const save = () => {
    if (!form.title.trim()) return;
    const genres = (form.genres || []).map((s) => s.trim()).filter(Boolean);
    if (isGame) {
      onSave({
        id: item?.id ?? Date.now(), domain: 'game',
        title: form.title.trim(), status: form.status, gameType: form.gameType, platform: form.platform,
        developer: form.developer.trim(), publisher: form.publisher.trim(), year: Number(form.year) || new Date().getFullYear(),
        genres,
        installDir: form.installDir.trim(), launcher: form.status === 'archived' ? '' : form.launcher.trim(),
        description: form.description.trim(), notes: form.notes || '', rating: Number(form.rating) || 0,
        lastPlayed: item?.lastPlayed || 'just now', cover: form.cover || '', icon: form.icon || '',
      });
    } else {
      const unit = isFilm ? 'min' : (isVideo ? 'videos' : 'eps');
      const value = Number(form.value) || 0, total = Number(form.total) || 0;
      let subtitle;
      if (isFilm) { const h = Math.floor(total / 60), m = total % 60; subtitle = total ? `${h ? h + 'h ' : ''}${m}m` : 'Film'; }
      else if (total > 0) subtitle = `Ep ${value} / ${total}`;
      else subtitle = form.status === 'watching' ? 'Ongoing' : 'Queued';
      onSave({
        id: item?.id ?? Date.now(), domain: 'media',
        title: form.title.trim(), type: form.type, status: form.status, value, total, unit,
        epMinute: isFilm ? 0 : Number(form.epMinute) || 0, epDuration: isFilm ? 0 : Number(form.epDuration) || 0,
        rating: Number(form.rating) || 0, year: Number(form.year) || new Date().getFullYear(),
        genres, synopsis: form.synopsis.trim(), notes: form.notes || '', subtitle, cover: form.cover || '',
      });
    }
  };

  const Row = ({ children, cols = '1fr 1fr' }) => (<div style={{ display: 'grid', gridTemplateColumns: cols, gap: 16 }}>{children}</div>);
  const RatingRow = (
    <Row cols="120px 1fr">
      <Input label="Year" type="number" showPrefix={false} value={form.year} onChange={set('year')} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <span style={{ fontSize: 11, letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>Your rating</span>
        <div style={{ paddingTop: 7 }}><Rating value={Number(form.rating) || 0} onChange={(v) => setForm((f) => ({ ...f, rating: v }))} size={22} /></div>
      </div>
    </Row>
  );

  return (
    <>
    <Dialog open={open} onClose={onClose} width={560}
      title={`${item ? 'edit' : 'add'}-${isGame ? 'game' : 'title'}.sh`}
      footer={<>
        <Button variant="secondary" onClick={fillWithAI} disabled={!form.title.trim() || aiLoading}
          icon={<Icon name="zap" size={15} />} style={{ marginRight: 'auto' }}>{aiLoading ? 'Filling…' : 'Fill with AI'}</Button>
        <Button variant="ghost" onClick={onClose} disabled={aiLoading}>Cancel</Button>
        <Button variant="primary" disabled={!form.title.trim() || aiLoading} onClick={save}
          icon={<Icon name={item ? 'check' : 'plus'} size={15} strokeWidth={2.5} />}>{item ? '[ SAVE ]' : '[ ADD ]'}</Button>
      </>}>
      <div style={{ position: 'relative' }}>
        <fieldset disabled={aiLoading} style={{ border: 'none', margin: 0, padding: 0, minInlineSize: 0, display: 'flex', flexDirection: 'column', gap: 16, opacity: aiLoading ? 0.5 : 1, transition: 'opacity var(--dur-med) var(--ease-out)' }}>
          {aiError && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--vee-red)', background: 'rgba(255,107,107,.1)', border: '1px solid #7a3535', borderRadius: 'var(--radius-sm)', padding: '8px 11px' }}>
              <Icon name="alert" size={14} /> {aiError}
            </div>
          )}

          {/* cover (+ icon for games) */}
          <div style={{ display: 'flex', gap: 16, alignItems: 'stretch' }}>
            <div style={{ position: 'relative', width: 96, flex: 'none', aspectRatio: '2/3', borderRadius: 'var(--radius-md)', overflow: 'hidden', border: '1px solid var(--vee-line-strong)', background: 'var(--vee-surface-3)', display: 'grid', placeItems: 'center' }}>
              {form.cover
                ? <img src={form.cover} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                : <span style={{ color: 'var(--text-faint)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, fontSize: 9.5, letterSpacing: 'var(--tracking-caps)' }}><Icon name="image" size={22} />NO COVER</span>}
            </div>
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 10 }}>
              <div>
                <span style={{ fontSize: 11, letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--text-dim)' }}>Cover art</span>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
                  <Button variant="secondary" size="sm" icon={<Icon name="upload" size={14} />} onClick={() => coverRef.current && coverRef.current.click()}>Upload</Button>
                  <Button variant="secondary" size="sm" icon={<Icon name="globe" size={14} />} onClick={() => setCoverSearch(true)}>Search web</Button>
                  {form.cover && <Button variant="ghost" size="sm" icon={<Icon name="x" size={14} />} onClick={() => setForm((f) => ({ ...f, cover: '' }))}>Remove</Button>}
                </div>
              </div>
              {isGame && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, borderTop: '1px solid var(--vee-line)', paddingTop: 10 }}>
                  <span style={{ width: 34, height: 34, flex: 'none', borderRadius: 'var(--radius-sm)', overflow: 'hidden', border: '1px solid var(--vee-line-strong)', background: 'var(--vee-surface-2)', display: 'grid', placeItems: 'center' }}>
                    {form.icon ? <img src={form.icon} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Icon name="gamepad" size={15} style={{ color: accent }} />}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ fontSize: 11, letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--text-dim)' }}>Launcher icon</span>
                    <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                      <button type="button" onClick={() => iconRef.current && iconRef.current.click()} style={{ background: 'transparent', border: 'none', color: accent, fontFamily: 'var(--font-mono)', fontSize: 11, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4, padding: 0 }}><Icon name="upload" size={12} /> Upload</button>
                      {form.icon && <button type="button" onClick={() => setForm((f) => ({ ...f, icon: '' }))} style={{ background: 'transparent', border: 'none', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)', fontSize: 11, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4, padding: 0 }}><Icon name="x" size={12} /> Remove</button>}
                    </div>
                  </div>
                </div>
              )}
              <input ref={coverRef} type="file" accept="image/*" onChange={onImg('cover')} style={{ display: 'none' }} />
              <input ref={iconRef} type="file" accept="image/*" onChange={onImg('icon')} style={{ display: 'none' }} />
            </div>
          </div>

          <Input label="Title" required value={form.title} onChange={set('title')} placeholder={isGame ? 'e.g. Hollow Knight' : 'e.g. The Expanse'} autoFocus />

          {isGame ? (
            <>
              <Row>
                <Select label="Type" value={form.gameType} onChange={set('gameType')} options={['Native', 'Emulated']} />
                <Select label="Status" value={form.status} onChange={set('status')} options={[{ value: 'installed', label: 'Installed' }, { value: 'archived', label: 'Archived' }]} />
              </Row>
              <Row>
                <Input label="Platform" value={form.platform} onChange={set('platform')} placeholder="PC, Switch, PS5…" />
                <Input label="Install dir" value={form.installDir} onChange={set('installDir')} placeholder="C:\\Games\\…" />
              </Row>
              <Row>
                <Input label="Developer" value={form.developer} onChange={set('developer')} placeholder="Studio" />
                <Input label="Publisher" value={form.publisher} onChange={set('publisher')} placeholder="Publisher" />
              </Row>
              {/* launcher: installed only */}
              {!archived ? (
                <Input label="Launcher link" showPrefix prefix={<Icon name="link" size={13} />} value={form.launcher} onChange={set('launcher')} placeholder="steam://rungameid/…  ·  path to .exe" />
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 11.5, color: 'var(--text-dim)', background: 'var(--vee-surface-3)', border: '1px dashed var(--vee-line-strong)', borderRadius: 'var(--radius-sm)', padding: '10px 12px' }}>
                  <Icon name="archive" size={14} /> Archived games don’t keep a launcher link: set status to Installed to add one.
                </div>
              )}
              {RatingRow}
              <TagInput label="Genres" value={form.genres} onChange={(g) => setForm((f) => ({ ...f, genres: g }))} accent={accent}
                placeholder="add a genre: Enter to confirm" suggestions={['Action', 'RPG', 'Metroidvania', 'Roguelike', 'Strategy', 'Shooter', 'Platformer', 'Puzzle', 'Adventure', 'Indie']} />
              <Textarea label="Description" rows={3} maxLength={280} value={form.description} onChange={set('description')} placeholder="What's it about?" />
            </>
          ) : (
            <>
              <Row>
                <Select label="Type" value={form.type} onChange={set('type')} options={['Series', 'Film', 'Podcast', 'Video series']} />
                <Select label="Status" value={form.status} onChange={set('status')} options={[{ value: 'watching', label: 'Watching' }, { value: 'backlog', label: 'Backlog' }, { value: 'completed', label: 'Completed' }, { value: 'dropped', label: 'Dropped' }, { value: 'archived', label: 'Archived' }]} />
              </Row>
              {isFilm ? (
                <Row>
                  <Input label="Minutes watched" type="number" min="0" showPrefix={false} value={form.value} onChange={set('value')} />
                  <Input label="Total runtime (min)" type="number" min="0" showPrefix={false} value={form.total} onChange={set('total')} />
                </Row>
              ) : (
                <>
                  <Row>
                    <Input label="Episodes watched" type="number" min="0" showPrefix={false} value={form.value} onChange={set('value')} />
                    <Input label={isVideo ? 'Total videos (0 = ongoing)' : 'Total episodes (0 = ongoing)'} type="number" min="0" showPrefix={false} value={form.total} onChange={set('total')} />
                  </Row>
                  <Row>
                    <Input label="Episode length (min)" type="number" min="0" showPrefix={false} value={form.epDuration} onChange={set('epDuration')} />
                    <Input label="Minute in current ep" type="number" min="0" showPrefix={false} value={form.epMinute} onChange={set('epMinute')} />
                  </Row>
                </>
              )}
              {RatingRow}
              <TagInput label="Genres" value={form.genres} onChange={(g) => setForm((f) => ({ ...f, genres: g }))} accent={accent}
                placeholder="add a genre: Enter to confirm" suggestions={['Sci-Fi', 'Drama', 'Comedy', 'Thriller', 'Documentary', 'Fantasy', 'Horror', 'Crime', 'Animation']} />
              <Textarea label="Synopsis" rows={3} maxLength={280} value={form.synopsis} onChange={set('synopsis')} placeholder="What's it about?" />
            </>
          )}

          {/* notes: both domains, also inline-editable on the detail screen */}
          <Textarea label="Notes (your observations)" rows={2} maxLength={400} value={form.notes} onChange={set('notes')} placeholder="Private notes: editable inline later too." />
        </fieldset>

        {aiLoading && (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 15, zIndex: 5 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ color: accent, display: 'flex' }}><Icon name="zap" size={20} /></span>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 23, color: 'var(--text-strong)' }}>Filling with AI…</span>
            </div>
            <div className="vee-ai-bar" style={{ width: 210, height: 3, background: 'var(--vee-surface-3)', borderRadius: 'var(--radius-full)' }} />
            <div style={{ display: 'flex', gap: 6 }}>{[0, 1, 2].map((i) => <span key={i} className="vee-ai-dot" style={{ animationDelay: `${i * 0.15}s` }} />)}</div>
            <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>fetching {isGame ? 'game' : 'metadata'} for “{form.title.trim()}”</div>
          </div>
        )}
      </div>
    </Dialog>
    {CoverSearch && <CoverSearch open={coverSearch} title={form.title} onClose={() => setCoverSearch(false)}
      onPick={(src) => { setForm((f) => ({ ...f, cover: src })); setCoverSearch(false); }} />}
    </>
  );
}

window.ContentModal = ContentModal;
