<!--
	The character count under a textarea, after GOV.UK's: the limit is read once with the control,
	the visible count updates as the value changes, and a polite status repeats it a second after
	typing stops rather than on every key. It counts; it never trims the value or blocks typing.
-->
<script lang="ts">
	import type { FormFieldCount, FormFieldCountMessages, FormFieldSize } from '../types';

	interface Props {
		/** Id of the limit sentence, which the control lists in aria-describedby. */
		limitId: string;
		count: FormFieldCount;
		/** Show the count only once this many characters or fewer remain. */
		threshold?: number;
		messages: FormFieldCountMessages;
		size?: FormFieldSize;
	}

	let { limitId, count, threshold, messages, size = 'default' }: Props = $props();

	/* Whole, non-negative character counts, so a stray fraction or NaN never reaches the words. */
	const whole = (n: number) => (Number.isFinite(n) ? Math.max(0, Math.round(n)) : 0);
	const max = $derived(whole(count.max));
	const remaining = $derived(max - whole(count.value));
	const over = $derived(remaining < 0);
	/* Below the threshold the line keeps its height, so the page does not move when it appears. */
	const shown = $derived(over || threshold === undefined || remaining <= threshold);
	const text = $derived(over ? messages.over(-remaining) : messages.remaining(remaining));

	/*
	 * Announce only changes made after the page is live, a second after the last one, so a screen
	 * reader hears where typing stopped instead of every keystroke.
	 */
	let announcement = $state('');
	let primed = false;
	$effect(() => {
		const next = shown ? text : '';
		if (!primed) {
			primed = true;
			return;
		}
		// Clear first, so the same sentence announced twice is still a change.
		announcement = '';
		const timer = setTimeout(() => (announcement = next), 1000);
		return () => clearTimeout(timer);
	});
</script>

<p
	class={[
		'text-start tabular-nums',
		size === 'compact' ? 'text-xs/4' : 'text-[13px]/5',
		over ? 'font-medium text-(--_error)' : 'text-(--_muted)',
		!shown && 'invisible'
	]}
>
	{text}
</p>
<span id={limitId} class="sr-only">{messages.limit(max)}</span>
<span class="sr-only" role="status" aria-live="polite">{announcement}</span>
