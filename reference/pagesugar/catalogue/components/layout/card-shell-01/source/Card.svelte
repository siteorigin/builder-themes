<script module lang="ts">
	import type { Snippet } from 'svelte';

	/** Surface style: a hairline on the page surface, the one featured elevation, or a raised fill. */
	export type CardVariant = 'outline' | 'elevated' | 'muted';
	/** Internal spacing: 16, 24 or 32 px around the header, body and footer. */
	export type CardPadding = 'sm' | 'md' | 'lg';
	/**
	 * Renders the card's title. With `href` set it is the card's one link, stretched over the whole
	 * card; without it the label is plain text. Call it inside your own heading.
	 */
	export type CardTitleLink = Snippet<[label: string]>;
</script>

<script lang="ts">
	interface Props {
		/** Body content. */
		children: Snippet;
		/** Image, video or illustration, framed at the top of the card. */
		media?: Snippet;
		/** Title area. Receives `link`: render the title with `{@render link('Title')}` inside your heading. */
		header?: Snippet<[link: CardTitleLink]>;
		/** Actions or metadata, pinned to the bottom of the card. */
		footer?: Snippet;
		variant?: CardVariant;
		padding?: CardPadding;
		/** Makes the title a link whose hit area covers the card. */
		href?: string;
		/** Root element: an article on its own, an li inside your list. */
		as?: 'article' | 'div' | 'li';
		/** CSS aspect-ratio for the media frame, e.g. "16 / 10", "1 / 1" or "auto". */
		mediaAspect?: string;
	}

	let {
		children,
		media,
		header,
		footer,
		variant = 'outline',
		padding = 'md',
		href,
		as = 'article',
		mediaAspect = '16 / 10'
	}: Props = $props();

	const variants: Record<CardVariant, string> = {
		outline: 'card-shell--outline',
		elevated: 'card-shell--elevated',
		muted: 'card-shell--muted'
	};
	/*
	 * The modifier steps the header's default heading size. The same padding spaces the media from
	 * the title, so the plate and text read as one card.
	 */
	const paddings: Record<CardPadding, string> = {
		sm: 'card-shell--pad-sm',
		md: 'card-shell--pad-md',
		lg: 'card-shell--pad-lg'
	};
	const contentPaddings: Record<CardPadding, string> = { sm: 'p-4', md: 'p-6', lg: 'p-8' };
</script>

