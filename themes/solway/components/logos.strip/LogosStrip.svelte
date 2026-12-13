<script>
	/**
	 * The marks of the bodies a practice belongs to, as the owner supplies them: a short label and a row of logos or,
	 * where a mark has no picture, its name set as a quiet wordmark. The row holds still and wraps; there is no moving
	 * ticker. With nothing to show the section renders nothing at all, label included.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		heading = 'Memberships and affiliations',
		logos,
		showNames = false,
		backing = 'none',
		variant_tone = 'default',
		variant_layout = 'wrap',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// An image can name the mark on its own. A decorative one always keeps its accompanying words.
	const named = (item) => has(item.name) || (has(item.logo) && !item.logo.decorative && has(item.logo.alt));
	const visible = $derived(logos?.some(named));
</script>

{#if visible || so_editing}
	<section
		class={['logos', 'so-section', `logos--tone-${variant_tone}`, `logos--layout-${variant_layout}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['logos__inner', so_o?.container]}>
			{#if has(heading)}<p data-so-text={so_text?.('heading')} class={['logos__heading', so_o?.heading]}>{heading}</p>{/if}
			<ul class={['logos__row', so_o?.row]}>
				{#each logos ?? [] as item (item.id)}
					{#if named(item) || so_editing}
						{@const name = has(item.name) && (showNames || !has(item.logo) || item.logo.decorative)}
						<li class="logos__item">
							<SoLink
								card="span"
								link={named(item) ? item.link : null}
								class={['logos__mark', so_o?.mark, so_oi?.[item.id]?.mark]}
							>
								{#if has(item.logo)}
									<span data-backing={backing} aria-hidden={has(item.name) || undefined} class={['logos__paper', so_o?.paper, so_oi?.[item.id]?.paper]}>
										<SoImage image={item.logo} fallbackAlt={item.name} sizes="auto, 160px" class={['logos__image', so_o?.logo, so_oi?.[item.id]?.logo]} />
									</span>
								{/if}
								{#if name}
									<span data-so-text={so_text?.('logos.name', item.id)} class={['logos__wordmark', so_o?.wordmark, so_oi?.[item.id]?.wordmark]}>{item.name}</span>
								{:else if has(item.name)}
									<span class="so-visually-hidden">{item.name}</span>
								{/if}
								{#if has(item.detail)}
									<span data-so-text={so_text?.('logos.detail', item.id)} class={['logos__detail', so_o?.detail, so_oi?.[item.id]?.detail]}>{item.detail}</span>
								{/if}
							</SoLink>
						</li>
					{/if}
				{/each}
			</ul>
		</div>
	</section>
{/if}

<style>
	/* A slimmer section than most: a label and a row, with less air above and below. */
	.logos {
		align-content: center;
		padding-block: calc(var(--so-space-section) * 0.5);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-muted);
	}
	.logos:where(.logos--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.logos:where(.logos--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.logos__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.logos__heading,
	.logos__detail {
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:where(.logos--tone-inverse) :is(.logos__heading, .logos__detail) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	.logos:where(.logos--tone-opening) {
		background: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	:where(.logos--tone-opening) :is(.logos__heading, .logos__detail, .logos__wordmark) {
		color: var(--so-color-on-opening-muted, var(--so-color-muted));
	}

	/* The row wraps, each mark at one height, quietly: a picture's own colours are kept, a wordmark is set in the
	   display face in the muted tone. */
	.logos__row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-lg) var(--so-space-2xl);
	}
	.logos__item {
		min-width: 0;
		max-width: 100%;
	}
	:global(.logos__mark) {
		display: flex;
		flex-direction: column;
		align-items: start;
		justify-content: center;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	:global(a:where(.logos__mark)) {
		min-height: max(44px, 2.75rem);
		min-width: min(44px, 100%);
		border-radius: var(--so-radius-sm);
	}
	.logos__paper {
		display: flex;
		max-width: 100%;
		border-radius: var(--so-radius-sm);
	}
	.logos__paper:where([data-backing='light'], [data-backing='dark']) {
		padding: var(--so-space-sm);
		background: var(--so-color-surface);
	}
	.logos__paper:where([data-backing='dark']) {
		background: var(--so-color-inverse);
	}
	:where(.logos__paper) :global(.logos__image) {
		width: auto;
		min-width: 0;
		max-width: min(100%, 10rem);
		height: 2.5rem;
		object-fit: contain;
	}
	.logos__wordmark {
		max-width: min(100%, 27em);
		text-wrap: pretty;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-lead-line-height);
	}
	:where(.logos--tone-inverse) .logos__wordmark {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	.logos__detail {
		max-width: min(100%, 27em);
	}
	:global(a:where(.logos__mark)) .logos__wordmark {
		text-decoration: underline;
		text-decoration-color: color-mix(in srgb, currentColor 45%, transparent);
		text-underline-offset: 0.2em;
	}
	:global(a:where(.logos__mark)) .logos__paper:where(:not([aria-hidden])) {
		border-block-end: 2px solid color-mix(in srgb, currentColor 45%, transparent);
	}
	@media (hover: hover) {
		:global(a:where(.logos__mark:hover)) .logos__wordmark {
			text-decoration-color: currentColor;
		}
		:global(a:where(.logos__mark:hover)) .logos__paper {
			border-block-end-color: currentColor;
		}
	}

	/* The register keeps the details in a column that folds under a name on narrow screens. */
	:where(.logos--layout-register) .logos__row {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 0;
	}
	:where(.logos--layout-register) .logos__item {
		border-block-start: 1px solid color-mix(in srgb, currentColor 18%, transparent);
		padding-block: var(--so-space-md);
	}
	:where(.logos--layout-register) .logos__item:where(:last-child) {
		border-block-end: 1px solid color-mix(in srgb, currentColor 18%, transparent);
	}
	@media (min-width: 768px) {
		:where(.logos--layout-register) :global(.logos__mark) {
			flex-flow: row wrap;
			gap: var(--so-space-md) var(--so-space-lg);
			align-items: center;
			justify-content: start;
		}
		:where(.logos--layout-register) .logos__wordmark {
			flex: 2 1 min(100%, 15rem);
			min-width: 0;
			max-width: none;
		}
		:where(.logos--layout-register) .logos__detail {
			flex: 0 1 max(min(100%, 12rem), 34%);
			min-width: 0;
		}
	}

	/* On wide screens the short label can sit beside the row. */
	@media (min-width: 1024px) {
		:where(.logos--layout-inline) .logos__inner {
			flex-flow: row wrap;
			align-items: center;
			column-gap: var(--so-space-2xl);
		}
		:where(.logos--layout-inline) .logos__row {
			flex: 1 1 min(100%, 20rem);
			min-width: 0;
		}
		:where(.logos--layout-inline) .logos__heading {
			flex: none;
			max-width: min(100%, 12rem);
		}
	}
</style>
