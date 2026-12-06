<script lang="ts">
	import { onMount, type Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Subject, fixture }: Props = $props();

	/*
	 * The navigation is shown where it lives: the second row of a site header, under the brand,
	 * with the top of the page it is marking below it. The overflow fixtures narrow the header
	 * to 700 px, the width the issue names, so More is visible on a wide screen too.
	 */
	const rtl = $derived(fixture.id === 'rtl');
	const lang = $derived(rtl ? 'ar' : fixture.id === 'long-labels' ? 'fr' : undefined);
	const narrow = $derived(['overflow', 'current-overflowed', 'more-open'].includes(fixture.id));

	let scene = $state<HTMLDivElement>();

	/*
	 * more-open shows the disclosure open. More only exists once the row has measured itself
	 * after hydration, so this waits for it, and opens it again if a resize rebuilds the row.
	 */
	onMount(() => {
		if (fixture.id !== 'more-open') return;
		const open = () => {
			const button = scene?.querySelector<HTMLButtonElement>('nav button[aria-expanded]');
			if (button && button.getAttribute('aria-expanded') !== 'true') button.click();
		};
		const observer = new MutationObserver(open);
		if (scene) observer.observe(scene, { childList: true, subtree: true });
		open();
		return () => observer.disconnect();
	});

	const siteName = $derived(
		fixture.id === 'clinic' ? 'Harbour Dental' : rtl ? 'هالسيون' : 'Halcyon'
	);

	/* The page under the header agrees with the current item. Plain and specific, no proof. */
	const pages: Record<string, { eyebrow: string; title: string; lede: string }> = {
		'/features': {
			eyebrow: 'Features',
			title: 'Boards, timelines and docs in one workspace',
			lede: 'Move cards from Backlog to Done and the timeline updates on its own. Specs and meeting notes sit next to the work they describe.'
		},
		'/pricing': {
			eyebrow: 'Pricing',
			title: 'Per-seat plans, billed monthly or yearly',
			lede: 'Starter is free for up to three people. Team is $12 per seat per month and Business is $24.'
		},
		'/community': {
			eyebrow: 'Community',
			title: 'Where Halcyon teams compare notes',
			lede: 'A forum for board templates, planning rituals and questions about the API, read by the people who build Halcyon.'
		},
		'/blog/planning-in-quarters': {
			eyebrow: 'Blog · 14 August 2026',
			title: 'Planning in quarters without a spreadsheet',
			lede: 'Put the quarter’s milestones on one shared timeline, link the cards that depend on each other, and keep the decision notes beside the plan.'
		},
		'/docs': {
			eyebrow: 'Documentation',
			title: 'Guides, API reference and release notes',
			lede: 'Start with the ten-minute setup, then read the reference for the endpoints your integration needs.'
		},
		'/treatments/implants': {
			eyebrow: 'Treatments',
			title: 'Dental implants',
			lede: 'A titanium post and a porcelain crown, fitted over two visits about three months apart. Consultations take forty minutes.'
		},
		'/tarifs': {
			eyebrow: 'Tarifs',
			title: 'Des forfaits par utilisateur, au mois ou à l’année',
			lede: 'Starter est gratuit jusqu’à trois personnes. Team coûte 12 $ par utilisateur et par mois.'
		}
	};
	const rtlPage = {
		eyebrow: 'الأسعار',
		title: 'خطط لكل مستخدم، شهرية أو سنوية',
		lede: 'خطة Starter مجانية لثلاثة أشخاص. خطة Team بسعر 12 دولارًا لكل مستخدم شهريًا.'
	};
	const pageCopy = $derived(
		rtl ? rtlPage : (pages[String(fixture.props.currentPath ?? '')] ?? null)
	);
</script>

<div
	bind:this={scene}
	class={['scene', fixture.id === 'more-open' && 'is-open']}
	dir={rtl ? 'rtl' : undefined}
	{lang}
>
	<header class={['header', narrow && 'is-narrow']}>
		<div class="brand-row">
			<!-- Not a link here, so the harness's first-link captures land on the navigation. -->
			<span class="brand">
				<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
					<path d="M12 2l9 5.2v9.6L12 22l-9-5.2V7.2z" fill="currentColor" />
					<path d="M12 7l4.5 2.6v4.8L12 17l-4.5-2.6V9.6z" class="mark-cut" />
				</svg>
				<span>{siteName}</span>
			</span>
		</div>
		<Subject {...fixture.props} />
	</header>

	{#if pageCopy}
		<main class={['page', narrow && 'is-narrow']}>
			<p class="eyebrow">{pageCopy.eyebrow}</p>
			<h1>{pageCopy.title}</h1>
			<p class="lede">{pageCopy.lede}</p>
		</main>
	{/if}
</div>

<style>
	.scene {
		min-height: 22rem;
		color: #18181b;
	}
	.header,
	.page {
		margin-inline: auto;
		max-width: 80rem;
		padding-inline: 1rem;
	}
	.is-narrow {
		max-width: 700px;
	}
	/* Room for the open panel below the row, so the preview frame never clips it. */
	.scene.is-open {
		min-height: 36rem;
	}
	@media (min-width: 40rem) {
		.header,
		.page {
			padding-inline: 1.5rem;
		}
	}
	@media (min-width: 64rem) {
		.header,
		.page {
			padding-inline: 2rem;
		}
	}
	.brand-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		min-height: 3.5rem;
	}
	.brand {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 1rem;
		font-weight: 600;
		letter-spacing: -0.011em;
		color: inherit;
		text-decoration: none;
	}
	.mark-cut {
		fill: #ffffff;
	}
	.page {
		padding-block: 3rem 4rem;
	}
	.page > * {
		max-width: 40rem;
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
	h1 {
		margin: 0.5rem 0 0;
		font-size: 1.875rem;
		font-weight: 600;
		line-height: 1.2;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}
	.lede {
		/* Under 70 characters a line in every language here; the heading keeps the wider 40rem. */
		max-inline-size: 32rem;
		margin: 1rem 0 0;
		font-size: 1rem;
		line-height: 1.6;
		color: #52525b;
		text-wrap: pretty;
	}
	.scene:dir(rtl) :is(.brand, .eyebrow, h1) {
		letter-spacing: 0;
		text-transform: none;
	}

	:global(.dark) .scene {
		color: #fafafa;
	}
	:global(.dark) .mark-cut {
		fill: #09090b;
	}
	:global(.dark) .lede {
		color: #a1a1aa;
	}
	:global(.dark) .eyebrow {
		color: #a1a1aa;
	}
</style>
