<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Subject, fixture }: Props = $props();

	/* The rtl and cjk fixtures render inside a translated page's direction and language. */
	const dir = $derived(fixture.id === 'rtl' ? 'rtl' : undefined);
	const lang = $derived(fixture.id === 'rtl' ? 'ar' : fixture.id === 'cjk' ? 'ja' : undefined);
</script>

<div class="scene">
	<div class="subject" {dir} {lang}>
		<Subject {...fixture.props} />
	</div>
	<p class="illustrative" lang="en" dir="ltr">
		Illustrative quote: the people and companies are invented.
	</p>
</div>

<style>
	/* Scoped CSS so the scene does not depend on the preview stylesheet scanning this file. */
	.scene {
		display: flex;
		width: 100%;
		flex-direction: column;
		align-items: center;
		gap: 2rem;
	}
	.subject {
		display: flex;
		width: 100%;
		justify-content: center;
	}
	.illustrative {
		margin: 0;
		font-size: 0.75rem;
		line-height: 1rem;
		color: #71717a;
	}
</style>
