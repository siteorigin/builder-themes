<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Subject, fixture }: Props = $props();

	const rtl = $derived(fixture.id === 'rtl');
	/* Halcyon fixtures pass the brand as a logo snippet, the mark beside the name; the rest use text. */
	const withMark = $derived(
		['default', 'many-links', 'no-legal', 'legal-only', 'brand-only'].includes(fixture.id)
	);

	/*
	 * The last lines of the page the footer closes, so the band is seen where it is used. Set a
	 * step below the footer's brand so the footer, not the page, is what the eye lands on.
	 */
	const tails: Record<string, { title: string; body: string }> = {
		default: {
			title: 'Plan next quarter on one board',
			body: 'Starter is free for up to three people. Team is $12 per seat per month, billed monthly or yearly.'
		},
		centered: {
			title: 'Taking on residential work for spring 2027',
			body: 'Extensions, loft conversions and new houses within an hour of Bristol. Write to us with your site and a rough budget.'
		},
		clinic: {
			title: 'New patients welcome',
			body: 'Check-ups from £45. Evening appointments on Tuesdays and Thursdays until 8 pm.'
		}
	};
	const tail = $derived(tails[fixture.id]);
</script>

{#snippet halcyon()}
	<span class="brand">
		<svg class="mark" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
			<path
				d="M12 2l9 5.2v9.6L12 22l-9-5.2V7.2zM12 7l-4.5 2.6v4.8L12 17l4.5-2.6V9.6z"
				fill="currentColor"
				fill-rule="evenodd"
			/>
		</svg>
		<span>Halcyon</span>
	</span>
{/snippet}

<div class="scene" dir={rtl ? 'rtl' : undefined} lang={rtl ? 'he' : undefined}>
	{#if tail}
		<div class="tail">
			<div class="tail-inner">
				<p class="tail-title">{tail.title}</p>
				<p class="tail-body">{tail.body}</p>
			</div>
		</div>
	{/if}
	<Subject {...fixture.props} brand={withMark ? halcyon : fixture.props.brand} />
</div>

<style>
	/* Scoped CSS: the preview stylesheet does not scan this file for utilities. */
	.tail {
		padding: 64px 16px 48px;
	}
	.tail-inner {
		max-width: 72rem;
		margin-inline: auto;
	}
	.tail-title {
		margin: 0;
		font-size: 16px;
		line-height: 1.5;
		font-weight: 600;
		letter-spacing: -0.011em;
		color: #18181b;
		text-wrap: balance;
	}
	.tail-body {
		margin: 8px 0 0;
		max-width: 30em;
		font-size: 14px;
		line-height: 1.5;
		color: #52525b;
		text-wrap: pretty;
	}
	@media (min-width: 640px) {
		.tail {
			padding-inline: 24px;
		}
	}
	@media (min-width: 1024px) {
		.tail {
			padding-inline: 32px;
		}
	}
	.brand {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		font-size: 18px;
		line-height: 28px;
		font-weight: 600;
		letter-spacing: -0.015em;
	}
	.mark {
		/* One even-odd path, so the cut shows whatever surface the band has. */
		flex: none;
	}
</style>
