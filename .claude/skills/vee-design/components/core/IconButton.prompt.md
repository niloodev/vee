Icon-only square button for toolbars, card hover actions, and segmented controls.

```jsx
<IconButton aria-label="Edit"><PencilIcon/></IconButton>
<IconButton bordered aria-label="Filter"><FilterIcon/></IconButton>
<IconButton active aria-label="Grid view"><GridIcon/></IconButton>
```

Sizes `sm | md | lg`. `bordered` gives a visible chrome; `active` paints it green for toggled state. Always pass `aria-label`.
