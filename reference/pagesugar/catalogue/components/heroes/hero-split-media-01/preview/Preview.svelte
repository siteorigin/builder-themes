<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Subject, fixture }: Props = $props();

	/* The rtl and cjk fixtures render inside a translated page, as they would on a real site. */
	const dir = $derived(fixture.id === 'rtl' ? 'rtl' : undefined);
	const lang = $derived(fixture.id === 'rtl' ? 'he' : fixture.id === 'cjk' ? 'ja' : undefined);

	/*
	 * A snippet cannot live in JSON, so the custom-media fixture gets its mediaSlot here: a picture
	 * element that swaps a square crop for a wide one from the lg breakpoint.
	 */
	const slotted = $derived(fixture.id === 'custom-media');
</script>

{#snippet lessonsPicture()}
	<picture>
		<source
			media="(min-width: 1024px)"
			srcset="/preview-media/hero-split-media-01/lido-lanes-wide.svg"
			width="1600"
			height="1000"
		/>
		<img
			class="block aspect-square h-auto w-full object-cover lg:aspect-[8/5]"
			src="/preview-media/hero-split-media-01/lido-lanes-square.svg"
			alt="Illustration of the pool from above, lanes divided by lane ropes."
			width="1000"
			height="1000"
			loading="eager"
			fetchpriority="high"
		/>
	</picture>
{/snippet}

<div {dir} {lang}>
	{#if slotted}
		<Subject {...fixture.props} mediaSlot={lessonsPicture} />
	{:else}
		<Subject {...fixture.props} />
	{/if}
</div>
