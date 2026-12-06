<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Subject, fixture }: Props = $props();

	/* Fixtures that show the Cookie settings button; the rest render without a callback. */
	const WITH_BUTTON = new Set([
		'default',
		'cookie-button',
		'bar-separators',
		'bakery-checkout',
		'many',
		'rtl'
	]);

	const rtl = $derived(fixture.id === 'rtl');
	const withButton = $derived(WITH_BUTTON.has(fixture.id));

	let presses = $state(0);
	let scene = $state<HTMLElement>();
	let dark = $state(false);

	/* A palette only rewrites the row's own colours; a light ink means it was made for a dark footer. */
	$effect(() => {
		const row = scene?.querySelector<HTMLElement>('.footer-legal-links');
		if (!row) return;
		const ink = getComputedStyle(row).getPropertyValue('--_ink').trim().toLowerCase();
		dark = ink === '#fafafa' || ink === '#ffffff';
	});

	/* Stands in for the consumer's consent manager: it only counts presses. */
	function openCookieSettings() {
		presses += 1;
	}
</script>

<div
	bind:this={scene}
	class={['scene', dark && 'dark']}
	dir={rtl ? 'rtl' : undefined}
	lang={rtl ? 'ar' : undefined}
>
	<div class="bar">
		<Subject
			{...fixture.props}
			onOpenCookieSettings={withButton ? openCookieSettings : undefined}
		/>
	</div>
	{#if withButton}
		<!-- The line is always present, so a press never moves the row. -->
		<p class="demo" dir="ltr" aria-live="polite">
			{presses
				? `Demo: your consent tool would open (${presses}×).`
				: 'Demo: calls your consent tool. Nothing is stored.'}
		</p>
	{/if}
</div>

<style>
	/* Scoped CSS: the preview stylesheet only compiles utilities it finds in the export. */
	.scene {
		padding: 48px 16px;
	}
	/* The bottom bar of a site footer: a hairline above, the page's container and gutters. */
	.bar {
		max-width: 72rem;
		margin: 0 auto;
		padding: 32px 0;
		border-top: 1px solid rgb(0 0 0 / 0.08);
	}
	.dark {
		background: #09090b;
	}
	.dark .bar {
		border-top-color: rgb(255 255 255 / 0.1);
	}
	.dark .demo {
		color: #a1a1aa;
	}
	.demo {
		max-width: 72rem;
		margin: 0 auto;
		font-size: 12px;
		line-height: 16px;
		color: #71717a;
		text-align: center;
	}
	@media (min-width: 640px) {
		.scene {
			padding-inline: 24px;
		}
	}
	@media (min-width: 1024px) {
		.scene {
			padding-inline: 32px;
		}
	}
</style>
