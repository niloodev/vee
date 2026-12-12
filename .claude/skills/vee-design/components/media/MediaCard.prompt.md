The hero component: a poster card for one library item (series / film / podcast / video series). Composes Badge, ProgressBar and Rating.

```jsx
<MediaCard
  title="The Expanse" type="Series" status="watching"
  value={7} total={24} unit="eps" rating={5} subtitle="S3 · E7" />

<MediaCard title="Blade Runner 2049" type="Film" status="completed" rating={4} />
```

If no `cover` URL is given it renders a generated initials poster tinted by `type`. Type accent: Series = green, Film = cyan, Podcast = magenta, Video series = amber. Lay these out in a responsive grid (`minmax(180px,1fr)`) for the library view.
