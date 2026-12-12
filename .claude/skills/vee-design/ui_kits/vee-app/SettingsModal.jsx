/* SettingsModal: local desktop settings for Vee. No accounts, no login: this
   app runs on the user's machine, so settings are profile + local paths + data.
   Tabs: Profile (name, username, avatar), Games (default install / ROM dirs,
   emulator), Data (export library, storage location). */

/* Export your full library to a portable JSON file: generated locally. */
function ExportModal({ open, onClose, items, profile }) {
  const DS = window.VeeDesignSystem_330a50;
  const { Dialog, Button } = DS;
  const { Icon } = window;
  const [phase, setPhase] = React.useState('confirm'); // confirm | working | done
  React.useEffect(() => { if (open) setPhase('confirm'); }, [open]);
  const fname = `vee-export-${new Date().toISOString().slice(0, 10)}.json`;

  const run = () => {
    setPhase('working');
    setTimeout(() => {
      try {
        const payload = JSON.stringify({ exportedAt: new Date().toISOString(), profile, items }, null, 2);
        const blob = new Blob([payload], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = fname; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } catch (e) { /* noop in sandbox */ }
      setPhase('done');
    }, 1100);
  };

  return (
    <Dialog open={open} onClose={onClose} width={440} title="export-data.sh"
      footer={
        phase === 'confirm' ? <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={run} icon={<Icon name="download" size={15} />}>[ EXPORT ]</Button>
        </> : phase === 'done' ? <>
          <Button variant="primary" block onClick={onClose} icon={<Icon name="check" size={15} strokeWidth={2.5} />}>[ DONE ]</Button>
        </> : null
      }>
      {phase === 'confirm' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ fontSize: 13, color: 'var(--text-body)', lineHeight: 1.6 }}>Export your full library and profile as a portable JSON file. Everything stays on this machine.</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'var(--vee-surface-3)', border: '1px solid var(--vee-line)', borderRadius: 'var(--radius-sm)', padding: '12px 14px' }}>
            <span style={{ color: 'var(--text-dim)', display: 'flex' }}><Icon name="terminal" size={18} /></span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 12.5, color: 'var(--text-strong)' }}>{fname}</div>
              <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>{items.length} titles · local profile</div>
            </div>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, padding: '14px 0', textAlign: 'center' }}>
          <span style={{ width: 54, height: 54, display: 'grid', placeItems: 'center', borderRadius: '50%', background: 'var(--vee-surface-3)', border: '1px solid var(--vee-line-strong)', color: phase === 'done' ? 'var(--vee-green)' : 'var(--vee-cyan)' }}>
            <Icon name={phase === 'done' ? 'check' : 'download'} size={26} strokeWidth={phase === 'done' ? 3 : 2} />
          </span>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 22, color: 'var(--text-strong)', marginBottom: 6 }}>{phase === 'done' ? 'Export ready' : 'Packaging export…'}</div>
            <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>{phase === 'done' ? `${fname} downloaded` : 'serializing your library'}</div>
          </div>
        </div>
      )}
    </Dialog>
  );
}

