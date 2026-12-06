<script lang="ts">
	import { onMount, type Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Bar, fixture }: Props = $props();

	const rtl = $derived(fixture.id === 'rtl');
	const bakery = $derived(fixture.id === 'bakery');
	const messageId = $derived(String(fixture.props.id ?? ''));
	const storageKey = $derived(`announcement-bar:dismissed:${messageId}`);

	/** Remounts the bar after "Show again" so the demonstration can be repeated. */
	let round = $state(0);
	let dismissed = $state(false);

	onMount(() => {
		try {
			dismissed = Boolean(localStorage.getItem(storageKey));
		} catch {
			dismissed = false;
		}
	});

	function showAgain() {
		try {
			localStorage.removeItem(storageKey);
		} catch {
			// Nothing stored.
		}
		dismissed = false;
		round += 1;
	}

	/*
	 * The page under the bar is the illustrative site's own header and first section, so the
	 * bar is seen where it lives: above the header, full width, quieter than the page's title.
	 */
	const site = $derived(
		rtl
			? {
					brand: 'Halcyon',
					links: ['מוצר', 'תמחור', 'תיעוד'],
					cta: 'להתחיל',
					eyebrow: 'Halcyon 3',
					title: 'סביבת עבודה אחת לכל הצוות',
					lede: 'לוחות, צירי זמן ומסמכים משותפים לצוותים של שניים עד מאתיים איש.'
				}
			: bakery
				? {
						brand: 'Harbour Street Bakery',
						links: ['Menu', 'Cakes', 'Visit'],
						cta: 'Order ahead',
						eyebrow: 'Open daily from 7:00',
						title: 'Bread baked through the night, on Harbour Street since 2009',
						lede: 'Sourdough, rye and seeded loaves every morning, and cakes to order with three days’ notice.'
					}
				: {
						brand: 'Halcyon',
						links: ['Product', 'Pricing', 'Docs'],
						cta: 'Get started',
						eyebrow: 'Halcyon 3',
						title: 'One workspace for the whole team',
						lede: 'Boards, timelines and shared docs for teams of two to two hundred.'
					}
	);
</script>

{#snippet shield()}
	<svg
		class="shield"
		viewBox="0 0 16 16"
		fill="none"
		stroke="currentColor"
		stroke-width="1.75"
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"
		><path d="M8 1.75 2.75 3.75v4c0 3 2.25 5.25 5.25 6.5 3-1.25 5.25-3.5 5.25-6.5v-4Z" /><path
			d="m5.75 8 1.5 1.5 3-3"
		/></svg
	>
{/snippet}

<div class="scene" dir={rtl ? 'rtl' : undefined} lang={rtl ? 'he' : undefined}>
	{#key round}
		<Bar
			{...fixture.props}
			leading={fixture.id === 'leading-icon' ? shield : undefined}
			onDismiss={() => {
				dismissed = true;
			}}
		/>
	{/key}

	<header class="header">
		<div class="inner">
			<a class="brand" href="/">{site.brand}</a>
			<nav class="links" aria-label={rtl ? 'ראשי' : 'Main'}>
				{#each site.links as item (item)}
					<a href="/">{item}</a>
				{/each}
			</nav>
			<a class="cta" href="/">{site.cta}</a>
		</div>
	</header>

	<main class="page">
		<div class="inner">
			<p class="eyebrow">{site.eyebrow}</p>
			<h1 class="title">{site.title}</h1>
			<p class="lede">{site.lede}</p>
			{#if fixture.id === 'expired'}
				<p class="note">
					This announcement expired on 1 January 2026 and the request time is 17 September 2026, so
					the server rendered no bar.
				</p>
			{:else if dismissed}
				<p class="note">
					Demonstration: the announcement is dismissed in this browser and stays hidden on reload.
					<button type="button" onclick={showAgain}>Show it again</button>
				</p>
			{/if}
		</div>
	</main>
</div>

<style>
	.scene {
		min-height: 100%;
		background: #fff;
		color: #18181b;
	}

	.shield {
		width: 1rem;
		height: 1rem;
	}

	.inner {
		max-width: 80rem;
		margin-inline: auto;
		padding-inline: 1rem;
	}

	@media (min-width: 40rem) {
		.inner {
			padding-inline: 1.5rem;
		}
	}

	@media (min-width: 64rem) {
		.inner {
			padding-inline: 2rem;
		}
	}

	.header {
		border-bottom: 1px solid rgb(0 0 0 / 0.08);
	}

	.header .inner {
		display: flex;
		align-items: center;
		gap: 2rem;
		height: 4rem;
	}

	.brand {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		font-size: 0.9375rem;
		font-weight: 600;
		letter-spacing: -0.011em;
		color: #09090b;
		text-decoration: none;
		white-space: nowrap;
	}

	.links {
		display: none;
		gap: 1.5rem;
		margin-inline-start: auto;
	}

	.links a {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		font-size: 0.875rem;
		font-weight: 500;
		color: #52525b;
		text-decoration: none;
	}

	.cta {
		margin-inline-start: auto;
		display: inline-flex;
		align-items: center;
		height: 2.75rem;
		padding-inline: 1rem;
		border-radius: 0.5rem;
		background: #18181b;
		color: #fafafa;
		font-size: 0.875rem;
		font-weight: 500;
		text-decoration: none;
		white-space: nowrap;
	}

	@media (min-width: 48rem) {
		.links {
			display: flex;
		}

		.cta {
			margin-inline-start: 0;
		}
	}

	.page .inner {
		padding-block: 4rem 6rem;
	}

	@media (min-width: 64rem) {
		.page .inner {
			padding-block: 6rem 8rem;
		}
	}

	.eyebrow {
		margin: 0;
		font-size: 0.75rem;
		font-weight: 500;
		line-height: 1;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: #71717a;
	}

	.title {
		max-width: 20em;
		margin: 0.5rem 0 0;
		font-size: 2.25rem;
		font-weight: 600;
		line-height: 1.1;
		letter-spacing: -0.022em;
		text-wrap: balance;
		color: #09090b;
	}

	@media (min-width: 48rem) {
		.title {
			font-size: 3rem;
		}
	}

	.lede {
		max-width: 32em;
		margin: 1rem 0 0;
		font-size: 1.125rem;
		line-height: 1.5;
		text-wrap: pretty;
		color: #52525b;
	}

	.note {
		max-width: 36em;
		margin: 2rem 0 0;
		padding-top: 1rem;
		border-top: 1px solid rgb(0 0 0 / 0.08);
		font-size: 0.8125rem;
		line-height: 1.35;
		color: #71717a;
	}

	.note button {
		margin-inline-start: 0.25rem;
		padding: 0;
		border: 0;
		background: none;
		font: inherit;
		font-weight: 500;
		color: #18181b;
		text-decoration: underline;
		text-underline-offset: 3px;
		cursor: pointer;
	}

	.scene:dir(rtl) .eyebrow,
	.scene:dir(rtl) .title,
	.scene:dir(rtl) .brand {
		letter-spacing: 0;
	}

	.scene:dir(rtl) .eyebrow {
		text-transform: none;
	}
</style>
