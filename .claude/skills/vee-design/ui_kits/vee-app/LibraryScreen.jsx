function LibraryScreen({ items, active, onOpen, onAdd, query, setQuery, domain }) {
  const DS = window.VeeDesignSystem_330a50;
  const { MediaCard, GameCard, Badge, ProgressBar, Rating, Input, Button, IconButton } = DS;
  const { Icon } = window;
  const [sort, setSort] = React.useState('recent');
  const [view, setView] = React.useState('grid');
  const [perPage, setPerPage] = React.useState(12);
  const [page, setPage] = React.useState(1);
  const [showFilters, setShowFilters] = React.useState(false);
  const [filters, setFilters] = React.useState({ genres: [], minRating: 0, yearFrom: '', yearTo: '', group: 'all' });

  const isGames = domain === 'games';
  const accent = isGames ? 'var(--vee-azure)' : 'var(--vee-green)';
  const accentGlow = isGames ? 'var(--vee-azure-glow)' : 'var(--vee-green-glow)';

  // reset filters/sort when the domain changes
  React.useEffect(() => { setFilters({ genres: [], minRating: 0, yearFrom: '', yearTo: '', group: 'all' }); setShowFilters(false); }, [domain]);
  // back to page 1 whenever the result set or page size changes
  React.useEffect(() => { setPage(1); }, [active, query, domain, sort, perPage]);
  React.useEffect(() => { setPage(1); }, [filters.genres.length, filters.minRating, filters.yearFrom, filters.yearTo, filters.group]);

  const STATUSES = isGames ? ['installed', 'archived'] : ['watching', 'backlog', 'completed', 'archived'];
  const GROUPS = isGames ? ['Native', 'Emulated'] : ['Series', 'Film', 'Podcast', 'Video series'];
  const groupKey = isGames ? 'gameType' : 'type';
  const groupLabel = isGames ? 'Type' : 'Type';
  const TYPE = {
    Series: { c: 'var(--vee-green)', icon: 'tv' }, Film: { c: 'var(--vee-cyan)', icon: 'film' },
    Podcast: { c: 'var(--vee-magenta)', icon: 'mic' }, 'Video series': { c: 'var(--vee-amber)', icon: 'layers' },
    Native: { c: 'var(--vee-azure)', icon: 'monitor' }, Emulated: { c: 'var(--vee-amber)', icon: 'cpu' },
  };

  const pool = items.filter((i) => (i.domain || 'media') === (isGames ? 'game' : 'media'));
  const allGenres = React.useMemo(() => Array.from(new Set(pool.flatMap((i) => i.genres || []))).sort(), [pool]);
  const toggleGenre = (g) => setFilters((f) => ({ ...f, genres: f.genres.includes(g) ? f.genres.filter((x) => x !== g) : [...f.genres, g] }));
  const resetFilters = () => setFilters({ genres: [], minRating: 0, yearFrom: '', yearTo: '', group: 'all' });
  const activeFilterCount = filters.genres.length + (filters.minRating > 0 ? 1 : 0) + (filters.yearFrom ? 1 : 0) + (filters.yearTo ? 1 : 0) + (filters.group !== 'all' ? 1 : 0);

  const headings = isGames
    ? { library: 'Game Library', installed: 'Installed', archived: 'Archived' }
    : { library: 'The Library', watching: 'Watching', backlog: 'Backlog', completed: 'Completed', archived: 'Archived' };
  const subs = isGames
    ? { library: 'Everything in your collection', installed: 'On disk and ready to launch', archived: 'Uninstalled, kept on record' }
    : { library: 'Everything you’re tracking', watching: 'Pick up where you left off', backlog: 'Queued up for later', completed: 'Done and rated', archived: 'Out of sight, kept on record' };
  const heading = headings[active] || active;

  let list = pool.filter((it) => {
    if (STATUSES.includes(active)) return it.status === active;
    if (GROUPS.includes(active)) return it[groupKey] === active;
    return active === 'library' ? it.status !== 'archived' : true;
  });
  if (query) list = list.filter((it) => (it.title + (it.genres || []).join(' ')).toLowerCase().includes(query.toLowerCase()));
  if (filters.genres.length) list = list.filter((it) => filters.genres.every((g) => (it.genres || []).includes(g)));
  if (filters.minRating > 0) list = list.filter((it) => (it.rating || 0) >= filters.minRating);
  if (filters.yearFrom) list = list.filter((it) => it.year >= Number(filters.yearFrom));
  if (filters.yearTo) list = list.filter((it) => it.year <= Number(filters.yearTo));
  if (filters.group !== 'all') list = list.filter((it) => it[groupKey] === filters.group);
  if (sort === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);
  if (sort === 'az') list = [...list].sort((a, b) => a.title.localeCompare(b.title));
  if (sort === 'year') list = [...list].sort((a, b) => b.year - a.year);

  const rated = pool.filter((i) => i.rating);
  const avg = rated.length ? (rated.reduce((s, i) => s + i.rating, 0) / rated.length).toFixed(1) : '0.0';

  // domain-specific dashboard data
  const watching = pool.filter((i) => i.status === 'watching');
  const completed = pool.filter((i) => i.status === 'completed');
  const installed = pool.filter((i) => i.status === 'installed');
  const archived = pool.filter((i) => i.status === 'archived');
  const totalHours = 148;

  const isMain = active === 'library' && !query && activeFilterCount === 0;

  // pagination over the resolved list
  const totalPages = Math.max(1, Math.ceil(list.length / perPage));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * perPage;
  const paged = list.slice(startIdx, startIdx + perPage);
  const firstShown = list.length === 0 ? 0 : startIdx + 1;
  const lastShown = Math.min(list.length, startIdx + perPage);

  return (
    <div style={{ flex: 1, minWidth: 0, height: '100%', overflowY: 'auto', fontFamily: 'var(--font-mono)' }}>
      {/* top bar */}
      <div style={{ position: 'sticky', top: 0, zIndex: 5, background: 'color-mix(in srgb, var(--vee-bg) 86%, transparent)', backdropFilter: 'blur(10px)', borderBottom: '1px solid var(--vee-line)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '13px 32px' }}>
          <div style={{ flex: 1, maxWidth: 400 }}>
            <Input showPrefix prefix={<Icon name="search" size={15} />} placeholder={isGames ? 'Search your games…' : 'Search your library…'} value={query} onChange={(e) => setQuery(e.target.value)} size="sm" />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 'auto' }}>
            <Button variant={showFilters || activeFilterCount ? 'primary' : 'secondary'} size="sm" icon={<Icon name="sliders" size={15} />} onClick={() => setShowFilters((s) => !s)}>
              Filters{activeFilterCount > 0 ? ` · ${activeFilterCount}` : ''}
            </Button>
            <div style={{ display: 'flex', border: '1px solid var(--vee-line-strong)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
              <IconButton size="sm" active={view === 'grid'} aria-label="Grid" onClick={() => setView('grid')}><Icon name="grid" size={15} /></IconButton>
              <IconButton size="sm" active={view === 'list'} aria-label="List" onClick={() => setView('list')}><Icon name="list" size={15} /></IconButton>
            </div>
            <select value={sort} onChange={(e) => setSort(e.target.value)} style={{ appearance: 'none', background: 'var(--vee-surface-3)', border: '1px solid var(--vee-line-strong)', color: 'var(--text-body)', fontFamily: 'var(--font-mono)', fontSize: 12, padding: '7px 12px', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}>
              <option value="recent">↓ Recent</option>
              <option value="rating">↓ Rating</option>
              <option value="year">↓ Year</option>
              <option value="az">↓ A-Z</option>
            </select>
            <Button variant="primary" size="sm" icon={<Icon name="plus" size={15} strokeWidth={2.5} />} onClick={onAdd}>{isGames ? 'Add game' : 'Add title'}</Button>
          </div>
        </div>
        {showFilters && (
          <FilterPanel filters={filters} setFilters={setFilters} allGenres={allGenres} toggleGenre={toggleGenre}
            reset={resetFilters} activeCount={activeFilterCount} GROUPS={GROUPS} TYPE={TYPE} groupLabel={groupLabel} Icon={Icon} accent={accent} />
        )}
      </div>

      <div style={{ padding: '28px 32px 48px', maxWidth: 1280, margin: '0 auto' }}>
        {/* heading */}
        <div style={{ marginBottom: 26 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 11, letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: accent, marginBottom: 8 }}>
            <span style={{ width: 6, height: 6, background: accent, boxShadow: `0 0 8px ${accentGlow}` }} />
            {isGames ? 'Games' : 'Media'} · {isMain ? 'Dashboard' : 'Filtered'}
          </div>
          <h1 style={{ margin: 0, fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 52, color: 'var(--text-strong)', letterSpacing: 'var(--tracking-tight)', lineHeight: 1.0 }}>{query ? `“${query}”` : heading}</h1>
          <div style={{ marginTop: 10, fontSize: 12.5, color: 'var(--text-dim)' }}>{query ? `${list.length} ${list.length === 1 ? 'match' : 'matches'}` : subs[active]}</div>
        </div>

        {/* dashboard */}
        {isMain && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 30 }}>
              {isGames ? (
                <>
                  <FancyStat icon="hardDrive" label="Installed" value={installed.length} accent="var(--vee-azure)" bars={[3,5,4,6,4,7,5]} />
                  <FancyStat icon="layers" label="Genres" value={allGenres.length} accent="var(--vee-cyan)" bars={[2,4,3,5,6,4,8]} />
                  <FancyStat icon="archive" label="Archived" value={archived.length} accent="var(--vee-magenta)" bars={[4,3,5,4,6,5,7]} />
                  <FancyStat icon="star" label="Avg rating" value={avg} unit="/5" accent="var(--vee-amber)" bars={[5,6,5,7,6,7,6]} />
                </>
              ) : (
                <>
                  <FancyStat icon="play" label="Now watching" value={watching.length} accent="var(--vee-green)" bars={[3,5,4,6,4,7,5]} />
                  <FancyStat icon="clock" label="Hours this month" value={totalHours} unit="h" accent="var(--vee-cyan)" bars={[2,4,3,5,6,4,8]} />
                  <FancyStat icon="check" label="Completed" value={completed.length} accent="var(--vee-magenta)" bars={[4,3,5,4,6,5,7]} />
                  <FancyStat icon="star" label="Avg rating" value={avg} unit="/5" accent="var(--vee-amber)" bars={[5,6,5,7,6,7,6]} />
                </>
              )}
            </div>

            {isGames ? (
              installed.length > 0 && (
                <section style={{ marginBottom: 34 }}>
                  <SectionHead icon="zap" title="Recently played" count={installed.length} accent={accent} />
                  <div style={{ display: 'grid', gridAutoFlow: 'column', gridAutoColumns: 'minmax(320px, 1fr)', gap: 16, overflowX: 'auto', overflowY: 'visible', padding: '6px 2px 14px', scrollbarWidth: 'thin' }}>
                    {installed.map((it) => <GameFeaturedCard key={it.id} item={it} onOpen={onOpen} Icon={Icon} Button={Button} />)}
                  </div>
                </section>
              )
            ) : (
              watching.length > 0 && (
                <section style={{ marginBottom: 34 }}>
                  <SectionHead icon="zap" title="Continue watching" count={watching.length} accent={accent} />
                  <div style={{ display: 'grid', gridAutoFlow: 'column', gridAutoColumns: 'minmax(320px, 1fr)', gap: 16, overflowX: 'auto', overflowY: 'visible', padding: '6px 2px 14px', scrollbarWidth: 'thin' }}>
                    {watching.map((it) => <FeaturedCard key={it.id} item={it} type={TYPE[it.type]} onOpen={onOpen} Icon={Icon} ProgressBar={ProgressBar} Button={Button} />)}
                  </div>
                </section>
              )
            )}

            <SectionHead icon="grid" title={isGames ? 'All games' : 'All titles'} count={list.length} accent={accent} />
          </>
        )}

        {/* grid / list */}
        {list.length === 0 ? (
          <div style={{ padding: '60px 0', textAlign: 'center', color: 'var(--text-dim)', border: '1px dashed var(--vee-line-strong)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ fontFamily: 'var(--font-pixel)', fontSize: 13, letterSpacing: 'var(--tracking-caps)', marginBottom: 8 }}>{isGames ? 'NO GAMES' : 'NO TITLES'}</div>
            <div style={{ fontSize: 12 }}>Nothing here yet. Add your first {isGames ? 'game' : 'title'} to start tracking.</div>
          </div>
        ) : view === 'grid' ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(178px, 1fr))', gap: 18 }}>
            {paged.map((it) => isGames ? (
              <GameCard key={it.id} title={it.title} cover={it.cover} icon={it.icon} status={it.status}
                platform={it.platform} gameType={it.gameType} year={it.year} genres={it.genres}
                rating={it.rating || undefined} hasLauncher={!!it.launcher} onClick={() => onOpen(it)} />
            ) : (
              <MediaCard key={it.id} title={it.title} type={it.type} status={it.status} cover={it.cover}
                value={it.value} total={it.total} unit={it.unit} rating={it.rating || undefined}
                subtitle={it.subtitle} showProgress={it.total > 0} onClick={() => onOpen(it)} />
            ))}
          </div>
        ) : (
          <ListView items={paged} onOpen={onOpen} isGames={isGames} TYPE={TYPE} groupKey={groupKey} />
        )}

        {list.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, marginTop: 26, flexWrap: 'wrap', fontFamily: 'var(--font-mono)' }}>
            <span style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>Showing <span style={{ color: 'var(--text-strong)' }}>{firstShown}-{lastShown}</span> of {list.length}</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <span style={{ fontSize: 10, letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--text-faint)' }}>Per page</span>
                <div style={{ display: 'flex', border: '1px solid var(--vee-line-strong)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
                  {[6, 12, 18].map((n, i) => {
                    const on = perPage === n;
                    return (
                      <button key={n} onClick={() => setPerPage(n)} style={{ padding: '6px 12px', fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: on ? 700 : 400, cursor: 'pointer', border: 'none', borderLeft: i ? '1px solid var(--vee-line-strong)' : 'none', background: on ? accent : 'var(--vee-surface-3)', color: on ? 'var(--accent-on)' : 'var(--text-body)', transition: 'background var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out)' }}>{n}</button>
                    );
                  })}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <IconButton size="sm" bordered aria-label="Previous page" disabled={safePage <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}><Icon name="chevL" size={15} /></IconButton>
                <span style={{ fontSize: 12, color: 'var(--text-body)', whiteSpace: 'nowrap' }}>Page <span style={{ color: 'var(--text-strong)' }}>{safePage}</span> <span style={{ color: 'var(--text-faint)' }}>/ {totalPages}</span></span>
                <IconButton size="sm" bordered aria-label="Next page" disabled={safePage >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}><Icon name="chevR" size={15} /></IconButton>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Filter panel ── */
function FilterPanel({ filters, setFilters, allGenres, toggleGenre, reset, activeCount, GROUPS, TYPE, groupLabel, Icon, accent }) {
  const Label = ({ children }) => (
    <span style={{ fontSize: 10, letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--text-dim)', display: 'block', marginBottom: 8 }}>{children}</span>
  );
  const chip = (on, c) => ({
    display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 11px', cursor: 'pointer',
    fontFamily: 'var(--font-mono)', fontSize: 12, borderRadius: 'var(--radius-full)',
    border: `1px solid ${on ? (c || accent) : 'var(--vee-line-strong)'}`,
    background: on ? `color-mix(in srgb, ${c || accent} 18%, transparent)` : 'var(--vee-surface-2)',
    color: on ? 'var(--text-strong)' : 'var(--text-body)',
    transition: 'border-color var(--dur-fast), background var(--dur-fast)',
  });
  const yearInput = {
    width: 76, background: 'var(--vee-surface-3)', border: '1px solid var(--vee-line-strong)', color: 'var(--text-strong)',
    fontFamily: 'var(--font-mono)', fontSize: 12, padding: '6px 9px', borderRadius: 'var(--radius-sm)', outline: 'none',
  };

  return (
    <div style={{ padding: '16px 32px 18px', borderTop: '1px solid var(--vee-line)', background: 'color-mix(in srgb, var(--vee-surface-1) 60%, transparent)', display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 22, alignItems: 'start' }}>
      <div>
        <Label>Genre</Label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
          {allGenres.map((g) => {
            const on = filters.genres.includes(g);
            return <span key={g} style={chip(on)} onClick={() => toggleGenre(g)}>{on && <Icon name="check" size={12} strokeWidth={3} />}{g}</span>;
          })}
          {allGenres.length === 0 && <span style={{ fontSize: 11, color: 'var(--text-faint)' }}>No genres tagged yet.</span>}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div>
          <Label>{groupLabel}</Label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
            <span style={chip(filters.group === 'all')} onClick={() => setFilters((f) => ({ ...f, group: 'all' }))}>All</span>
            {GROUPS.map((t) => (
              <span key={t} style={chip(filters.group === t, TYPE[t] && TYPE[t].c)} onClick={() => setFilters((f) => ({ ...f, group: t }))}>
                <Icon name={(TYPE[t] && TYPE[t].icon) || 'tv'} size={12} />{t}
              </span>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 26, flexWrap: 'wrap', alignItems: 'flex-start' }}>
          <div>
            <Label>Min rating</Label>
            <div style={{ display: 'flex', gap: 4 }}>
              {[1, 2, 3, 4, 5].map((n) => {
                const on = filters.minRating >= n;
                return (
                  <span key={n} onClick={() => setFilters((f) => ({ ...f, minRating: f.minRating === n ? 0 : n }))}
                    style={{ cursor: 'pointer', color: on ? 'var(--vee-amber)' : 'var(--text-faint)', display: 'flex' }} title={`${n}+ stars`}>
                    <Icon name="star" size={18} fill={on ? 'var(--vee-amber)' : 'none'} strokeWidth={1.5} />
                  </span>
                );
              })}
              {filters.minRating > 0 && <span style={{ fontSize: 11, color: 'var(--text-dim)', alignSelf: 'center', marginLeft: 4 }}>{filters.minRating}+</span>}
            </div>
          </div>
          <div>
            <Label>Year</Label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <Icon name="calendar" size={14} style={{ color: 'var(--text-dim)' }} />
              <input type="number" placeholder="from" value={filters.yearFrom} onChange={(e) => setFilters((f) => ({ ...f, yearFrom: e.target.value }))} style={yearInput} />
              <span style={{ color: 'var(--text-faint)' }}>-</span>
              <input type="number" placeholder="to" value={filters.yearTo} onChange={(e) => setFilters((f) => ({ ...f, yearTo: e.target.value }))} style={yearInput} />
            </div>
          </div>
        </div>
      </div>

      {activeCount > 0 && (
        <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--vee-line)', paddingTop: 12 }}>
          <span onClick={reset} style={{ cursor: 'pointer', fontSize: 11.5, color: 'var(--link)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Icon name="x" size={13} /> Clear {activeCount} filter{activeCount > 1 ? 's' : ''}
          </span>
        </div>
      )}
    </div>
  );
}

function SectionHead({ icon, title, count, accent }) {
  const { Icon } = window;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
      <span style={{ color: accent || 'var(--vee-green)', display: 'flex', flexShrink: 0 }}><Icon name={icon} size={16} /></span>
      <h2 style={{ margin: 0, flexShrink: 0, fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 26, color: 'var(--text-strong)', letterSpacing: 'var(--tracking-tight)', lineHeight: 1, whiteSpace: 'nowrap' }}>{title}</h2>
      <span style={{ flex: 1, height: 1, background: 'var(--vee-line)' }} />
      <span style={{ flexShrink: 0, fontSize: 11, color: 'var(--text-dim)', background: 'var(--vee-surface-2)', border: '1px solid var(--vee-line)', borderRadius: 'var(--radius-full)', padding: '2px 9px' }}>{count}</span>
    </div>
  );
}

function FancyStat({ icon, label, value, unit, accent, bars }) {
  const { Icon } = window;
  const max = Math.max(...bars);
  return (
    <div style={{ position: 'relative', overflow: 'hidden', background: 'var(--vee-surface-1)', border: '1px solid var(--vee-line)', borderRadius: 'var(--radius-md)', padding: '15px 16px 14px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 10, letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--text-dim)', marginBottom: 12 }}>
        <span style={{ color: accent, display: 'flex' }}><Icon name={icon} size={13} /></span>{label}
      </div>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 10 }}>
        <div style={{ flexShrink: 0, whiteSpace: 'nowrap', fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 40, lineHeight: 0.8, color: 'var(--text-strong)' }}>
          {value}{unit && <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--text-dim)', marginLeft: 3 }}>{unit}</span>}
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 26, flexShrink: 0 }}>
          {bars.map((b, i) => <span key={i} style={{ width: 5, height: `${(b / max) * 100}%`, background: i === bars.length - 1 ? accent : 'var(--vee-surface-3)', borderRadius: 1 }} />)}
        </div>
      </div>
    </div>
  );
}

/* ── Wide featured "continue watching" card (media) ── */
function FeaturedCard({ item, type, onOpen, Icon, ProgressBar, Button }) {
  const [hover, setHover] = React.useState(false);
  const initials = item.title.replace(/[^A-Za-z0-9 ]/g, '').split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  const pct = item.total > 0 ? Math.round((item.value / item.total) * 100) : 0;
  return (
    <article onClick={() => onOpen(item)} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{ position: 'relative', height: 184, borderRadius: 'var(--radius-md)', overflow: 'hidden', cursor: 'pointer', border: '1px solid var(--vee-line)', borderColor: hover ? type.c : 'var(--vee-line)', background: `radial-gradient(120% 130% at 78% 12%, color-mix(in srgb, ${type.c} 30%, var(--vee-surface-2)), var(--vee-surface-1))`, transition: 'border-color var(--dur-med) var(--ease-out), transform var(--dur-med) var(--ease-out)', transform: hover ? 'translateY(-3px)' : 'none' }}>
      {item.cover && <img src={item.cover} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top', opacity: 0.55 }} />}
      {!item.cover && <span style={{ position: 'absolute', right: -6, top: -18, fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 150, lineHeight: 1, color: 'rgba(255,255,255,.07)', pointerEvents: 'none' }}>{initials}</span>}
      <span style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(7,8,10,.86) 30%, transparent)' }} />
      <div style={{ position: 'relative', height: '100%', padding: 18, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ color: type.c, display: 'flex' }}><Icon name={type.icon} size={15} /></span>
          <span style={{ fontFamily: 'var(--font-pixel)', fontSize: 9, letterSpacing: 'var(--tracking-caps)', color: type.c }}>{item.type}</span>
          <span style={{ fontSize: 11, color: 'var(--text-faint)' }}>· {item.subtitle}</span>
        </div>
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 30, color: 'var(--text-strong)', lineHeight: 1, marginBottom: 12, letterSpacing: 'var(--tracking-tight)' }}>{item.title}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ flex: 1, maxWidth: 200 }}><ProgressBar value={item.value} total={item.total} showCount={false} /></div>
            <span style={{ fontSize: 11, color: 'var(--text-body)' }}>{item.value}/{item.total} {item.unit} · {pct}%</span>
          </div>
        </div>
      </div>
      <div style={{ position: 'absolute', top: 14, right: 14, opacity: hover ? 1 : 0, transform: hover ? 'none' : 'translateY(-4px)', transition: 'opacity var(--dur-med) var(--ease-out), transform var(--dur-med) var(--ease-out)' }}>
        <Button variant="primary" size="sm" icon={<Icon name="play" size={13} fill="var(--accent-on)" strokeWidth={0} />}>Resume</Button>
      </div>
    </article>
  );
}

