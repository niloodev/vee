The Vee brand mark: a **frog-shaped play button**: a rounded arcade-button body (gamer/retro), a play triangle carved from the negative space (play), two frog eyes on top (frog), in phosphor green (Vee). Pixel-art, theme-driven, optionally animated.

```jsx
<PlayMark size={36} animated />   {/* blinks, hops, glows */}
<PlayMark size={28} glow />       {/* static, with glow */}
<div style={{display:'flex',alignItems:'center',gap:10}}>
  <span style={{background:'var(--vee-surface-3)',border:'1px solid var(--vee-line-strong)',borderRadius:6,padding:8,display:'grid'}}>
    <PlayMark size={24} />
  </span>
  <span style={{fontFamily:'var(--font-pixel)',letterSpacing:'.14em'}}>VEE_</span>
</div>
```

`size` scales it; `animated` adds the idle blink + hop + glow (respects `prefers-reduced-motion`); `glow` adds a static drop-shadow. Because it's green, place it on a **dark** tile/surface. The play triangle is negative space, so the tile color shows through it.
