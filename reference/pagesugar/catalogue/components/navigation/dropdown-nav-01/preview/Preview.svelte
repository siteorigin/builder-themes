<script lang="ts">
	import { onMount, tick, type Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Subject, fixture }: Props = $props();

	/*
	 * The nav is shown where it lives: in a site header beside the brand, over the top of the page
	 * it marks. Most fixtures open one group on load, so the panel is what the capture shows.
	 */
	const id = $derived(fixture.id);
	const rtl = $derived(id === 'rtl');
	const clinic = $derived(id === 'clinic');
	const dark = $derived(id === 'dark-header');

	/** Which group button to open on load, counted among the groups only. */
	const openOnLoad: Record<string, number> = {
		default: 0,
		compact: 0,
		'no-overview': 1,
		'long-children': 0,
		edge: 1,
		clinic: 0,
		single: 0,
		rtl: 0,
		'dark-header': 0
	};
	const opens = $derived(openOnLoad[id]);

	let scene = $state<HTMLDivElement>();

	/*
	 * A real page never moves for its navigation. In the fixtures that open a panel on load, the
	 * scene is staged so the page does not sit severed behind it: the introduction starts past the
	 * widest panel's inline end on a wide screen, below the tallest on a tablet. Every group's panel
	 * is measured up front (shown invisibly for one synchronous read), so switching groups never
	 * moves the page; only a resize measures again. Fixtures that start closed are not staged. While
	 * any panel is open the page heading steps back a tone.
	 */
	let expanded = $state(false);
	let panelEnd = $state<number | null>(null);
	let panelBottom = $state<number | null>(null);
	let page = $state<HTMLElement>();

	function measure() {
		if (!scene || !page || opens === undefined) return;
		const box = page.getBoundingClientRect();
		let end = 0;
		let bottom = 0;
		for (const panel of scene.querySelectorAll<HTMLElement>('nav [aria-controls]')) {
			const target = document.getElementById(panel.getAttribute('aria-controls') ?? '');
			if (!target) continue;
			const wasHidden = target.hidden;
			if (wasHidden) {
				target.style.visibility = 'hidden';
				target.hidden = false;
			}
			const p = target.getBoundingClientRect();
			if (wasHidden) {
				target.hidden = true;
				target.style.visibility = '';
			}
			end = Math.max(end, Math.ceil(rtl ? box.right - p.left : p.right - box.left) + 32);
			bottom = Math.max(bottom, Math.ceil(p.bottom - box.top) + 32);
		}
		panelEnd = end || null;
		panelBottom = bottom || null;
	}

	function sync() {
		expanded = Boolean(scene?.querySelector('nav button[aria-expanded="true"]'));
	}

	onMount(() => {
		const observer = new MutationObserver(sync);
		if (scene) observer.observe(scene, { subtree: true, attributeFilter: ['aria-expanded'] });
		const onResize = () => requestAnimationFrame(measure);
		window.addEventListener('resize', onResize);
		if (opens !== undefined) {
			const buttons = scene?.querySelectorAll<HTMLButtonElement>('nav button[aria-expanded]');
			const button = buttons?.[opens];
			if (button && button.getAttribute('aria-expanded') !== 'true') button.click();
		}
		tick().then(() => {
			sync();
			measure();
		});
		return () => {
			observer.disconnect();
			window.removeEventListener('resize', onResize);
		};
	});

	const overviewLabel = $derived(
		rtl
			? (label: string) => `نظرة عامة على ${label}`
			: clinic
				? (label: string) => `All ${label.toLowerCase()}`
				: undefined
	);

	const siteName = $derived(clinic ? 'Harbour Dental' : rtl ? 'هالسيون' : 'Halcyon');

	/* The page under the header agrees with the current link. Plain and specific, no proof. */
	const pages: Record<string, { eyebrow: string; title: string; lede: string }> = {
		'/product/timelines': {
			eyebrow: 'Timelines',
			title: 'Every milestone, and the cards it depends on',
			lede: 'Drag a milestone and the cards linked to it move with it. The timeline reads from the same boards your team already works in.'
		},
		'/resources/api': {
			eyebrow: 'API reference',
			title: 'REST endpoints for boards, cards and timelines',
			lede: 'Authenticate with a workspace token, then read and write the same objects the app uses. Webhooks fire when a card changes column.'
		},
		'/pricing': {
			eyebrow: 'Pricing',
			title: 'Per-seat plans, billed monthly or yearly',
			lede: 'Starter is free for up to three people. Team is $12 per seat per month and Business is $24.'
		},
		'/product/automations': {
			eyebrow: 'Automations',
			title: 'Cards that move when the work does',
			lede: 'Close a pull request and its card moves to Review. Rules run per board and show their history.'
		},
		'/treatments/implants': {
			eyebrow: 'Treatments',
			title: 'Dental implants',
			lede: 'A titanium post and a porcelain crown, fitted over two visits about three months apart. Consultations take forty minutes.'
		}
	};
	const rtlPage = {
		eyebrow: 'الجداول الزمنية',
		title: 'كل مرحلة، والبطاقات التي تعتمد عليها',
		lede: 'اسحب مرحلة وستتحرك البطاقات المرتبطة بها معها. يقرأ الجدول الزمني من اللوحات نفسها التي يعمل عليها فريقك.'
	};
	const pageCopy = $derived(
		rtl ? rtlPage : (pages[String(fixture.props.currentPath ?? '')] ?? null)
	);