/* ── Wide featured "recently played" card (games) ── */
function GameFeaturedCard({ item, onOpen, Icon, Button }) {
  const [hover, setHover] = React.useState(false);
  const initials = item.title.replace(/[^A-Za-z0-9 ]/g, '').split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  const c = 'var(--vee-azure)';
  return (
    <article onClick={() => onOpen(item)} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{ position: 'relative', height: 184, borderRadius: 'var(--radius-md)', overflow: 'hidden', cursor: 'pointer', border: '1px solid var(--vee-line)', borderColor: hover ? c : 'var(--vee-line)', background: `radial-gradient(120% 130% at 78% 12%, color-mix(in srgb, ${c} 30%, var(--vee-surface-2)), var(--vee-surface-1))`, transition: 'border-color var(--dur-med) var(--ease-out), transform var(--dur-med) var(--ease-out)', transform: hover ? 'translateY(-3px)' : 'none' }}>
      {item.cover && <img src={item.cover} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top', opacity: 0.55 }} />}
      {!item.cover && <span style={{ position: 'absolute', right: -6, top: -18, fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 150, lineHeight: 1, color: 'rgba(255,255,255,.07)', pointerEvents: 'none' }}>{initials}</span>}
      <span style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(7,8,10,.88) 32%, transparent)' }} />
      <div style={{ position: 'relative', height: '100%', padding: 18, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          {/* icon chip */}
          <span style={{ width: 28, height: 28, flex: 'none', borderRadius: 'var(--radius-sm)', overflow: 'hidden', border: '1px solid var(--vee-line-strong)', background: 'var(--vee-surface-2)', display: 'grid', placeItems: 'center' }}>
            {item.icon ? <img src={item.icon} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Icon name="gamepad" size={15} style={{ color: c }} />}
          </span>
          <span style={{ fontFamily: 'var(--font-pixel)', fontSize: 9, letterSpacing: 'var(--tracking-caps)', color: c }}>{item.gameType}</span>
          <span style={{ fontSize: 11, color: 'var(--text-faint)' }}>· {item.platform}</span>
        </div>
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 30, color: 'var(--text-strong)', lineHeight: 1, marginBottom: 10, letterSpacing: 'var(--tracking-tight)' }}>{item.title}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 11, color: 'var(--text-body)' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><Icon name="layers" size={12} style={{ color: 'var(--text-dim)' }} />{(item.genres && item.genres.length) ? item.genres.slice(0, 2).join(' · ') : item.platform}</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--text-dim)' }}><Icon name="refresh" size={11} />{item.lastPlayed}</span>
          </div>
        </div>
      </div>
      <div style={{ position: 'absolute', top: 14, right: 14, opacity: hover ? 1 : 0, transform: hover ? 'none' : 'translateY(-4px)', transition: 'opacity var(--dur-med) var(--ease-out), transform var(--dur-med) var(--ease-out)' }}>
        <Button variant="primary" size="sm" icon={<Icon name="play" size={13} fill="var(--accent-on)" strokeWidth={0} />}>Launch</Button>
      </div>
    </article>
  );
}

