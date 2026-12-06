<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Subject, fixture }: Props = $props();

	/* The consumer's page owns direction; the preview sets it only for the RTL fixture. */
	const rtl = $derived(fixture.id === 'rtl');
	/* With no logos the strip renders nothing; the preview says so instead of showing a blank frame. */
	const empty = $derived(Array.isArray(fixture.props.logos) && fixture.props.logos.length === 0);
</script>

<div dir={rtl ? 'rtl' : undefined} lang={rtl ? 'ar' : undefined}>
	<Subject {...fixture.props} />
	{#if empty}
		<p class="px-4 py-12 text-center text-sm/5 text-zinc-500">
			No logos to show, so the strip renders nothing.
		</p>
	{/if}
</div>
