Terminal-window modal dialog: traffic-light chrome, blurred overlay, closes on Esc / overlay click / the × button. Use for add/edit forms and confirmations.

```jsx
<Dialog
  open={open}
  onClose={() => setOpen(false)}
  title="add-title.sh"
  footer={<>
    <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
    <Button variant="primary" onClick={save}>[ SAVE ]</Button>
  </>}
>
  <Input label="Title" />
</Dialog>
```

Put form fields as children and the action buttons in `footer`. `width` sizes the panel (default 540). Renders nothing when `open` is false, so you can mount it unconditionally.
