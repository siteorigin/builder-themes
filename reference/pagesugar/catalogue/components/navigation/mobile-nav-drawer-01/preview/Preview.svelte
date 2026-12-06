<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Subject, fixture }: Props = $props();

	// The fixture decides whether the scene starts with the drawer open; the scene then owns it.
	// svelte-ignore state_referenced_locally
	let open = $state(Boolean(fixture.props.open));

	const rtl = $derived(fixture.id === 'rtl');
	const german = $derived(fixture.id === 'long-labels');
	const pool = $derived(fixture.id === 'community-pool');
	/* The documentation fixture has no brand, so its panel header shows the title instead. */
	const withBrand = $derived(fixture.id !== 'many-links');

	interface Scene {
		brand: string;
		eyebrow: string;
		title: string;
		lede: string;
	}
	/* The page behind the drawer is the page its current link names, so the two agree. */
	const scenes: Record<string, Scene> = {
		home: {
			brand: 'Halcyon',
			eyebrow: 'Halcyon 3',
			title: 'Boards, timelines and docs in one workspace',
			lede: 'Plan the quarter on a board, see it on a timeline and write the spec beside the work. Free for up to three people.'
		},
		features: {
			brand: 'Halcyon',
			eyebrow: 'Features',
			title: 'Plan, track and write in one workspace',
			lede: 'Boards, timelines and shared docs with one set of permissions. Move a card from Backlog to Done and the timeline follows.'
		},
		integrations: {
			brand: 'Halcyon',
			eyebrow: 'Integrations',
			title: 'Connect the tools your team already uses',
			lede: 'Slack posts a summary of each board every Friday, GitHub links pull requests to cards, and Google Calendar shows every due date.'
		},
		halcyon: {
			brand: 'Halcyon',
			eyebrow: 'Pricing',
			title: 'Per-seat plans, billed monthly or yearly',
			lede: 'Starter is free for up to three people. Team is $12 per seat per month and Business is $24, with guests free on every plan.'
		},
		docs: {
			brand: 'Halcyon',
			eyebrow: 'Documentation',
			title: 'Timelines',
			lede: 'A timeline shows every board on one calendar. Drag a bar to move a deadline, or link two cards so the later one moves with the first.'
		},
		pool: {
			brand: 'Northgate Pool',
			eyebrow: 'Swimming lessons',
			title: 'Lessons for every age, from first splash to lengths',
			lede: 'Ten-week courses start on 6 January. Stage 1 to 7 run on weekday afternoons; adult beginners swim on Tuesday and Thursday evenings.'
		},
		de: {
			brand: 'Halcyon',
			eyebrow: 'Preise',
			title: 'Preise pro Platz, monatlich oder jährlich abgerechnet',
			lede: 'Starter ist für bis zu drei Personen kostenlos. Team kostet 12 € pro Platz und Monat, Business 24 €.'
		},
		ar: {
			brand: 'Halcyon',
			eyebrow: 'الأسعار',
			title: 'خطط لكل مقعد، بفوترة شهرية أو سنوية',
			lede: 'خطة Starter مجانية حتى ثلاثة أشخاص. خطة Team بسعر 12 دولاراً لكل مقعد شهرياً، وBusiness بسعر 24 دولاراً.'
		}
	};
	const byPath: Record<string, string> = {
		'/features': 'features',
		'/integrations': 'integrations',
		'/pricing': 'halcyon',
		'/docs/timelines': 'docs'
	};
	const scene = $derived(
		scenes[
			rtl
				? 'ar'
				: german
					? 'de'
					: pool
						? 'pool'
						: (byPath[String(fixture.props.currentPath ?? '')] ?? 'home')
		]
	);

	/* A stand-in for the mobile navigation accordion, which the content snippet would hold. */
	const groups = [
		{
			label: 'Product',
			links: [
				{ label: 'Features', href: '/features' },
				{ label: 'Integrations', href: '/integrations' },
				{ label: 'Security', href: '/security' },
				{ label: 'Changelog', href: '/changelog' }
			]
		},
		{
			label: 'Resources',
			links: [
				{ label: 'Docs', href: '/docs' },
				{ label: 'Guides', href: '/guides' },
				{ label: 'API reference', href: '/api' }
			]
		},
		{
			label: 'Company',
			links: [
				{ label: 'About', href: '/about' },
				{ label: 'Contact', href: '/contact' }
			]
		}
	];
</script>

