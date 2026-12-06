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
</script>

<div {dir} {lang}>
	<Subject {...fixture.props} />
</div>
