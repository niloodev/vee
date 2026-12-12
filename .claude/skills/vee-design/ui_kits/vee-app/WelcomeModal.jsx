/* WelcomeModal: first-run setup wizard. Shown once (the App gates it on a
   localStorage flag); walks a new operator through the basics that also live in
   Settings: profile (name, username, avatar) and game locations (default disk,
   ROM folder, emulator). Terminal-styled, three steps with a phosphor stepper. */
function WelcomeModal({ open, account, onComplete }) {
  const DS = window.VeeDesignSystem_330a50;
  const { Dialog, Input, Select, Button } = DS;
  const { Icon } = window;
  const { PlayMark } = DS;

  const [step, setStep] = React.useState(0); // 0 intro · 1 profile · 2 games
  const [draft, setDraft] = React.useState(account);
  const avatarRef = React.useRef(null);
  React.useEffect(() => { if (open) { setStep(0); setDraft(account); } }, [open]);

  const set = (k, v) => setDraft((d) => ({ ...d, [k]: v }));
  const onAvatar = (e) => { const f = e.target.files && e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => set('avatar', r.result); r.readAsDataURL(f); e.target.value = ''; };

  const name = draft.displayName || draft.username || 'operator';
  const initials = name.replace(/[^A-Za-z0-9 ]/g, '').split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || 'OP';

  const Field = ({ icon, label, k, placeholder, mono }) => (
    <Input label={label} showPrefix prefix={<Icon name={icon} size={14} />} value={draft[k] || ''} onChange={(e) => set(k, e.target.value)} placeholder={placeholder}
      style={mono ? { fontFamily: 'var(--font-mono)' } : undefined} />
  );

  const Stepper = () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
      {[0, 1, 2].map((i) => (
        <span key={i} style={{ width: i === step ? 22 : 7, height: 7, borderRadius: 'var(--radius-full)', background: i <= step ? 'var(--vee-green)' : 'var(--vee-surface-3)', boxShadow: i === step ? '0 0 8px var(--vee-green-glow)' : 'none', transition: 'all var(--dur-med) var(--ease-out)' }} />
      ))}
    </div>
  );

  const footer = step === 0 ? (
    <>
      <span style={{ marginRight: 'auto' }}><Stepper /></span>
      <Button variant="primary" onClick={() => setStep(1)} iconRight={<Icon name="chevR" size={15} strokeWidth={2.5} />}>[ GET STARTED ]</Button>
    </>
  ) : step === 1 ? (
    <>
      <span style={{ marginRight: 'auto' }}><Stepper /></span>
      <Button variant="ghost" onClick={() => setStep(0)} icon={<Icon name="chevL" size={14} />}>Back</Button>
      <Button variant="primary" onClick={() => setStep(2)} iconRight={<Icon name="chevR" size={15} strokeWidth={2.5} />}>Next</Button>
    </>
  ) : (
    <>
      <span style={{ marginRight: 'auto' }}><Stepper /></span>
      <Button variant="ghost" onClick={() => setStep(1)} icon={<Icon name="chevL" size={14} />}>Back</Button>
      <Button variant="primary" onClick={() => onComplete && onComplete(draft)} icon={<Icon name="check" size={15} strokeWidth={2.5} />}>[ ENTER VEE ]</Button>
    </>
  );

  return (
    <Dialog open={open} onClose={() => onComplete && onComplete(draft)} width={500} title="welcome.sh" footer={footer}>
      {step === 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 18, padding: '8px 0 4px' }}>
          <span style={{ width: 72, height: 72, display: 'grid', placeItems: 'center', background: 'var(--vee-surface-3)', border: '1px solid var(--vee-line-strong)', borderRadius: 'var(--radius-md)', filter: 'drop-shadow(0 0 14px var(--vee-green-glow))' }}>
            <PlayMark size={46} animated />
          </span>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 38, color: 'var(--text-strong)', lineHeight: 1, letterSpacing: 'var(--tracking-tight)' }}>Welcome to Vee</div>
            <div style={{ fontSize: 13, color: 'var(--text-dim)', marginTop: 10, maxWidth: 360, lineHeight: 1.6 }}>Your local library for everything you watch and play. Let's set up the basics: it takes about 20 seconds, and you can change all of it later in Settings.</div>
          </div>
          <ul style={{ margin: '6px 0 0', padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 9, width: '100%', maxWidth: 340, textAlign: 'left' }}>
            {[
              { ic: 'settings', t: 'Name your operator profile' },
              { ic: 'folder', t: 'Point Vee at your games & ROMs' },
              { ic: 'terminal', t: 'Everything stays on this machine' },
            ].map((r) => (
              <li key={r.t} style={{ display: 'flex', alignItems: 'center', gap: 11, fontSize: 12.5, color: 'var(--text-body)' }}>
                <span style={{ width: 28, height: 28, flex: 'none', display: 'grid', placeItems: 'center', borderRadius: 'var(--radius-sm)', background: 'var(--vee-surface-3)', border: '1px solid var(--vee-line)', color: 'var(--vee-green)' }}><Icon name={r.ic} size={14} /></span>
                {r.t}
              </li>
            ))}
          </ul>
        </div>
      )}

      {step === 1 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ fontSize: 11.5, color: 'var(--text-dim)', lineHeight: 1.6 }}><span style={{ color: 'var(--vee-green)' }}>{'>'}</span> set up your operator profile</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span style={{ width: 60, height: 60, flex: 'none', overflow: 'hidden', display: 'grid', placeItems: 'center', background: 'var(--vee-surface-3)', border: '1px solid var(--vee-line-strong)', borderRadius: 'var(--radius-md)', fontFamily: 'var(--font-pixel)', fontSize: 19, color: 'var(--vee-green)' }}>
              {draft.avatar ? <img src={draft.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : initials}
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              <Button variant="secondary" size="sm" icon={<Icon name="upload" size={13} />} onClick={() => avatarRef.current && avatarRef.current.click()}>Upload icon</Button>
              {draft.avatar && <Button variant="ghost" size="sm" icon={<Icon name="x" size={13} />} onClick={() => set('avatar', '')}>Remove</Button>}
            </div>
            <input ref={avatarRef} type="file" accept="image/*" onChange={onAvatar} style={{ display: 'none' }} />
          </div>
          <Field icon="note" label="Display name" k="displayName" placeholder="Op Erator" />
          <Field icon="terminal" label="Username" k="username" placeholder="operator" mono />
        </div>
      )}

      {step === 2 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ fontSize: 11.5, color: 'var(--text-dim)', lineHeight: 1.6 }}><span style={{ color: 'var(--vee-green)' }}>{'>'}</span> where do your games live?</div>
          <Field icon="folder" label="Default game disk / install folder" k="defaultGameDir" placeholder="D:\\Games" mono />
          <Field icon="hardDrive" label="ROM library folder (emulated)" k="defaultRomDir" placeholder="D:\\ROMs" mono />
          <Select label="Default emulator for ROMs" value={draft.defaultEmulator || 'RetroArch'} onChange={(e) => set('defaultEmulator', e.target.value)}
            options={['RetroArch', 'Dolphin', 'PCSX2', 'DuckStation', 'Cemu', 'Ryujinx', 'Other']} />
        </div>
      )}
    </Dialog>
  );
}

window.WelcomeModal = WelcomeModal;
