<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Subject, fixture }: Props = $props();

	/* The rtl fixture renders inside a right-to-left, Arabic-language container, as a translated page would. */
	const rtl = $derived(fixture.id === 'rtl');
</script>

<div dir={rtl ? 'rtl' : undefined} lang={rtl ? 'ar' : undefined}>
	<Subject {...fixture.props} />
</div>