{#snippet titleLink(label: string)}
	{#if href}
		<a
			{href}
			class="card-shell__link text-inherit underline decoration-transparent decoration-1 underline-offset-3 hover:decoration-(--_underline-hover)"
			>{label}</a
		>
	{:else}
		{label}
	{/if}
{/snippet}

<svelte:element
	this={as}
	class={[
		'card-shell relative isolate flex h-full min-w-0 flex-col rounded-(--_radius) text-start text-sm/5.5 text-(--_muted)',
		variants[variant],
		paddings[padding],
		href && 'card-shell--linked'
	]}
>
	{#if media}
		<!--
			The media sits on an 8 px plate inside the card rather than bleeding to its edge, so its
			corners share the card's centre: inner radius = card radius - 8 px, never below 2 px.
		-->
		<div class="card-shell__media px-2 pt-2">
			<div
				class="card-shell__frame relative aspect-(--_aspect) overflow-hidden rounded-(--_radius-inner) bg-(--_raised)"
				style:--_aspect={mediaAspect}
			>
				{@render media()}
			</div>
		</div>
	{/if}

	<div class={['card-shell__content flex min-w-0 flex-1 flex-col', contentPaddings[padding]]}>
		{#if header}
			<div class="card-shell__header flex min-w-0 flex-col gap-2 break-words">
				{@render header(titleLink)}
			</div>
		{/if}

		<div class={['card-shell__body min-w-0 break-words *:not-first:mt-3', header && 'mt-3']}>
			{@render children()}
		</div>

		{#if footer}
			<!--
				mt-auto pins the footer to the bottom, so footers line up across a row of cards. Footer
				metadata sits on the tertiary tone; on the muted fill it keeps the body tone for 4.5:1.
			-->
			<div
				class={[
					'card-shell__footer mt-auto flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 pt-6 text-[13px]/[1.35] tabular-nums',
					variant === 'muted' ? 'text-(--_muted)' : 'text-(--_meta)'
				]}
			>
				{@render footer()}
			</div>
		{/if}
	</div>
</svelte:element>

<style>
	/* Public tokens: set --card-shell-* on the card or any ancestor to retone it. */
	.card-shell {
		--_accent: var(--card-shell-accent, #18181b);
		--_on-accent: var(--card-shell-on-accent, #ffffff);
		--_ink: var(--card-shell-ink, #18181b);
		--_muted: var(--card-shell-muted, #52525b);
		--_hairline: var(--card-shell-hairline, rgb(0 0 0 / 0.08));
		--_surface: var(--card-shell-surface, #ffffff);
		--_raised: var(--card-shell-raised, #f4f4f5);
		--_meta: var(--card-shell-meta, #71717a);
		--_radius: var(--card-shell-radius, 16px);

		/* Formulas, read by utilities in the markup. */
		--_radius-inner: max(2px, calc(var(--_radius) - 8px));
		--_underline-hover: color-mix(in oklab, var(--_ink) 40%, transparent);

		/* The surface and its transition sit with the linked-card hover and press rules below. */
		background-color: var(--_surface);
		transition-property: box-shadow, background-color, transform;
		transition-duration: 150ms;
		transition-timing-function: cubic-bezier(0.2, 0, 0, 1);
	}

	/* Surfaces. Only one card in a group should be elevated: it is the featured one. */
	.card-shell--outline {
		box-shadow: 0 0 0 1px var(--_hairline);
	}
	.card-shell--elevated {
		box-shadow:
			0 0 0 1px var(--_hairline),
			0 1px 2px rgb(0 0 0 / 0.05),
			0 12px 40px rgb(0 0 0 / 0.08);
	}
	.card-shell--muted {
		background-color: var(--_raised);
	}

	/* Whatever the media snippet renders fills the frame: content the card does not render, so CSS. */
	.card-shell__frame > :global(*) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	/* A hairline drawn over the media, so a pale image still has an edge against the card. */
	.card-shell__frame::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: inherit;
		box-shadow: inset 0 0 0 1px var(--_hairline);
		pointer-events: none;
	}

	/*
	 * Overridable defaults sit in the components layer, so any Tailwind utility you put on your own
	 * markup (text size, margin, position, z-index) wins over them.
	 */
	@layer components {
		/* Defaults for plain markup in the header; they live in a layer below utilities. */
		.card-shell__header :global(:where(h1, h2, h3, h4, h5, h6)) {
			margin: 0;
			font-size: 1.125rem;
			line-height: 1.3;
			font-weight: 600;
			letter-spacing: -0.015em;
			color: var(--_ink);
			text-wrap: balance;
		}
		.card-shell--pad-sm .card-shell__header :global(:where(h1, h2, h3, h4, h5, h6)) {
			font-size: 1rem;
			line-height: 1.35;
			letter-spacing: -0.011em;
		}
		.card-shell--pad-lg .card-shell__header :global(:where(h1, h2, h3, h4, h5, h6)) {
			font-size: 1.25rem;
			line-height: 1.3;
			letter-spacing: -0.015em;
		}
		/* A p in the header is the eyebrow: small, uppercase, tracked, one tone below the body. */
		.card-shell__header :global(:where(p)) {
			margin: 0;
			font-size: 12px;
			line-height: 1.35;
			font-weight: 500;
			letter-spacing: 0.06em;
			text-transform: uppercase;
			color: var(--_muted);
			text-wrap: balance;
		}
		.card-shell__body :global(:where(p)) {
			margin-block: 0;
			text-wrap: pretty;
		}
		.card-shell__body :global(:where(strong)) {
			font-weight: 500;
			color: var(--_ink);
		}

		/*
		 * Other controls sit above the card link and keep their own click. Ancestors of the title link
		 * are left alone: a positioned heading would become the link's containing block and shrink it.
		 */
		.card-shell--linked
			:global(
				:where(
						a,
						button,
						input,
						select,
						textarea,
						summary,
						label,
						video[controls],
						audio[controls],
						[contenteditable],
						[tabindex]
					):not(.card-shell__link):not(:has(.card-shell__link))
			) {
			position: relative;
			z-index: 1;
		}

		/* Arabic and Hebrew are never letter-spaced; tracked text resets under right-to-left. */
		.card-shell:dir(rtl) .card-shell__header :global(:where(h1, h2, h3, h4, h5, h6, p)) {
			letter-spacing: 0;
			text-transform: none;
		}
	}

	/*
	 * Linked cards: the title link's ::after covers the card, so the whole card is one click target
	 * and one tab stop. Hovering anywhere on the card hovers the link, so its underline is a plain
	 * hover: utility in the markup.
	 */
	.card-shell__link::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 0;
		border-radius: var(--_radius);
	}
	/* Fallback ring on the link itself; replaced by the card ring where :has() is supported. */
	.card-shell__link:focus-visible {
		outline: 2px solid var(--_accent);
		outline-offset: 2px;
		border-radius: 2px;
	}

	/*
	 * Hover exists only where the click lands: on the title link's area, not on a footer action.
	 * The card reacts to its link's hover, a relation no single variant says, so it is CSS.
	 */
	@media (hover: hover) {
		.card-shell--linked.card-shell--outline:has(:global(.card-shell__link:hover)) {
			box-shadow: 0 0 0 1px color-mix(in oklab, var(--_ink) 22%, transparent);
		}
		.card-shell--linked.card-shell--elevated:has(:global(.card-shell__link:hover)) {
			box-shadow:
				0 0 0 1px color-mix(in oklab, var(--_ink) 14%, transparent),
				0 2px 4px rgb(0 0 0 / 0.06),
				0 16px 48px rgb(0 0 0 / 0.12);
		}
		.card-shell--linked.card-shell--muted:has(:global(.card-shell__link:hover)) {
			background-color: color-mix(in oklab, var(--_raised), var(--_ink) 5%);
		}
	}

	/* A press settles the card by 1%: a full 2% on a 400 px card would move its edge 4 px. */
	.card-shell--linked:has(:global(.card-shell__link:active)) {
		transform: scale(0.99);
		transition-duration: 80ms;
	}

	@supports selector(:has(*)) {
		.card-shell__link:focus-visible {
			outline: none;
		}
		.card-shell--linked:has(:global(.card-shell__link:focus-visible)) {
			outline: 2px solid var(--_accent);
			outline-offset: 2px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.card-shell--linked {
			transition-property: box-shadow, background-color;
		}
		.card-shell--linked:has(:global(.card-shell__link:active)) {
			transform: none;
		}
	}
</style>
