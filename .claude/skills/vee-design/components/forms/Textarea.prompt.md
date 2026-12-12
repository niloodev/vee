Multi-line text field matching Input's styling. Use for synopsis, notes, reviews.

```jsx
<Textarea label="Synopsis" rows={4} maxLength={280}
  value={text} onChange={e => setText(e.target.value)} placeholder="What's it about?" />
```

Pass `maxLength` to show a live character counter. Vertically resizable.
