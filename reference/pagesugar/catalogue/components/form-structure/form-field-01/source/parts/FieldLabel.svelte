<!--
	The field's name: a native <label for> with an optional marker in words, such as "(optional)",
	inside it so the marker is part of the accessible name. As a page heading it sits inside an
	<h1> or <h2>, so a one-question page does not say the question twice.
-->
<script lang="ts">
	import type { FormFieldSize } from '../types';

	interface Props {
		/** The control's id. */
		for: string;
		/** Label text. */
		text: string;
		/** Marker text after the label, such as "(optional)". Omitted, no marker renders. */
		marker?: string;
		/** Visually hidden, still the control's accessible name. */
		hidden?: boolean;
		/** Wrap the label in a heading of this level. */
		heading?: 1 | 2;
		size?: FormFieldSize;
	}

	let { for: htmlFor, text, marker, hidden = false, heading, size = 'default' }: Props = $props();
</script>

{#snippet label()}
	<label
		for={htmlFor}
		class={[
			'block text-start break-words text-(--_ink)',
			hidden && 'sr-only',
			heading && !hidden
				? 'text-2xl/7 font-semibold tracking-[-0.02em] text-balance rtl:tracking-normal'
				: size === 'compact'
					? 'text-[13px]/5 font-medium text-pretty'
					: 'text-sm/5 font-medium text-pretty'
		]}
	>
		<!-- A space the marker can wrap at, then the marker kept whole. -->
		{marker ? `${text} ` : text}{#if marker}<span
				class="font-normal tracking-normal whitespace-nowrap text-(--_muted)">{marker}</span
			>{/if}
	</label>
{/snippet}

{#if heading === 1 && !hidden}
	<h1 class="m-0">{@render label()}</h1>
{:else if heading === 2 && !hidden}
	<h2 class="m-0">{@render label()}</h2>
{:else}
	{@render label()}
{/if}
