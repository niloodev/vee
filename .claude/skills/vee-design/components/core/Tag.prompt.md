Quiet metadata tag for genres, media types, and freeform labels.

```jsx
<Tag>Sci-Fi</Tag>
<Tag accent>Series</Tag>
<Tag onRemove={() => drop(id)}>Thriller</Tag>
```

`accent` turns the text green; pass `onRemove` to show a removable × (use inside editable tag inputs).
