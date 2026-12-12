Compact dashboard statistic: a big pixel-display number with an uppercase label and optional sub-line. Use in a row across the top of the library.

```jsx
<StatBlock label="Now watching" value={6} accent />
<StatBlock label="Hours tracked" value="148" unit="h" sub="this month" />
<StatBlock label="Completed" value={92} accent="var(--vee-cyan)" />
```

`accent` can be `true` (green) or any CSS color to tint the value + dot.
