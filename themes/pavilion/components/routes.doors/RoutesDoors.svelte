<script>
	/**
	 * Open doors: two or three regular things to come to, each a doorway. The picture fills a round-topped door, and the
	 * step it stands on says when: the day as large as a heading, the hours under it, then what it is. The first step is the
	 * highlight and the ones after it take the dark and the light ground in turn, and on a desktop each door after the first
	 * stands a little lower, so two pictures of people never read as one row.
	 *
	 * `when` is one line ("Every Sunday, 10:30 am to 11:45 am"): what stands before its first comma is the day. A door with no
	 * picture is the doorway itself, its words standing at the foot of one solid arch. One door alone has its step beside it.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Two ways in, every week',
		headingLevel = 'h2',
		lead = 'Come to either. Nobody needs to book.',
		items = [],
		variant_tone = 'brand',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);
	/** What stands before the first comma, and what stands after it. */
	const day = (when) => /^[^,،、]*/.exec(String(when ?? '').trim())[0].trim();
	const hours = (when) => String(when ?? '').trim().replace(/^[^,،、]*[,،、]*\s*/, '');
	/** A door with nothing on it is left out of the published page. */
	const stands = (item) => !!so_editing || has(item?.when) || has(item?.title) || has(item?.description) || !!item?.image?.src;
	const doors = $derived((items ?? []).filter(stands).length);
	// A clock range ("16:30–17:30") reads from its start time whichever way the page runs.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
	const shown = $derived(hasIntro || doors > 0 || !!so_editing);
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if shown}
<section
	class={['doors', 'so-section', `doors--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['doors__inner', so_o?.container]}>
		{#if hasIntro}
			<div class="doors__head">
				<div class={['doors__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="doors__eyebrow">{eyebrow}</p>{/if}
					{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['doors__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['doors__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			</div>
		{/if}
		{#if doors}
			<ul role="list" class={['doors__list', doors > 2 && 'doors__list--many', so_o?.list]}>
				{#each items as item (item.id)}
					{#if stands(item)}<li class={['doors__door', so_o?.door, so_oi?.[item.id]?.door]}>
						{#if item.image?.src}<div class={['doors__arch', so_o?.arch, so_oi?.[item.id]?.arch]}>
							<SoImage image={item.image} sizes="(min-width: 768px) 50vw, 100vw" fallbackAlt="" class={['doors__picture', so_o?.picture, so_oi?.[item.id]?.picture]} />
						</div>{/if}
						<div class={['doors__step', !item.image?.src && 'doors__step--arched', so_o?.step, so_oi?.[item.id]?.step]}>
							{#if has(item.when)}
								<p class={['doors__when', so_o?.when, so_oi?.[item.id]?.when]}>
									{#if so_editing}<span data-so-text={so_text?.('items.when', item.id)} class="doors__day">{item.when}</span>{:else}<span class="doors__day">{day(item.when)}</span>{#if hours(item.when)}<span class="so-visually-hidden">, </span>{' '}<span class="doors__hours">{@render prose(hours(item.when))}</span>{/if}{/if}
								</p>
							{/if}
							{#if has(item.title)}
								<svelte:element this={itemHeading} class={['doors__title', so_o?.title, so_oi?.[item.id]?.title]}>
									{#if has(item.link)}<SoLink link={item.link} appearance="plain" class="doors__link"><span data-so-text={so_text?.('items.title', item.id)}>{item.title}</span></SoLink>{:else}<span data-so-text={so_text?.('items.title', item.id)}>{item.title}</span>{/if}
								</svelte:element>
							{/if}
							{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class={['doors__text', so_o?.text, so_oi?.[item.id]?.text]}>{item.description}</p>{/if}
						</div>
					</li>{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>
{/if}

<style>
	.doors {
		align-content: center;
		--doors-panel: color-mix(in srgb, var(--so-color-on-brand) 14%, var(--so-color-brand));
		padding-block: var(--so-space-xl) var(--so-space-2xl);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}
	.doors:where(.doors--tone-muted) {
		--doors-panel: color-mix(in srgb, var(--so-color-brand) 18%, var(--so-color-surface-alt));
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.doors__inner {
		display: grid;
		gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.doors__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
	}
	.doors__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
	}
	.doors__heading {
		max-width: 12em;
		font-family: var(--so-text-display-family);
		font-size: calc(1.1 * var(--so-text-display-size));
		line-height: 1.04;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		text-wrap: balance;
	}
	.doors__lead {
		max-width: 28em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}

	.doors__list {
		--doors-door-offset: 100;
		display: grid;
		gap: var(--so-space-xl);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.doors__door {
		--doors-ground: var(--so-color-accent);
		--doors-ink: var(--so-color-on-accent, oklch(from var(--so-color-text) min(l, 0.34) c h));
		position: relative;
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.doors__door:where(:nth-child(3n + 2)) {
		--doors-ground: var(--so-color-inverse);
		--doors-ink: var(--so-color-on-inverse);
	}
	.doors__door:where(:nth-child(3n)) {
		--doors-ground: var(--so-color-surface);
		--doors-ink: var(--so-color-text);
	}
	/* The doorway: as tall as it is wide on a phone, taller than that beside another. */
	.doors__arch {
		/* design-lint-allow literal-radius: a round arch is half as high as the door is wide, whatever its width */
		border-radius: 50vw 50vw 0 0;
		position: relative;
		aspect-ratio: 1;
		margin-inline: var(--so-space-md);
		overflow: hidden;
		background: var(--doors-panel);
	}
	:where(.doors__arch) :global(.doors__picture) {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	/* The step is wider than the door, and takes up whatever height the longer of two needs. */
	.doors__step {
		flex: 1 0 auto;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		padding: var(--so-space-lg);
		border-radius: var(--so-radius-board, var(--so-radius-lg));
		background: var(--doors-ground);
		color: var(--doors-ink);
	}
	.doors__when {
		margin-block-end: var(--so-space-sm);
	}
	.doors__day {
		display: block;
		font-family: var(--so-text-display-family);
		font-size: calc(1.1 * var(--so-text-display-size));
		line-height: 1;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		overflow-wrap: break-word;
	}
	.doors__hours {
		display: block;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		font-variant-numeric: tabular-nums;
	}
	.doors__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	/* The whole door is its link. */
	:where(.doors__title) :global(a.doors__link) {
		color: inherit;
		text-decoration: underline;
		text-decoration-thickness: max(1px, 0.0625em);
		text-underline-offset: 0.2em;
	}
	:where(.doors__title) :global(a.doors__link)::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	:where(.doors__title) :global(a.doors__link:where(:focus-visible)) {
		outline: 2px solid currentColor;
		outline-offset: 4px;
	}
	@media (hover: hover) {
		:where(.doors__title) :global(a.doors__link:where(:hover)) {
			text-decoration-thickness: max(2px, 0.125em);
		}
	}
	.doors__text {
		max-width: 32em;
	}

	@media (min-width: 768px) {
		.doors__list {
			grid-auto-flow: column;
			grid-auto-columns: minmax(0, 1fr);
			gap: var(--so-space-lg);
		}
		.doors__door:where(:nth-child(even)) {
			margin-block-start: calc(var(--so-space-3xl) * var(--doors-door-offset) / 100);
		}
	}
	@media (min-width: 1024px) {
		.doors {
			padding-block: var(--so-space-2xl) var(--so-space-section);
		}
		.doors__list {
			gap: var(--so-space-2xl);
		}
		.doors__arch {
			aspect-ratio: 10 / 11;
			margin-inline: var(--so-space-xl);
		}
		.doors__step {
			padding: var(--so-space-lg) var(--so-space-xl) var(--so-space-xl);
		}
		.doors__day {
			font-size: calc(1.3 * var(--so-text-display-size));
		}
	}

	/* No picture: the step is the doorway, round-topped, with its words at the foot. */
	.doors__step:where(.doors__step--arched) {
		/* design-lint-allow literal-radius: a round arch is half as high as the door is wide, whatever its width */
		border-radius: 50vw 50vw var(--so-radius-board, var(--so-radius-lg)) var(--so-radius-board, var(--so-radius-lg));
		justify-content: flex-end;
		padding-block-start: 50%;
	}
	@media (min-width: 768px) {
		.doors__day:where(.doors__list--many *) {
			font-size: calc(1.05 * var(--so-text-h3-size));
		}
		.doors__step:where(.doors__list--many *) {
			padding-inline: var(--so-space-lg);
		}
		/* One door: the arch at one side, its step against its foot. */
		.doors__door:where(:only-child) {
			flex-direction: row;
			align-items: flex-end;
		}
		.doors__arch:where(:only-child > *) {
			flex: 0 0 42%;
		}
		.doors__step:where(:only-child > *) {
			flex: 1 1 0;
			border-end-start-radius: 0;
		}
		.doors__step:where(.doors__step--arched:only-child) {
			flex: 0 1 34rem;
			padding-block-start: 16rem;
			border-end-start-radius: var(--so-radius-board, var(--so-radius-lg));
		}
	}
	@media (min-width: 1024px) {
		.doors__day:where(.doors__list--many *) {
			font-size: calc(1.05 * var(--so-text-h2-size));
		}
	}
</style>
