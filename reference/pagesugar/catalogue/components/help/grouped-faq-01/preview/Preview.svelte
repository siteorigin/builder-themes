<script lang="ts">
	import { onDestroy, type Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Subject, fixture }: Props = $props();

	/* The consumer's page owns direction; the preview sets it only for the RTL fixture. */
	const rtl = $derived(fixture.id === 'rtl');
	const clinic = $derived(fixture.id === 'clinic');

	/*
	 * A 64 px sticky site header, as on a real help page, so a topic link can be seen to land
	 * its group below the header rather than under it.
	 */
	const site = $derived(
		rtl
			? { name: 'Halcyon', section: 'مركز المساعدة' }
			: clinic
				? { name: 'Harbour Street Dental', section: 'Patients' }
				: { name: 'Halcyon', section: 'Help centre' }
	);

	/*
	 * The preview canvas blocks every link so a preview never navigates away. A topic link only
	 * moves within this document, as it would on the consumer's page, so the scene lets such a
	 * link through. It registers while the scene's script runs, before the canvas mounts and
	 * adds its own capture listener, so it is the first to see the click.
	 */
	const letInPageLinksThrough = (event: MouseEvent) => {
		const link = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
		const id = link ? decodeURIComponent(link.getAttribute('href')!.slice(1)) : '';
		if (id && document.getElementById(id)) event.stopImmediatePropagation();
	};
	if (typeof window !== 'undefined') {
		window.addEventListener('click', letInPageLinksThrough, true);
		onDestroy(() => window.removeEventListener('click', letInPageLinksThrough, true));
	}

	const closing = $derived(
		fixture.id === 'default' || fixture.id === 'top-nav'
			? {
					text: 'Still stuck? Message the support team from Help in Settings, or',
					link: 'email support@halcyon.example',
					href: 'mailto:support@halcyon.example'
				}
			: clinic
				? {
						text: 'Not answered here? Call the front desk on 01632 960 418, or',
						link: 'email reception',
						href: 'mailto:reception@harbourstreet.example'
					}
				: null
	);
</script>

<div dir={rtl ? 'rtl' : undefined} lang={rtl ? 'ar' : undefined} class="scene">
	<header class="site">
		<span class="site__name">{site.name}</span>
		<span class="site__section">{site.section}</span>
	</header>

	{#if closing}
		<Subject {...fixture.props}>
			{#snippet footer()}
				{closing.text}
				<a class="closing-link" href={closing.href}>{closing.link}</a>.
			{/snippet}
		</Subject>
	{:else}
		<Subject {...fixture.props} />
	{/if}
</div>

<style>
	.scene {
		background: #fff;
	}

	/* A plain 64 px sticky site header, opaque so nothing reads through it. */
	.site {
		position: sticky;
		top: 0;
		z-index: 10;
		display: flex;
		align-items: center;
		gap: 12px;
		height: 64px;
		padding-inline: 16px;
		border-bottom: 1px solid rgb(0 0 0 / 0.1);
		background: #fff;
	}

	@media (min-width: 640px) {
		.site {
			padding-inline: 24px;
		}
	}

	@media (min-width: 1024px) {
		.site {
			padding-inline: 32px;
		}
	}

	.site__name {
		font-size: 15px;
		font-weight: 600;
		color: #09090b;
	}

	.site__section {
		font-size: 14px;
		color: #71717a;
	}

	.closing-link {
		font-weight: 500;
		color: #09090b;
		text-decoration: underline;
		text-decoration-color: rgb(0 0 0 / 0.2);
		text-underline-offset: 4px;
		white-space: nowrap;
		transition: text-decoration-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}

	.closing-link:hover {
		text-decoration-color: currentColor;
	}

	.closing-link:focus-visible {
		outline: 2px solid #09090b;
		outline-offset: 2px;
		border-radius: 2px;
	}
</style>
