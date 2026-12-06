<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: ChoiceCards, fixture }: Props = $props();

	/* The consumer's page owns direction; the preview sets it only for the RTL fixture. */
	const rtl = $derived(fixture.id === 'rtl');
	/* The column a checkout or onboarding step would give the group, by its column count. */
	const width = $derived(
		({ 1: '36rem', 2: '46rem', 3: '60rem', 4: '72rem' } as Record<number, string>)[
			(fixture.props.columns as number | undefined) ?? 3
		] ?? '60rem'
	);
</script>

<div
	class="stage"
	style:max-width={width}
	dir={rtl ? 'rtl' : undefined}
	lang={rtl ? 'ar' : undefined}
>
	<ChoiceCards {...fixture.props} />
</div>

<style>
	/* Scoped CSS: the preview stylesheet scans only the exported source, not this wrapper. */
	.stage {
		width: 100%;
		margin-inline: auto;
		text-align: start;
	}
</style>
