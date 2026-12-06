<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { props: Record<string, unknown> };
	}

	let { component: Subject, fixture }: Props = $props();

	/* Fixtures carry dir and lang for the right-to-left case; everything else is a prop. */
	const scene = $derived.by(() => {
		const { dir, lang, ...props } = fixture.props;
		return {
			dir: dir === 'rtl' ? ('rtl' as const) : undefined,
			lang: typeof lang === 'string' ? lang : undefined,
			props
		};
	});
</script>

<div class="qr-preview" dir={scene.dir} lang={scene.lang}>
	<Subject {...scene.props} />
</div>

<style>
	.qr-preview {
		inline-size: min(100%, 34rem);
	}
</style>