{#snippet mark()}
	{#if pool}
		<svg class="mark" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
			<rect x="2" y="2" width="20" height="20" rx="6" fill="currentColor" />
			<path
				d="M6 11c2-1.5 4 1.5 6 0s4 1.5 6 0M6 15c2-1.5 4 1.5 6 0s4 1.5 6 0"
				stroke="var(--_surface, #fff)"
				stroke-width="1.5"
				stroke-linecap="round"
				fill="none"
			/>
		</svg>
	{:else}
		<svg class="mark" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
			<path d="M12 2l9 5.2v9.6L12 22l-9-5.2V7.2z" fill="currentColor" />
			<path d="M12 7l4.5 2.6v4.8L12 17l-4.5-2.6V9.6z" fill="var(--_surface, #fff)" />
		</svg>
	{/if}
	<span class="brand-name">{scene.brand}</span>
{/snippet}

{#snippet brand()}
	<a href="/" class="brand">{@render mark()}</a>
{/snippet}

{#snippet content({ close }: { close: () => void })}
	<div class="groups">
		{#each groups as group, index (group.label)}
			<details open={index === 0}>
				<summary>
					<span>{group.label}</span>
					<svg viewBox="0 0 20 20" width="20" height="20" fill="none" aria-hidden="true">
						<path
							d="M5 7.5l5 5 5-5"
							stroke="currentColor"
							stroke-width="1.5"
							stroke-linecap="round"
							stroke-linejoin="round"
						/>
					</svg>
				</summary>
				<ul role="list">
					{#each group.links as link (link.href)}
						{@const current = link.href === fixture.props.currentPath}
						<li>
							<a href={link.href} aria-current={current ? 'page' : undefined} onclick={close}>
								{link.label}
							</a>
						</li>
					{/each}
				</ul>
			</details>
		{/each}
	</div>
{/snippet}

<div class="scene" dir={rtl ? 'rtl' : undefined} lang={rtl ? 'ar' : german ? 'de' : undefined}>
	<header class="bar">
		<a href="/" class="brand">{@render mark()}</a>
		<Subject
			{...fixture.props}
			bind:open
			brand={withBrand ? brand : undefined}
			content={fixture.id === 'nested' ? content : undefined}
		/>
	</header>
	<main class="page">
		<p class="eyebrow">{scene.eyebrow}</p>
		<h1>{scene.title}</h1>
		<p class="lede">{scene.lede}</p>
	</main>
</div>

<style>
	/* The scene is one phone-or-desktop viewport of the site the drawer belongs to. */
	.scene {
		display: flex;
		flex-direction: column;
		height: 100dvh;
		min-height: 560px;
		overflow: hidden;
		background: #fff;
		color: #18181b;
	}
	.bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		min-height: 4rem;
		padding-inline: 1rem;
		border-block-end: 1px solid rgb(0 0 0 / 0.08);
	}
	.brand {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		min-height: 2.75rem;
		color: inherit;
		text-decoration: none;
		font-size: 1.125rem;
		font-weight: 600;
		letter-spacing: -0.015em;
		border-radius: 0.5rem;
	}
	.brand {
		transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	.brand:hover {
		color: var(--_muted, #52525b);
	}
	.brand:focus-visible {
		outline: 2px solid currentColor;
		outline-offset: 2px;
	}
	.mark {
		flex-shrink: 0;
	}
	.brand-name {
		white-space: nowrap;
	}
	.page {
		width: 100%;
		max-width: 72rem;
		margin-inline: auto;
		padding: 4rem 1rem;
	}
	.eyebrow {
		font-size: 0.75rem;
		line-height: 1;
		font-weight: 500;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: #52525b;
	}
	h1 {
		margin-top: 0.5rem;
		max-width: 40rem;
		font-size: 2.25rem;
		line-height: 1.15;
		font-weight: 600;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}
	.lede {
		margin-top: 1rem;
		max-width: 36rem;
		font-size: 1.125rem;
		line-height: 1.6;
		color: #52525b;
		text-wrap: pretty;
	}
	.scene:dir(rtl) :is(.brand, .eyebrow, h1) {
		letter-spacing: 0;
	}
	@media (min-width: 640px) {
		.bar,
		.page {
			padding-inline: 1.5rem;
		}
		.page {
			padding-block: 6rem;
		}
	}

	/* The stand-in accordion: group rows at the drawer's row size, links one step smaller. */
	.groups {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}
	summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		min-height: 3rem;
		padding: 0.5rem;
		border-radius: 0.5rem;
		font-size: 1.25rem;
		line-height: 1.75rem;
		font-weight: 500;
		letter-spacing: -0.015em;
		color: var(--_ink, #18181b);
		cursor: pointer;
		list-style: none;
		transition: background-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	summary::-webkit-details-marker {
		display: none;
	}
	summary:hover {
		background: var(--_fill);
	}
	summary:focus-visible,
	details a:focus-visible {
		outline: 2px solid var(--_accent, #18181b);
		outline-offset: 2px;
	}
	details[open] summary svg {
		rotate: 180deg;
	}
	details ul {
		display: flex;
		flex-direction: column;
		padding-block-end: 0.5rem;
	}
	details a {
		display: flex;
		align-items: center;
		min-height: 2.75rem;
		padding: 0.5rem;
		border-radius: 0.5rem;
		font-size: 1rem;
		line-height: 1.5rem;
		color: var(--_muted, #52525b);
		text-decoration: none;
		transition:
			background-color 150ms cubic-bezier(0.2, 0, 0, 1),
			color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	details a:hover {
		background: var(--_fill);
		color: var(--_ink, #18181b);
	}
	details a[aria-current='page'] {
		background: var(--_fill-current);
		color: var(--_ink, #18181b);
		font-weight: 600;
	}
	summary:active,
	details a:active {
		background: var(--_fill-pressed);
		transition-duration: 80ms;
	}
</style>
