Progress bar for tracking episodes / chapters watched. Fills green, flips to cyan at 100%.

```jsx
<ProgressBar value={7} total={24} label="Episodes" unit="eps" />
<ProgressBar value={24} total={24} label="Episodes" />   {/* complete → cyan */}
<ProgressBar value={5} total={10} segmented />            {/* per-episode ticks */}
```

`segmented` renders one tick per unit (good for short series). Set `showCount={false}` for a bare bar.