function ImportModal({ open, onClose, onImport }) {
  const DS = window.VeeDesignSystem_330a50;
  const { Dialog, Button } = DS;
  const { Icon } = window;
  const [phase, setPhase] = React.useState('pick'); // pick | preview | done | error
  const [parsed, setParsed] = React.useState(null);
  const [err, setErr] = React.useState('');
  const fileRef = React.useRef(null);
  React.useEffect(() => { if (open) { setPhase('pick'); setParsed(null); setErr(''); } }, [open]);

  const onFile = (e) => {
    const f = e.target.files && e.target.files[0]; e.target.value = '';
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const data = JSON.parse(String(r.result));
        const items = Array.isArray(data) ? data : (Array.isArray(data.items) ? data.items : null);
        if (!items) throw new Error('no items');
        const games = items.filter((i) => i.domain === 'game').length;
        setParsed({ items, media: items.length - games, games, profile: data.profile || null, fname: f.name });
        setPhase('preview');
      } catch (e2) { setErr('Not a valid Vee export: expected JSON with an "items" array.'); setPhase('error'); }
    };
    r.readAsText(f);
  };
  const apply = () => { onImport && onImport(parsed); setPhase('done'); };

  return (
    <Dialog open={open} onClose={onClose} width={440} title="import-data.sh"
      footer={
        phase === 'pick' ? <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={() => fileRef.current && fileRef.current.click()} icon={<Icon name="upload" size={15} />}>[ CHOOSE FILE ]</Button>
        </> : phase === 'preview' ? <>
          <Button variant="ghost" onClick={() => setPhase('pick')} icon={<Icon name="chevL" size={14} />}>Back</Button>
          <Button variant="primary" onClick={apply} icon={<Icon name="check" size={15} strokeWidth={2.5} />}>[ MERGE {parsed.items.length} ]</Button>
        </> : phase === 'error' ? <>
          <Button variant="ghost" onClick={onClose}>Dismiss</Button>
          <Button variant="primary" onClick={() => fileRef.current && fileRef.current.click()} icon={<Icon name="refresh" size={15} />}>[ TRY AGAIN ]</Button>
        </> : <>
          <Button variant="primary" block onClick={onClose} icon={<Icon name="check" size={15} strokeWidth={2.5} />}>[ DONE ]</Button>
        </>
      }>
      <input ref={fileRef} type="file" accept="application/json,.json" onChange={onFile} style={{ display: 'none' }} />
      {phase === 'pick' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ fontSize: 13, color: 'var(--text-body)', lineHeight: 1.6 }}>Import a Vee export (.json). Titles merge into your library: matching IDs are updated, new ones are added.</div>
          <button onClick={() => fileRef.current && fileRef.current.click()} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, padding: '26px 14px', cursor: 'pointer', background: 'var(--vee-surface-3)', border: '1px dashed var(--vee-line-strong)', borderRadius: 'var(--radius-md)', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
            <Icon name="upload" size={26} style={{ color: 'var(--vee-green)' }} />
            <span style={{ fontSize: 12 }}>Click to choose a <span style={{ color: 'var(--text-strong)' }}>.json</span> file</span>
          </button>
        </div>
      )}
      {phase === 'preview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'var(--vee-surface-3)', border: '1px solid var(--vee-line)', borderRadius: 'var(--radius-sm)', padding: '12px 14px' }}>
            <span style={{ color: 'var(--vee-green)', display: 'flex' }}><Icon name="terminal" size={18} /></span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 12.5, color: 'var(--text-strong)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{parsed.fname}</div>
              <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>{parsed.items.length} titles · {parsed.media} media · {parsed.games} games{parsed.profile ? ' · profile' : ''}</div>
            </div>
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--text-faint)', lineHeight: 1.6 }}>Merging keeps everything you already have and overwrites only titles with the same ID.</div>
        </div>
      )}
      {phase === 'error' && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12.5, color: 'var(--vee-red)', background: 'rgba(255,107,107,.1)', border: '1px solid #7a3535', borderRadius: 'var(--radius-sm)', padding: '12px 14px', lineHeight: 1.5 }}>
          <Icon name="alert" size={16} /> {err}
        </div>
      )}
      {phase === 'done' && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, padding: '14px 0', textAlign: 'center' }}>
          <span style={{ width: 54, height: 54, display: 'grid', placeItems: 'center', borderRadius: '50%', background: 'var(--vee-surface-3)', border: '1px solid var(--vee-line-strong)', color: 'var(--vee-green)' }}><Icon name="check" size={26} strokeWidth={3} /></span>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 22, color: 'var(--text-strong)', marginBottom: 6 }}>Library updated</div>
            <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>Merged {parsed.items.length} titles from {parsed.fname}</div>
          </div>
        </div>
      )}
    </Dialog>
  );
}

