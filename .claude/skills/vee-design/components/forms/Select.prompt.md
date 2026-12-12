Styled native select for picking media type, status, sort order, etc.

```jsx
<Select label="Type" options={['Series','Film','Podcast','Video series']} />
<Select label="Status" options={[{value:'watching',label:'Watching'}]} />
```

Pass `options` (strings or `{value,label}`) or your own `<option>` children. Keeps native keyboard/mobile behavior; the green caret matches the brand.
