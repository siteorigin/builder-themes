# Avatar

One person or organisation in a fixed frame. The frame tries the image first, then initials,
then a generic icon, and all three share the same box, hairline and status dot, so a list that
mixes them reads as one set.

## Beside a visible name

Most avatars sit next to the name they stand for: a comment author, a member row, an account
menu. Set `decorative` there. The frame is then hidden from screen readers, and only the name
you print is read. A `status` is still announced, because the printed name does not say it.

```svelte
<li class="flex items-center gap-3">
	<Avatar name={member.name} src={member.photo} status={member.presence} decorative />
	<span>{member.name}</span>
</li>
```

On its own (a header account button with no text), leave `decorative` off; the frame is then a
`role="img"` named by `name`, and the button around it can use that as its label.

## Initials

- Two words or more: the first letters of the first and last words (`Ada Lovelace` → `AL`).
- One word: one letter (`Plato` → `P`).
- Chinese, Japanese and Korean names: the first character (`山田 太郎` → `山`).
- Arabic and other joining scripts keep two initials as separate letters.
- Leading symbols are skipped (`@studio sage` → `SS`). A name with no letters shows the icon.

Pass `initials` when the rule is wrong for a name, and `lang` when the name is in a language
with its own case rules.

The fill colour is a hash of the name, so the server and the browser pick the same one and a
person keeps it across pages. `avatarInitials` and `avatarToneIndex` are exported from the
module script for an avatar group or member list that needs the same answer.

## Images

Give the image at least twice the largest size you render (128 px for `xl`). It is cropped to
the frame with `object-cover`; centre the face in the source image. If the URL fails, the
initials replace it without changing the avatar's size.