</script>

<!-- The shelf at the foot of a panel: one plain line and at most one link, per group. -->
{#snippet footer(group: { id?: string; label: string })}
	{#if group.id === 'product'}
		<p class="shelf">
			Starter is free for up to three people. <a href="/pricing">See&nbsp;pricing</a>
		</p>
	{:else if group.id === 'resources'}
		<p class="shelf">
			Stuck on something? <a href="/community">Ask the community</a>
		</p>
	{:else if clinic && group.label === 'Treatments'}
		<p class="shelf">
			In pain now? Call <a href="tel:+442079460321">020 7946 0321</a> for a same‑day appointment.
		</p>
	{/if}
{/snippet}

<div
	bind:this={scene}
	class={[
		'scene',
		opens !== undefined && 'is-open',
		expanded && 'is-expanded',
		id === 'long-children' && 'is-tall'
	]}
	dir={rtl ? 'rtl' : undefined}
	lang={rtl ? 'ar' : undefined}
>
	<header class={['header', dark && 'is-dark']}>
		<div class={['bar', id === 'edge' && 'is-end']}>
			<!-- Not a link here, so the harness's first-link captures land on the navigation. -->
			<span class="brand">
				<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
					{#if clinic}
						<circle cx="12" cy="12" r="10" fill="currentColor" />
						<path
							d="M8 10.5c0-2 2-3 4-1.5 2-1.5 4-.5 4 1.5 0 3-2 6-4 6s-4-3-4-6z"
							class="mark-cut"
						/>
					{:else}
						<path d="M12 2l9 5.2v9.6L12 22l-9-5.2V7.2z" fill="currentColor" />
						<path d="M12 7l4.5 2.6v4.8L12 17l-4.5-2.6V9.6z" class="mark-cut" />
					{/if}
				</svg>
				<span>{siteName}</span>
			</span>
			<div class="nav-slot">
				<Subject {...fixture.props} {overviewLabel} panelFooter={footer} />
			</div>
		</div>
	</header>

	{#if pageCopy}
		<main
			bind:this={page}
			class={['page', panelEnd !== null && 'is-placed']}
			style:--panel-end={panelEnd === null ? undefined : `${panelEnd}px`}
			style:--panel-bottom={panelBottom === null ? undefined : `${panelBottom}px`}
		>
			<p class="eyebrow">{pageCopy.eyebrow}</p>
			<h1>{pageCopy.title}</h1>
			<p class="lede">{pageCopy.lede}</p>
		</main>
	{/if}
</div>

<style>
	.scene {
		min-height: 20rem;
		color: #18181b;
	}
	/* Room for the open panel below the header, so the preview frame never clips it. */
	.scene.is-open {
		min-height: 34rem;
	}
	.scene.is-tall {
		min-height: 44rem;
	}
	.header {
		border-block-end: 1px solid rgb(0 0 0 / 0.08);
	}
	.bar,
	.page {
		margin-inline: auto;
		max-width: 80rem;
		padding-inline: 1rem;
	}
	@media (min-width: 40rem) {
		.bar,
		.page {
			padding-inline: 1.5rem;
		}
	}
	@media (min-width: 64rem) {
		.bar,
		.page {
			padding-inline: 2rem;
		}
	}
	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		column-gap: 2.5rem;
		row-gap: 0.25rem;
		min-height: 4rem;
		padding-block: 0.75rem;
	}
	.nav-slot {
		min-width: 0;
	}
	/* The edge fixture sets the nav at the end of the bar, where its last panel has to flip. */
	.bar.is-end .nav-slot {
		margin-inline-start: auto;
	}
	.brand {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 1rem;
		font-weight: 600;
		letter-spacing: -0.011em;
	}
	.mark-cut {
		fill: #ffffff;
	}

	/* Dark header band: the nav is retoned through its public variables, nothing else. */
	.header.is-dark {
		background: #09090b;
		color: #fafafa;
		border-block-end-color: rgb(255 255 255 / 0.1);
		--dropdown-nav-accent: #fafafa;
		--dropdown-nav-ink: #fafafa;
		--dropdown-nav-muted: #a1a1aa;
		--dropdown-nav-hairline: rgb(255 255 255 / 0.1);
		--dropdown-nav-surface: #18181b;
		--dropdown-nav-hover: rgb(255 255 255 / 0.07);
	}
	.header.is-dark .mark-cut {
		fill: #09090b;
	}

	.shelf {
		margin: 0;
		text-wrap: pretty;
	}
	.shelf a {
		font-weight: 500;
		color: var(--dropdown-nav-ink, #18181b);
		text-decoration: none;
		border-radius: 2px;
	}
	.shelf a:hover {
		text-decoration: underline;
		text-underline-offset: 2px;
	}
	/* A coarse pointer gets a 45 px hit area; inline padding never moves the sentence around it. */
	@media (pointer: coarse) {
		.shelf a {
			padding-block: 0.9375rem;
			margin-block: -0.9375rem;
		}
	}
	.shelf a:focus-visible {
		outline: 2px solid currentColor;
		outline-offset: 2px;
	}

	.page {
		padding-block: 3rem 4rem;
	}
	.page > * {
		max-width: 40rem;
	}
	/*
	 * With a panel open the page sits behind it. On a phone its lines stay under the sheet; on a wide
	 * screen the introduction starts past the panel's end, so nothing reads as a severed fragment.
	 */
	@media (max-width: 39.99rem) {
		.scene.is-open .page > * {
			max-width: 19.5rem;
		}
	}
	@media (min-width: 40rem) and (max-width: 63.99rem) {
		.page.is-placed {
			padding-block-start: max(3rem, var(--panel-bottom));
		}
	}
	@media (min-width: 64rem) {
		.page.is-placed {
			padding-inline-start: max(2rem, var(--panel-end));
		}
	}
	/* Behind an open panel the page steps back a tone, so the panel stays the first thing read. */
	.scene.is-expanded h1 {
		color: #52525b;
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
	/* 24 px: the page under the header, set a step below the panel it sits behind. */
	h1 {
		margin: 0.5rem 0 0;
		font-size: 1.5rem;
		font-weight: 600;
		line-height: 1.2;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}
	.lede {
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
	:global(.dark) .header {
		border-block-end-color: rgb(255 255 255 / 0.1);
	}
	:global(.dark) .mark-cut {
		fill: #09090b;
	}
	:global(.dark) .shelf a {
		color: var(--dropdown-nav-ink, #fafafa);
	}
	:global(.dark) .scene.is-expanded h1,
	:global(.dark) .lede,
	:global(.dark) .eyebrow {
		color: #a1a1aa;
	}
</style>