function ListView({ items, onOpen, isGames, TYPE, groupKey }) {
  const DS = window.VeeDesignSystem_330a50;
  const { Badge, ProgressBar, Rating } = DS;
  const { Icon } = window;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', border: '1px solid var(--vee-line)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
      {items.map((it, i) => (
        <div key={it.id} onClick={() => onOpen(it)} style={{ display: 'grid', gridTemplateColumns: '1fr 130px 150px 90px 24px', alignItems: 'center', gap: 16, padding: '13px 18px', cursor: 'pointer', borderTop: i ? '1px solid var(--vee-line)' : 'none', background: 'var(--vee-surface-1)' }}
          onMouseEnter={(e) => e.currentTarget.style.background = 'var(--vee-surface-2)'}
          onMouseLeave={(e) => e.currentTarget.style.background = 'var(--vee-surface-1)'}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <span style={{ color: (TYPE[it[groupKey]] && TYPE[it[groupKey]].c) || 'var(--vee-azure)', display: 'flex' }}><Icon name={isGames ? 'gamepad' : (TYPE[it.type] && TYPE[it.type].icon) || 'tv'} size={16} /></span>
            <span style={{ fontSize: 14, color: 'var(--text-strong)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{it.title}</span>
            <span style={{ fontSize: 11, color: 'var(--text-faint)' }}>{it.year}</span>
          </div>
          <Badge status={it.status} />
          {isGames
            ? <span style={{ fontSize: 11, color: 'var(--text-dim)' }}>{(it.genres && it.genres.length) ? it.genres.slice(0, 2).join(' · ') : it.gameType}</span>
            : (it.total > 0 ? <ProgressBar value={it.value} total={it.total} showCount={false} /> : <span style={{ fontSize: 11, color: 'var(--text-dim)' }}>{it.subtitle}</span>)}
          {it.rating ? <Rating value={it.rating} size={13} showValue={false} /> : <span />}
          <span style={{ color: 'var(--text-dim)', display: 'flex', justifyContent: 'flex-end' }}><Icon name="chevR" size={16} /></span>
        </div>
      ))}
    </div>
  );
}

window.LibraryScreen = LibraryScreen;
