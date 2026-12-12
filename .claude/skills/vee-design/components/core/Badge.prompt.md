Uppercase status badge: the canonical way to show a media state.

```jsx
<Badge status="watching" />
<Badge status="completed" />
<Badge status="backlog" solid />
<Badge color="var(--vee-magenta)">Podcast</Badge>
```

Pass `status` (`watching | completed | backlog | dropped | archived`) for preset color + label, or `color` + children for a custom chip. `dot` shows the leading indicator (outlined only); `solid` fills the badge instead.
