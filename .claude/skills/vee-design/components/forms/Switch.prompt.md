On/off toggle: phosphor-green when on. Use for settings like "Hide archived" or "Spoiler-safe".

```jsx
<Switch label="Hide archived" defaultChecked />
<Switch checked={spoilers} onChange={e => setSpoilers(e.target.checked)} label="Spoiler-safe mode" />
```

Works controlled (`checked` + `onChange`) or uncontrolled (`defaultChecked`). Optional inline `label`.
