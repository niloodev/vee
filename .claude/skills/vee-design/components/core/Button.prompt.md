Primary action button: terminal-styled, phosphor-green primary; use for the single most important action in a view.

```jsx
<Button variant="primary" onClick={save}>[ SAVE ]</Button>
<Button variant="secondary" icon={<PlusIcon/>}>Add title</Button>
<Button variant="ghost" size="sm">Cancel</Button>
<Button variant="danger">Delete</Button>
```

Variants: `primary` (green fill), `secondary` (bordered surface), `ghost` (quiet), `danger` (red outline). Sizes `sm | md | lg`. Pass `icon` / `iconRight` for glyphs, `block` to fill width. Keep label copy short and bracketed (`[ ENTER ]`) for hero actions to lean into the terminal voice.
