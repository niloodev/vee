Amber star rating. Read-only when displaying a score; interactive when you pass `onChange`.

```jsx
<Rating value={4} />                              {/* display */}
<Rating value={score} onChange={setScore} max={5} />  {/* interactive */}
```

Defaults to 5 stars: bump `max` to 10 for finer scores. `showValue={false}` hides the numeric readout.
