<script>
	/**
	 * A small heading in the margin and a register under an ink rule. A mark stands for its name unless both are
	 * requested. Give the entry a destination to let the reader check the record there. The single line scrolls
	 * at the reader’s pace, with or without a pointer.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'Memberships and registrations',
		logos,
		showNames = false,
		variant_tone = 'default',
		variant_layout = 'wrap',
		so_editing,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const ticker = $derived(variant_layout === 'ticker');
	const entry = (item) => has(item.name) || has(item.logo);
	const count = $derived((logos ?? []).filter(entry).length);
	const empty = $derived(!count && !so_editing);
	const named = (item) => has(item.name) || (has(item.logo) && !item.logo.decorative && has(item.logo.alt));
</script>

<section
	class={[
		'logos',
		!empty && 'so-section',
		!empty && `logos--tone-${variant_tone}`,
		`logos--layout-${variant_layout}`,
		empty && 'logos--empty',
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['logos__inner', so_o?.container]}>
		{#if has(heading) && !empty}
			<div class={['logos__rail', so_o?.headingRail]}>
				<p data-so-text={so_text?.('heading')} class={['logos__heading', so_o?.heading]}>{heading}</p>
			</div>
		{/if}
		{#if count}
			<!-- svelte-ignore a11y_no_noninteractive_tabindex (The scrollable line must also take arrow keys.) -->
			<ul class={['logos__row', so_o?.row]} tabindex={ticker && count > 1 ? 0 : undefined}>
				{#each logos as item (item.id)}
					{#if entry(item)}
						{@const record = named(item) && has(item.link)}
						{@const words = has(item.name) && (showNames || !has(item.logo))}
						<li class={['logos__item', so_o?.logoItem, so_oi?.[item.id]?.logoItem]}>
							<SoLink link={record ? item.link : null} appearance="plain" class="logos__link">
								<span class="logos__body">
									<span class="logos__identity">
										{#if has(item.logo)}
											<span class="logos__mark" aria-hidden={words || undefined}>
												<SoImage image={item.logo} fallbackAlt={words ? '' : item.name} sizes="160px" class={['logos__image', so_o?.logo, so_oi?.[item.id]?.logo]} />
											</span>
										{/if}
										{#if words}
											<span data-so-text={so_text?.('logos.name', item.id)} class={['logos__wordmark', so_o?.wordmark, so_oi?.[item.id]?.wordmark]}>{item.name}</span>
										{/if}
									</span>
									{#if has(item.reference)}
										<span dir="auto" data-so-text={so_text?.('logos.reference', item.id)} class={['logos__reference', so_o?.reference, so_oi?.[item.id]?.reference]}>{item.reference}</span>
									{/if}
								</span>
								{#if record}<span class="logos__arrow" aria-hidden="true"></span>{/if}
							</SoLink>
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.logos {
		container: register / inline-size;
		display: grid;
		align-content: center;
		padding-block: var(--so-space-2xl);
		overflow-wrap: anywhere;
	}
	.logos:where(.logos--empty) {
		display: none;
	}
	/* The colours the parts draw with, at no specificity, so each tone below sets its own. */
	:where(.logos) {
		--logos-mark: var(--so-color-brand);
		--logos-rule: var(--so-color-border);
	}
	:where(.logos--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.logos--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.logos--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--logos-mark: var(--so-color-accent);
		--logos-rule: color-mix(in srgb, currentColor 22%, transparent);
	}

	.logos__inner {
		--logos-heading-share: 3;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-md);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.logos__heading {
		margin: 0;
		color: var(--logos-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}

	/* A lone entry closes the rule. Otherwise the shortest comfortable line decides the number of columns. */
	.logos__row {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr));
		column-gap: var(--so-grid-gutter);
		min-width: 0;
		margin: 0;
		padding: 0;
		list-style: none;
		border-block-start: 1px solid currentColor;
	}
	.logos__item {
		display: flex;
		align-items: center;
		min-width: 0;
		min-height: 4.5rem;
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--logos-rule);
	}
	.logos__body,
	.logos__identity {
		display: grid;
		gap: var(--so-space-xs);
		align-items: center;
		width: 100%;
		min-width: 0;
		grid-template-columns: minmax(0, 1fr);
	}
	.logos__wordmark {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: pretty;
	}
	.logos__reference {
		justify-self: start;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--logos-mark);
	}
	.logos__mark {
		display: grid;
		justify-items: start;
	}
	:where(.logos__mark) :global(.logos__image) {
		display: block;
		width: auto;
		max-width: min(100%, 10rem);
		height: 2.5rem;
		object-fit: contain;
		object-position: 0 50%;
	}
	:where(.logos__mark:dir(rtl)) :global(.logos__image) {
		object-position: 100% 50%;
	}

	:where(.logos__item) :global(.logos__link) {
		display: flex;
		align-self: stretch;
		align-items: center;
		gap: var(--so-space-sm);
		width: 100%;
		min-height: 2.75rem;
		color: inherit;
		text-decoration: none;
	}
	.logos__arrow {
		color: var(--logos-mark);
	}
	/* A box of its own inside the arrow's flex item, so the link's underline stays on the words. */
	.logos__arrow::before {
		display: inline-block;
		content: '→';
	}
	.logos__arrow:where(:dir(rtl))::before {
		content: '←';
	}
	.logos__row:where(:focus-visible),
	:where(.logos__item) :global(.logos__link:where(:focus-visible)) {
		outline: 2px solid var(--so-surface-ink, var(--logos-mark));
		outline-offset: var(--so-space-2xs);
	}
	:where(.logos__item) :global(a.logos__link:where(:focus-visible)) {
		text-decoration: underline;
		text-underline-offset: 0.18em;
	}
	@media (hover: hover) {
		:where(.logos__item) :global(a.logos__link:where(:hover)) {
			text-decoration: underline;
			text-underline-offset: 0.18em;
		}
	}

	/* Keep a long name within one screen even when several entries share a scrolling line. */
	:where(.logos--layout-ticker) .logos__row {
		display: flex;
		gap: 0;
		overflow-x: auto;
		scrollbar-width: thin;
		border-block-end: 1px solid var(--logos-rule);
	}
	:where(.logos--layout-ticker) .logos__item {
		flex: none;
		max-width: min(100%, 24rem);
		padding-inline: var(--so-space-lg);
		border-block-end: 0;
		border-inline-start: 1px solid var(--logos-rule);
	}
	:where(.logos--layout-ticker) .logos__item:where(:first-child) {
		padding-inline-start: 0;
		border-inline-start: 0;
	}
	:where(.logos--layout-ticker) :global(.logos__link:where(:focus-visible)) {
		outline-offset: -2px;
	}

	:where(.logos--layout-register) .logos__row {
		grid-template-columns: minmax(0, 1fr);
	}
	@container register (min-width: 42rem) {
		:where(.logos--layout-register .logos__row:has(.logos__reference)) .logos__body {
			grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
			gap: var(--so-grid-gutter);
		}
		:where(.logos--layout-register) .logos__identity:where(:has(.logos__mark):has(.logos__wordmark)) {
			grid-template-columns: minmax(0, min(7rem, 30%)) minmax(0, 1fr);
			gap: var(--so-space-md);
		}
	}
	@container register (min-width: 64rem) {
		.logos__inner {
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.logos__rail {
			grid-column: 1 / span var(--logos-heading-share);
		}
		.logos__heading {
			padding-block-start: var(--so-space-md);
		}
		.logos__row {
			grid-column: calc(var(--logos-heading-share) + 1) / -1;
		}
		:where(.logos__inner) > :is(.logos__row, .logos__rail):where(:only-child) {
			grid-column: 1 / -1;
		}
	}
</style>
