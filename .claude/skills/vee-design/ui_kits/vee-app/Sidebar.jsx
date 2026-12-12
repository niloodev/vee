const { useState } = React;

function Sidebar({ active, onNav, counts, onOpenSettings, account, domain, onDomain }) {
  const { Icon } = window;
  const { PlayMark } = window.VeeDesignSystem_330a50;
  const [menuOpen, setMenuOpen] = useState(false);

  const isGames = domain === 'games';
  const accent = isGames ? 'var(--vee-azure)' : 'var(--vee-green)';
  const accentOn = isGames ? '#08152e' : 'var(--accent-on)';
  const glow = isGames ? 'var(--vee-azure-glow)' : 'var(--vee-green-glow)';

  const mediaNav = [
    { id: 'library', label: 'Library', icon: 'grid' },
    { id: 'watching', label: 'Watching', icon: 'play' },
    { id: 'backlog', label: 'Backlog', icon: 'bookmark' },
    { id: 'completed', label: 'Completed', icon: 'check' },
    { id: 'archived', label: 'Archived', icon: 'archive' },
  ];
  const gamesNav = [
    { id: 'library', label: 'Library', icon: 'grid' },
    { id: 'installed', label: 'Installed', icon: 'hardDrive' },
    { id: 'archived', label: 'Archived', icon: 'archive' },
  ];
  const nav = isGames ? gamesNav : mediaNav;

  const name = (account && (account.displayName || account.username)) || 'operator';
  const handle = (account && account.username) || 'operator';
  const initials = name.replace(/[^A-Za-z0-9 ]/g, '').split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase() || 'OP';

  const mediaTypes = [
    { id: 'Series', icon: 'tv', c: 'var(--vee-green)' },
    { id: 'Film', icon: 'film', c: 'var(--vee-cyan)' },
    { id: 'Podcast', icon: 'mic', c: 'var(--vee-magenta)' },
    { id: 'Video series', icon: 'layers', c: 'var(--vee-amber)' },
  ];
  const gameTypes = [
    { id: 'Native', icon: 'monitor', c: 'var(--vee-azure)' },
    { id: 'Emulated', icon: 'cpu', c: 'var(--vee-amber)' },
  ];
  const groups = isGames ? gameTypes : mediaTypes;
  const groupLabel = isGames ? 'Type' : 'Types';

  const itemStyle = (on) => ({
    display: 'flex', alignItems: 'center', gap: 11, padding: '9px 12px',
    borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: 13,
    color: on ? accentOn : 'var(--text-body)',
    background: on ? accent : 'transparent',
    fontWeight: on ? 700 : 400,
    transition: 'background var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out)',
  });

  const DomainTab = ({ id, label, icon, c }) => {
    const on = domain === id;
    return (
      <button onClick={() => onDomain(id)} style={{
        flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
        padding: '8px 6px', cursor: 'pointer', fontFamily: 'var(--font-pixel)', fontSize: 10,
        letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase',
        border: '1px solid', borderColor: on ? c : 'transparent', borderRadius: 'var(--radius-sm)',
        background: on ? `color-mix(in srgb, ${c} 18%, transparent)` : 'transparent',
        color: on ? c : 'var(--text-dim)',
        transition: 'all var(--dur-fast) var(--ease-out)',
      }}>
        <Icon name={icon} size={14} />{label}
      </button>
    );
  };

  return (
    <aside style={{
      width: 'var(--app-sidebar-w)', flex: 'none', height: '100%',
      background: 'var(--vee-surface-1)', borderRight: '1px solid var(--vee-line)',
      display: 'flex', flexDirection: 'column', fontFamily: 'var(--font-mono)',
    }}>
      {/* Logo lockup */}
      <div style={{ padding: '18px 18px 14px', display: 'flex', alignItems: 'center', gap: 11, borderBottom: '1px solid var(--vee-line)' }}>
        <span style={{ width: 34, height: 34, display: 'grid', placeItems: 'center', background: 'var(--vee-surface-3)', border: '1px solid var(--vee-line-strong)', borderRadius: 'var(--radius-sm)' }}>
          <PlayMark size={22} animated />
        </span>
        <span style={{ fontFamily: 'var(--font-pixel)', fontSize: 18, letterSpacing: 'var(--tracking-caps)', color: 'var(--text-strong)' }}>VEE<span style={{ color: accent }}>_</span></span>
      </div>

      {/* Domain switcher */}
      <div style={{ padding: '12px 12px 4px' }}>
        <div style={{ display: 'flex', gap: 6, padding: 4, background: 'var(--vee-surface-3)', borderRadius: 'var(--radius-md)', border: '1px solid var(--vee-line)' }}>
          <DomainTab id="media" label="Media" icon="play" c="var(--vee-green)" />
          <DomainTab id="games" label="Games" icon="gamepad" c="var(--vee-azure)" />
        </div>
      </div>

      <nav style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 2, overflowY: 'auto' }}>
        {nav.map((n) => (
          <div key={n.id} style={itemStyle(active === n.id)} onClick={() => onNav(n.id)}
            onMouseEnter={(e) => { if (active !== n.id) e.currentTarget.style.background = 'var(--vee-surface-2)'; }}
            onMouseLeave={(e) => { if (active !== n.id) e.currentTarget.style.background = 'transparent'; }}>
            <Icon name={n.icon} size={16} />
            <span style={{ flex: 1 }}>{n.label}</span>
            {counts[n.id] != null && <span style={{ fontSize: 11, color: active === n.id ? accentOn : 'var(--text-dim)' }}>{counts[n.id]}</span>}
          </div>
        ))}

        <div style={{ fontSize: 10, letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--text-faint)', padding: '16px 12px 8px' }}>{groupLabel}</div>
        {groups.map((t) => (
          <div key={t.id} style={itemStyle(active === t.id)} onClick={() => onNav(t.id)}
            onMouseEnter={(e) => { if (active !== t.id) e.currentTarget.style.background = 'var(--vee-surface-2)'; }}
            onMouseLeave={(e) => { if (active !== t.id) e.currentTarget.style.background = 'transparent'; }}>
            <span style={{ color: active === t.id ? accentOn : t.c, display: 'flex' }}><Icon name={t.icon} size={16} /></span>
            <span>{t.id}</span>
          </div>
        ))}
      </nav>

      <div style={{ marginTop: 'auto', padding: 12, borderTop: '1px solid var(--vee-line)', position: 'relative' }}>
        {menuOpen && (
          <>
            <div onClick={() => setMenuOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 30 }} />
            <div style={{ position: 'absolute', left: 12, right: 12, bottom: 'calc(100% - 4px)', zIndex: 31, background: 'var(--vee-surface-2)', border: '1px solid var(--vee-line-strong)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-lg)', overflow: 'hidden', animation: 'vee-fade-in .14s var(--ease-out) both' }}>
              <div style={{ padding: '11px 13px', borderBottom: '1px solid var(--vee-line)' }}>
                <div style={{ fontSize: 12, color: 'var(--text-strong)' }}>{name}</div>
                <div style={{ fontSize: 10.5, color: accent, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>@{handle}</div>
              </div>
              <div onClick={() => { setMenuOpen(false); onOpenSettings && onOpenSettings(); }} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 13px', cursor: 'pointer', fontSize: 12.5, color: 'var(--text-body)' }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--vee-surface-3)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}>
                <Icon name="settings" size={15} /><span>Settings</span>
              </div>
            </div>
          </>
        )}
        <div onClick={() => setMenuOpen((s) => !s)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 6, margin: -6, borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--vee-surface-2)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}>
          <span style={{ width: 30, height: 30, flex: 'none', overflow: 'hidden', display: 'grid', placeItems: 'center', background: 'var(--vee-surface-3)', border: '1px solid var(--vee-line-strong)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-pixel)', fontSize: 11, color: accent }}>
            {account && account.avatar ? <img src={account.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : initials}
          </span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, color: 'var(--text-strong)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name}</div>
            <div style={{ fontSize: 10, color: 'var(--text-dim)' }}>local profile</div>
          </div>
          <span style={{ color: menuOpen ? 'var(--text-strong)' : 'var(--text-dim)', display: 'flex', transition: 'transform var(--dur-fast)', transform: menuOpen ? 'rotate(180deg)' : 'none' }}><Icon name="chevU" size={16} /></span>
        </div>
      </div>
    </aside>
  );
}

window.Sidebar = Sidebar;
