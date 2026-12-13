<script>
	/**
	 * Ruled names. Set the names as a masthead between two hairlines or list publications in
	 * columns. A mark may replace its name in the row or sit beside it in the directory.
	 * A name and its image always share one link and one spoken label.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		heading = 'Publications we read',
		logos,
		colourMarks = false,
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

	const visible = (item) => has(item.name) || has(item.logo) || so_editing;
	const names = $derived(Array.isArray(logos) && logos.some(visible));
</script>

{#if names || has(heading) || so_editing}
	<section
		class={[
			'logos',
			'so-section',
			`logos--tone-${variant_tone}`,
			`logos--layout-${variant_layout}`,
			!colourMarks && 'logos--ink',
			so_o?.root,
			className
		]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['logos__inner', so_o?.container]}>
			{#if has(heading)}<p data-so-text={so_text?.('heading')} class={['logos__heading', so_o?.heading]}>{heading}</p>{/if}
			{#if names}
				<ul role="list" class={['logos__row', so_o?.row]}>
					{#each logos as logo (logo.id)}
						{#if visible(logo)}
							{@const print = has(logo.name) && (showNames || !has(logo.logo) || logo.logo?.decorative)}
							{@const label = print || has(logo.name) || (!logo.logo?.decorative && (has(logo.logo?.alt) || has(logo.logo?.fallbackAlt)))}
							<li class="logos__item">
								<SoLink link={label ? logo.link : null} card="span" class="logos__entry">
									{#if has(logo.logo)}
										<span aria-hidden={print || undefined} class="logos__mark">
											<SoImage image={logo.logo} fallbackAlt={logo.name} sizes="9rem" class={['logos__image', so_o?.logo, so_oi?.[logo.id]?.logo]} />
										</span>
									{/if}
									{#if print}
										<span data-so-text={so_text?.('logos.name', logo.id)} class={['logos__wordmark', so_o?.wordmark, so_oi?.[logo.id]?.wordmark]}>{logo.name}</span>
									{/if}
								</SoLink>
							</li>
						{/if}
					{/each}
				</ul>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	/* Each tone paints its ground and sets the rule, muted-text and kicker colours the rest of the block reads. */
	:where(.logos--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--logos-rule: var(--so-color-border);
		--logos-muted: var(--so-color-muted);
	}
	:where(.logos--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--logos-rule: var(--so-color-border);
		--logos-muted: var(--so-color-muted);
	}
	:where(.logos--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--logos-rule: color-mix(in srgb, currentColor 30%, transparent);
		--logos-muted: var(--so-color-on-inverse);
	}

	/* Compact on purpose: a strip, not a section. */
	.logos {
		overflow-wrap: anywhere;
		align-content: center;
		padding-block: var(--so-space-xl);
	}
	.logos__inner {
		display: grid;
		row-gap: var(--so-space-sm);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.logos__heading {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--logos-muted);
	}

	.logos__row {
		list-style: none;
		margin: 0;
		padding-inline: 0;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-sm) var(--so-space-xl);
		padding-block: var(--so-space-md);
		border-block: 1px solid var(--logos-rule);
	}
	.logos__item {
		min-width: 0;
	}
	.logos__wordmark {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		display: block;
		text-transform: var(--so-text-h3-transform);
		color: var(--logos-muted);
	}

	/* A mark is one tone and one height, so no logo outweighs the others. */
	:where(.logos__item) :global(.logos__image) {
		width: auto;
		height: var(--so-text-h3-size);
		max-width: min(100%, 9rem);
		object-fit: contain;
	}
	:where(.logos--ink .logos__item) :global(.logos__image) {
		filter: grayscale(1);
	}

	:where(.logos__item) :global(.logos__entry) {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-xs) var(--so-space-sm);
	}
	.logos__mark {
		max-inline-size: 100%;
	}
	:where(.logos__item) :global(a.logos__entry) {
		min-block-size: 2.75rem;
		min-inline-size: 2.75rem;
		text-decoration: underline;
		text-underline-offset: 0.18em;
		text-decoration-thickness: max(1px, 0.05em);
	}
	@media (hover: hover) {
		:where(.logos__item) :global(a.logos__entry:where(:hover)) {
			text-decoration-thickness: 0.1em;
		}
	}
	:where(.logos__item:has(:global(a))) .logos__mark {
		border-block-end: 1px solid currentColor;
		padding-block: var(--so-space-xs);
	}
	:where(.logos--layout-directory) .logos__row {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
		align-items: start;
		gap: var(--so-space-sm) var(--so-space-lg);
		border: none;
		padding-block: 0;
	}
	:where(.logos--layout-directory) .logos__item {
		border-block-start: 1px solid var(--logos-rule);
		padding-block-start: var(--so-space-sm);
	}
	:where(.logos--layout-directory) .logos__wordmark {
		flex: 1 1 9rem;
		min-inline-size: 0;
	}
</style>