function SettingsModal({ open, onClose, account, setAccount, items, onImport, onReplayWelcome }) {
  const DS = window.VeeDesignSystem_330a50;
  const { Dialog, Button, Input, Select, Switch } = DS;
  const { Icon } = window;
  const [tab, setTab] = React.useState('profile');
  const [sub, setSub] = React.useState(null); // export
  const [flash, setFlash] = React.useState('');
  const avatarRef = React.useRef(null);
  React.useEffect(() => { if (open) { setTab('profile'); setSub(null); setFlash(''); } }, [open]);
  React.useEffect(() => { if (!flash) return; const t = setTimeout(() => setFlash(''), 2200); return () => clearTimeout(t); }, [flash]);

  const set = (k, v) => setAccount((a) => ({ ...a, [k]: v }));
  const onAvatar = (e) => { const f = e.target.files && e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { set('avatar', r.result); setFlash('Avatar updated'); }; r.readAsDataURL(f); e.target.value = ''; };

  const genKey = () => { const hex = '0123456789abcdef'; let s = ''; for (let i = 0; i < 32; i++) s += hex[Math.floor(Math.random() * 16)]; return 'vee_sk_' + s; };
  const setMcp = (on) => setAccount((a) => ({ ...a, mcpEnabled: on, mcpKey: a.mcpKey || genKey() }));
  const regenKey = () => { setAccount((a) => ({ ...a, mcpKey: genKey() })); setFlash('New key generated'); };
  const copy = (text) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text);
      else { const t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); }
    } catch (e) {}
    setFlash('Copied to clipboard');
  };

  const name = account.displayName || account.username || 'operator';
  const initials = name.replace(/[^A-Za-z0-9 ]/g, '').split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || 'OP';

  const TABS = [{ id: 'profile', label: 'Profile', icon: 'settings' }, { id: 'games', label: 'Games', icon: 'gamepad' }, { id: 'theme', label: 'Theme', icon: 'sliders' }, { id: 'mcp', label: 'MCP', icon: 'server' }, { id: 'data', label: 'Data', icon: 'terminal' }];
  const SectionLabel = ({ children }) => <div style={{ fontSize: 10, letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--text-faint)', marginBottom: 12 }}>{children}</div>;
  const Card = ({ children, style }) => <div style={{ background: 'var(--vee-surface-2)', border: '1px solid var(--vee-line)', borderRadius: 'var(--radius-md)', padding: 16, ...style }}>{children}</div>;

  const Field = ({ icon, label, value, onChange, placeholder, mono }) => (
    <Input label={label} showPrefix prefix={<Icon name={icon} size={14} />} value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
      style={mono ? { fontFamily: 'var(--font-mono)' } : undefined} />
  );

  const CopyField = ({ label, value }) => (
    <div>
      {label && <div style={{ fontSize: 10, letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--text-faint)', marginBottom: 6 }}>{label}</div>}
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <code style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontFamily: 'var(--font-mono)', fontSize: 12.5, color: 'var(--text-strong)', background: 'var(--vee-surface-3)', border: '1px solid var(--vee-line-strong)', borderRadius: 'var(--radius-sm)', padding: '9px 11px' }}>{value}</code>
        <Button variant="secondary" size="sm" icon={<Icon name="copy" size={14} />} onClick={() => copy(value)}>Copy</Button>
      </div>
    </div>
  );

  /* Accent picker: preset swatches + a custom color well + reset to brand. */
  const ThemeColor = ({ label, hint, value, fallback, presets, onPick, onReset }) => {
    const cur = (value || fallback);
    return (
      <Card style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 13 }}>
          <span style={{ width: 44, height: 44, flex: 'none', borderRadius: 'var(--radius-sm)', background: cur, border: '1px solid var(--vee-line-strong)', boxShadow: `0 0 14px color-mix(in srgb, ${cur} 45%, transparent)`, transition: 'background var(--dur-med) var(--ease-out), box-shadow var(--dur-med) var(--ease-out)' }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, color: 'var(--text-strong)' }}>{label}</div>
            <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 2, lineHeight: 1.5 }}>{hint}</div>
          </div>
          <code style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-body)', background: 'var(--vee-surface-3)', border: '1px solid var(--vee-line-strong)', borderRadius: 'var(--radius-sm)', padding: '5px 9px', textTransform: 'uppercase', flex: 'none' }}>{cur}</code>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9, flexWrap: 'wrap' }}>
          {presets.map((c) => {
            const on = cur.toLowerCase() === c.toLowerCase();
            return (
              <button key={c} type="button" onClick={() => onPick(c)} title={c} aria-label={`use ${c}`}
                style={{ width: 26, height: 26, flex: 'none', borderRadius: '50%', background: c, cursor: 'pointer', padding: 0, border: '2px solid ' + (on ? 'var(--text-strong)' : 'var(--vee-line)'), boxShadow: on ? `0 0 0 2px var(--vee-bg), 0 0 10px color-mix(in srgb, ${c} 55%, transparent)` : 'none' }} />
            );
          })}
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 11, color: 'var(--text-dim)', cursor: 'pointer', fontFamily: 'var(--font-mono)' }}>
            <span style={{ position: 'relative', width: 26, height: 26, flex: 'none', borderRadius: '50%', display: 'grid', placeItems: 'center', border: '1px dashed var(--vee-line-strong)', color: 'var(--text-dim)', overflow: 'hidden' }}>
              <Icon name="plus" size={13} />
              <input type="color" value={cur} onChange={(e) => onPick(e.target.value)} aria-label={`${label} custom color`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer', border: 'none', padding: 0 }} />
            </span>
            Custom
          </label>
          {value && (
            <button type="button" onClick={onReset} style={{ marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: 5, background: 'transparent', border: 'none', color: 'var(--link)', fontFamily: 'var(--font-mono)', fontSize: 11, cursor: 'pointer', padding: 0 }}><Icon name="refresh" size={12} /> Reset</button>
          )}
        </div>
      </Card>
    );
  };

  return (
    <>
      <Dialog open={open} onClose={onClose} width={680} title="settings.sh" className="vee-settings">
        <div style={{ display: 'grid', gridTemplateColumns: '168px 1fr', gap: 0, margin: '-22px -24px', minHeight: 420 }}>
          {/* left rail */}
          <div style={{ borderRight: '1px solid var(--vee-line)', padding: 14, display: 'flex', flexDirection: 'column', gap: 3, background: 'var(--vee-surface-1)' }}>
            {TABS.map((t) => {
              const on = tab === t.id;
              return (
                <div key={t.id} onClick={() => setTab(t.id)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 11px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: 12.5, color: on ? 'var(--accent-on)' : 'var(--text-body)', background: on ? 'var(--vee-green)' : 'transparent', fontWeight: on ? 700 : 400 }}
                  onMouseEnter={(e) => { if (!on) e.currentTarget.style.background = 'var(--vee-surface-3)'; }}
                  onMouseLeave={(e) => { if (!on) e.currentTarget.style.background = 'transparent'; }}>
                  <Icon name={t.icon} size={15} /><span>{t.label}</span>
                </div>
              );
            })}
            <div style={{ marginTop: 'auto', fontSize: 10, color: 'var(--text-faint)', padding: '8px 11px' }}>vee v1.0 · local</div>
          </div>

          {/* content */}
          <div style={{ padding: '20px 22px', overflowY: 'auto', maxHeight: '70vh' }}>
            {tab === 'profile' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
                {/* avatar + identity header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <span style={{ width: 64, height: 64, flex: 'none', overflow: 'hidden', display: 'grid', placeItems: 'center', background: 'var(--vee-surface-3)', border: '1px solid var(--vee-line-strong)', borderRadius: 'var(--radius-md)', fontFamily: 'var(--font-pixel)', fontSize: 21, color: 'var(--vee-green)' }}>
                    {account.avatar ? <img src={account.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : initials}
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 26, color: 'var(--text-strong)', lineHeight: 1 }}>{name}</div>
                    <div style={{ fontSize: 12, color: 'var(--vee-green)', marginTop: 6 }}>@{account.username || 'operator'}</div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 11 }}>
                      <Button variant="secondary" size="sm" icon={<Icon name="upload" size={13} />} onClick={() => avatarRef.current && avatarRef.current.click()}>Upload icon</Button>
                      {account.avatar && <Button variant="ghost" size="sm" icon={<Icon name="x" size={13} />} onClick={() => { set('avatar', ''); setFlash('Avatar removed'); }}>Remove</Button>}
                    </div>
                  </div>
                  <input ref={avatarRef} type="file" accept="image/*" onChange={onAvatar} style={{ display: 'none' }} />
                </div>

                <div>
                  <SectionLabel>Identity</SectionLabel>
                  <Card style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <Field icon="note" label="Display name" value={account.displayName} onChange={(v) => set('displayName', v)} placeholder="Op Erator" />
                    <Field icon="terminal" label="Username" value={account.username} onChange={(v) => set('username', v)} placeholder="operator" mono />
                  </Card>
                </div>
              </div>
            )}

            {tab === 'games' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
                <div>
                  <SectionLabel>Default locations</SectionLabel>
                  <Card style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <Field icon="folder" label="Default game disk / install folder" value={account.defaultGameDir} onChange={(v) => set('defaultGameDir', v)} placeholder="D:\\Games" mono />
                    <Field icon="hardDrive" label="ROM library folder (emulated)" value={account.defaultRomDir} onChange={(v) => set('defaultRomDir', v)} placeholder="D:\\ROMs" mono />
                  </Card>
                </div>
                <div>
                  <SectionLabel>Emulator</SectionLabel>
                  <Card>
                    <Select label="Default emulator for ROMs" value={account.defaultEmulator || 'RetroArch'} onChange={(e) => set('defaultEmulator', e.target.value)}
                      options={['RetroArch', 'Dolphin', 'PCSX2', 'DuckStation', 'Cemu', 'Ryujinx', 'Other']} />
                    <div style={{ fontSize: 11, color: 'var(--text-faint)', lineHeight: 1.6, marginTop: 12 }}>Emulated titles launch through this program with the ROM path appended. Native games run their executable directly.</div>
                  </Card>
                </div>
              </div>
            )}

            {tab === 'theme' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
                <div>
                  <SectionLabel>Accent colors</SectionLabel>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <ThemeColor label="Media accent" hint="The phosphor-green brand color: sidebar, badges, glows & focus rings in the Media domain."
                      value={account.mediaColor} fallback="#4ee98a" presets={['#4ee98a', '#6bffa3', '#5cc8e8', '#f5c451', '#e16bd0', '#ff6b6b']}
                      onPick={(c) => { set('mediaColor', c); setFlash('Media accent updated'); }} onReset={() => { set('mediaColor', ''); setFlash('Media accent reset'); }} />
                    <ThemeColor label="Games accent" hint="The blue signature for the Games domain: sidebar, cards, and the boot “games module” step."
                      value={account.gamesColor} fallback="#4d8bff" presets={['#4d8bff', '#7aa8ff', '#a06bff', '#5cc8e8', '#4ee98a', '#e16bd0']}
                      onPick={(c) => { set('gamesColor', c); setFlash('Games accent updated'); }} onReset={() => { set('gamesColor', ''); setFlash('Games accent reset'); }} />
                  </div>
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-faint)', lineHeight: 1.6 }}>Accents apply instantly across the whole app and persist on this machine. Switch domains in the sidebar to preview each one live.</div>
              </div>
            )}

            {tab === 'mcp' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
                <div>
                  <SectionLabel>Local MCP server</SectionLabel>
                  <Card>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 13 }}>
                      <span style={{ width: 42, height: 42, flex: 'none', display: 'grid', placeItems: 'center', borderRadius: 'var(--radius-sm)', background: 'var(--vee-surface-3)', border: '1px solid var(--vee-line-strong)', color: account.mcpEnabled ? 'var(--vee-green)' : 'var(--text-dim)' }}><Icon name="server" size={21} /></span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <span style={{ fontSize: 12.5, color: 'var(--text-strong)' }}>Enable MCP server</span>
                          {account.mcpEnabled && <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 10, letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--vee-green)', background: 'color-mix(in srgb, var(--vee-green) 12%, transparent)', border: '1px solid var(--vee-green-dim)', borderRadius: 'var(--radius-full)', padding: '2px 8px' }}><span style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--vee-green)', boxShadow: '0 0 6px var(--vee-green-glow)' }} />running :2215</span>}
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 3 }}>Expose your library to MCP clients running on this machine.</div>
                      </div>
                      <Switch checked={!!account.mcpEnabled} onChange={(e) => setMcp(e.target.checked)} />
                    </div>
                  </Card>
                </div>

                {account.mcpEnabled ? (
                  <>
                    <div>
                      <SectionLabel>Connection</SectionLabel>
                      <Card style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <CopyField label="Server endpoint" value="localhost:2215/mcp" />
                        <div>
                          <div style={{ fontSize: 10, letterSpacing: 'var(--tracking-caps)', textTransform: 'uppercase', color: 'var(--text-faint)', marginBottom: 6 }}>Access key · required</div>
                          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                            <code style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontFamily: 'var(--font-mono)', fontSize: 12.5, color: 'var(--vee-green)', background: 'var(--vee-surface-3)', border: '1px solid var(--vee-line-strong)', borderRadius: 'var(--radius-sm)', padding: '9px 11px' }}>{account.mcpKey}</code>
                            <Button variant="secondary" size="sm" icon={<Icon name="copy" size={14} />} onClick={() => copy(account.mcpKey)}>Copy</Button>
                          </div>
                          <button onClick={regenKey} style={{ marginTop: 8, display: 'inline-flex', alignItems: 'center', gap: 6, background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--link)', fontFamily: 'var(--font-mono)', fontSize: 11, padding: 0 }}><Icon name="refresh" size={12} /> Regenerate key</button>
                        </div>
                        <CopyField label="Connection URL · use this to connect" value={`localhost:2215/mcp?key=${account.mcpKey}`} />
                        <div style={{ fontSize: 11, color: 'var(--text-faint)', lineHeight: 1.6 }}>The access key is <span style={{ color: 'var(--vee-green)' }}>required</span> to connect: point your client at the Connection URL above. The bare endpoint without <code style={{ color: 'var(--text-body)' }}>?key=</code> is rejected.</div>
                      </Card>
                    </div>

                    <div>
                      <SectionLabel>Quick start</SectionLabel>
                      <Card>
                        <ol style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 13 }}>
                          {[
                            <>Keep the server enabled above: it listens on <code style={{ color: 'var(--text-strong)' }}>port 2215</code> while Vee is open.</>,
                            <>Copy your <code style={{ color: 'var(--text-strong)' }}>Connection URL</code>: it already includes your required access key.</>,
                            <>In your MCP client, add a new <span style={{ color: 'var(--text-strong)' }}>HTTP / streamable</span> server and paste the Connection URL.</>,
                            <>Your media &amp; games library shows up as MCP tools: query, add, and update titles from any client.</>,
                          ].map((s, i) => (
                            <li key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', fontSize: 12.5, color: 'var(--text-body)', lineHeight: 1.55 }}>
                              <span style={{ width: 22, height: 22, flex: 'none', display: 'grid', placeItems: 'center', borderRadius: 'var(--radius-sm)', background: 'var(--vee-surface-3)', border: '1px solid var(--vee-line)', fontFamily: 'var(--font-pixel)', fontSize: 10, color: 'var(--vee-green)' }}>{i + 1}</span>
                              <span>{s}</span>
                            </li>
                          ))}
                        </ol>
                      </Card>
                    </div>
                  </>
                ) : (
                  <div style={{ fontSize: 11.5, color: 'var(--text-faint)', lineHeight: 1.6 }}>Turn the server on to reveal your connection URL, access key, and a quick setup guide.</div>
                )}
              </div>
            )}

            {tab === 'data' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
                <div>
                  <SectionLabel>Library file</SectionLabel>
                  <Card style={{ padding: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 16 }}>
                      <span style={{ color: 'var(--text-dim)', display: 'flex' }}><Icon name="download" size={18} /></span>
                      <div style={{ flex: 1 }}><div style={{ fontSize: 12.5, color: 'var(--text-strong)' }}>Export library</div><div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 2 }}>{items.length} titles + profile as JSON</div></div>
                      <Button variant="secondary" size="sm" icon={<Icon name="download" size={14} />} onClick={() => setSub('export')}>Export</Button>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 16, borderTop: '1px solid var(--vee-line)' }}>
                      <span style={{ color: 'var(--text-dim)', display: 'flex' }}><Icon name="upload" size={18} /></span>
                      <div style={{ flex: 1 }}><div style={{ fontSize: 12.5, color: 'var(--text-strong)' }}>Import library</div><div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 2 }}>Merge titles from a .json export</div></div>
                      <Button variant="secondary" size="sm" icon={<Icon name="upload" size={14} />} onClick={() => setSub('import')}>Import</Button>
                    </div>
                  </Card>
                </div>
                <div>
                  <SectionLabel>Storage location</SectionLabel>
                  <Card>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <span style={{ color: 'var(--text-dim)', display: 'flex' }}><Icon name="folder" size={18} /></span>
                      <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontSize: 12.5, color: 'var(--text-strong)', fontFamily: 'var(--font-mono)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>%APPDATA%\\Vee\\library.db</div><div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 2 }}>Your library lives here on this machine</div></div>
                    </div>
                  </Card>
                </div>
                <div>
                  <SectionLabel>First-run setup</SectionLabel>
                  <Card>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <span style={{ color: 'var(--text-dim)', display: 'flex' }}><Icon name="refresh" size={18} /></span>
                      <div style={{ flex: 1 }}><div style={{ fontSize: 12.5, color: 'var(--text-strong)' }}>Replay welcome setup</div><div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 2 }}>Run the first-time configuration wizard again</div></div>
                      <Button variant="secondary" size="sm" icon={<Icon name="rotate" size={14} />} onClick={() => { onClose && onClose(); onReplayWelcome && onReplayWelcome(); }}>Replay</Button>
                    </div>
                  </Card>
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-faint)', lineHeight: 1.6 }}>Vee is fully local: your library and profile never leave this device.</div>
              </div>
            )}

            {flash && (
              <div style={{ marginTop: 18, display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--vee-green)', background: 'color-mix(in srgb, var(--vee-green) 12%, transparent)', border: '1px solid var(--vee-green-dim)', borderRadius: 'var(--radius-sm)', padding: '9px 12px' }}>
                <Icon name="check" size={14} strokeWidth={3} /> {flash}
              </div>
            )}
          </div>
        </div>
      </Dialog>

      <ExportModal open={sub === 'export'} onClose={() => setSub(null)} items={items} profile={account} />
      <ImportModal open={sub === 'import'} onClose={() => setSub(null)} onImport={onImport} />
    </>
  );
}

window.SettingsModal = SettingsModal;
