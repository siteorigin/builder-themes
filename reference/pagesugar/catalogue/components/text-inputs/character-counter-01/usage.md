# Character counter

The counter only counts. It sits under a field you own, and that field lists the counter's id in
its `aria-describedby`. Going over never blocks typing; your form decides what happens next.

## Wiring it to a field

```svelte
<script lang="ts">
	import CharacterCounter from '$lib/components/character-counter-01/CharacterCounter.svelte';

	let bio = $state('');
	let over = $state(false);
</script>

<label for="bio">Bio</label>
<textarea id="bio" name="bio" aria-describedby="bio-hint bio-count" bind:value={bio}></textarea>
<div class="flex items-start gap-4">
	<p id="bio-hint" class="text-[13px] text-zinc-600">Shown on your profile.</p>
	<CharacterCounter id="bio-count" value={bio} limit={280} bind:over class="ms-auto" />
</div>
```

Do not add `maxlength` to the field. It cuts pasted text off without saying so, which is the
thing a soft limit exists to avoid.

## Blocking submit and checking on the server

`over` is true while the text is over the limit. Prevent the submit on it, and set
`aria-invalid` on your field once the person tries to submit, rather than while they are still
typing.

The server must enforce the limit itself. `countText` is exported from the component's module
script so both sides count the same unit:

```ts
import { countText } from '$lib/components/character-counter-01/CharacterCounter.svelte';

if (countText(form.get('bio') as string, 'grapheme') > 280) {
	// reject
}
```

Count by `'code-unit'` when the limit really is `String.length`, such as a `VARCHAR` measured in
UTF-16, and by `'grapheme'` when it is what a person would call a character. The two differ for
emoji and some scripts: a family emoji is one grapheme and eleven code units.

## Announcements

Sighted people see the count change on every keystroke. Screen reader users hear a polite update a
second after they stop typing, and only once `announceThreshold` (default 20) or fewer units
remain. The live region is empty on load, so nothing is read when the page opens. Focusing the
field reads the current count through `aria-describedby` at any time.

## Other languages

Pass `messages`. Each builder receives plain numbers, so format and pluralise them for the
language:

```ts
const messages = {
	remaining: (n: number) => (n === 1 ? 'נותר תו אחד' : `נותרו ${n} תווים`),
	over: (n: number) => (n === 1 ? 'תו אחד יותר מדי' : `${n} תווים יותר מדי`),
	used: (count: number, limit: number) => `${count} מתוך ${limit} תווים`
};
```

Word counting splits on whitespace and is approximate for languages written without spaces.
