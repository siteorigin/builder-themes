<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Subject, fixture }: Props = $props();

	/* Translated fixtures render inside a container in that language, as a translated page would. */
	const lang = $derived(fixture.id === 'rtl' ? 'ar' : undefined);
	const empty = $derived(((fixture.props.stats as unknown[] | undefined) ?? []).length === 0);

	/* The intro is a snippet, which JSON fixtures cannot carry, so the preview supplies one. */
	const introLinks: Record<string, { label: string; href: string }> = {
		split: { label: 'Read the 2025 annual report', href: '#annual-report' }
	};
	const link = $derived(introLinks[fixture.id]);
</script>

{#snippet intro()}
	<a class="more" href={link.href}>
		{link.label}&#8288;<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"
			><path
				d="M3 8h9.5M9 4.5 12.5 8 9 11.5"
				stroke="currentColor"
				stroke-width="1.75"
				stroke-linecap="round"
				stroke-linejoin="round"
			/></svg
		>
	</a>
{/snippet}

<div dir={lang === 'ar' ? 'rtl' : undefined} {lang}>
	{#if empty}
		<p class="demo-label">Demonstration: with no figures the component renders nothing.</p>
	{:else}
		<p class="demo-label">Illustrative figures, written for this preview</p>
	{/if}
	<Subject {...fixture.props} intro={link ? intro : undefined} />
</div>

<style>
	/* Scoped CSS: the preview stylesheet does not scan this file for utilities. */
	.demo-label {
		margin: 0 auto;
		max-width: calc(72rem + 32px);
		padding: 16px 16px 0;
		font-size: 12px;
		line-height: 16px;
		color: #52525b;
	}
	/* The label shares the section's gutters so it starts on the same edge as the title. */
	@media (min-width: 40rem) {
		.demo-label {
			padding-inline: 24px;
			max-width: calc(72rem + 48px);
		}
	}
	@media (min-width: 64rem) {
		.demo-label {
			padding-inline: 32px;
			max-width: calc(72rem + 64px);
		}
	}
	.more {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		min-height: 44px;
		/* Padding for a balanced focus ring, pulled back so the label keeps the section's edge. */
		margin-inline: -8px;
		padding-inline: 8px;
		border-radius: 6px;
		font-size: 15px;
		font-weight: 500;
		color: #18181b;
		text-decoration: none;
		transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	.more svg {
		width: 16px;
		height: 16px;
		flex-shrink: 0;
		transition: transform 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	.more:hover {
		text-decoration: underline;
		text-underline-offset: 4px;
	}
	.more:hover svg {
		transform: translateX(2px);
	}
	.more:dir(rtl) svg {
		scale: -1 1;
	}
	.more:dir(rtl):hover svg {
		transform: translateX(-2px);
	}
	.more:focus-visible {
		outline: 2px solid #18181b;
		outline-offset: 2px;
	}
	@media (prefers-reduced-motion: reduce) {
		.more:hover svg,
		.more:dir(rtl):hover svg {
			transform: none;
		}
	}
</style>
