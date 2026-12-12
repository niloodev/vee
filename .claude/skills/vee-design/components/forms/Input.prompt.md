Terminal-styled text input: a phosphor `▸` caret sits inside the field, focus rings glow green.

```jsx
<Input label="Title" placeholder="e.g. The Expanse" />
<Input label="Email" type="email" required hint="We never share it." />
<Input label="Episodes" error="Must be a number" defaultValue="abc" />
```

`label`, `hint`, and `error` are optional; `error` overrides `hint` and turns the field red. Set `showPrefix={false}` to drop the caret, or override `prefix`. Sizes `sm | md`.
