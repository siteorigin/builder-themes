<script>
	/** One print in register. The title starts at its head and the two rules finish at its foot. */
	import { activeItem, has, itemKey, tabKey } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'Saltmarsh Press',
		headingLevel = 'h2',
		items = [],
		changes = 'Change one letter and the colour behind it.',
		stays = 'Keep the cobalt, the lime and the trim size.',
		initialItem = 1,
		tabLabel = 'Variants',
		fallbackLabel = 'Variant',
		variant_layout = 'names',
		variant_format = 'book',
		variant_tone = 'brand',
		so_text,
		so_o = undefined,
		so_oi,
		so_editing,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const tabId = (item) => `${uid}-tab-${itemKey(item.id)}`;
	const panelId = (item) => `${uid}-panel-${itemKey(item.id)}`;
	// In Edit every picture and its label can be reached, including an empty frame.
	const visible = (item) => so_editing || has(item.image);
	const pictures = $derived(items.filter(visible));
	const pairs = $derived(pictures.length === 2 || pictures.length === 4);
	const switchable = $derived(!so_editing && variant_layout !== 'lineup' && pictures.length > 1);
	const label = (item) => has(item.label) ? item.label : (has(fallbackLabel) ? fallbackLabel : 'Variant') + ' ' + (pictures.indexOf(item) + 1);
	const longNames = $derived(pictures.some((item) => label(item).length > 22));

	// A long title gets a whole row. The vertical list also accepts Up and Down.
	function move(event) {
		if (!longNames || (event.key !== 'ArrowDown' && event.key !== 'ArrowUp')) return tabKey(event);
		if (event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) return;
		event.preventDefault();
		const tab = event.currentTarget;
		const next = event.key === 'ArrowDown'
			? tab.nextElementSibling ?? tab.parentElement.firstElementChild
			: tab.previousElementSibling ?? tab.parentElement.lastElementChild;
		next.focus();
		next.click();
	}

	let chosen = $state(null);
	const open = $derived(activeItem(pictures, chosen, Math.max(0, initialItem - 1)));
</script>

{#if pictures.length || has(heading) || has(changes) || has(stays)}
<section class={['variants', 'so-section', `variants--tone-${variant_tone}`, 'variants--' + variant_format, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['variants__sheet', pictures.length === 1 && 'variants--single', switchable && 'variants--switchable', pairs && 'variants--pairs', so_o?.sheet]}>
		{#if has(heading)}
			<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['variants__heading', so_o?.heading]}>{heading}</svelte:element>
		{/if}
		{#if pictures.length}
			<div class="variants__work">
				{#if switchable}
					<div class="variants__foot so-tablist">
						<div
							class={['variants__choices', longNames && 'variants__choices--long', 'so-choice-group', so_o?.choices]}
							role="tablist"
							aria-orientation={longNames ? 'vertical' : 'horizontal'}
							aria-label={has(heading) ? heading : has(tabLabel) ? tabLabel : 'Variants'}
						>
							{#each items as item (item.id)}
								{#if visible(item)}
									<SoLink
										so_control
										appearance="plain"
										class={['variants__tab', so_o?.tab, so_oi?.[item.id]?.tab]}
										role="tab"
										id={tabId(item)}
										aria-controls={panelId(item)}
										aria-selected={open === item.id}
										tabindex={open === item.id ? 0 : -1}
										onclick={() => (chosen = item.id)}
										onkeydown={move}
									>
										{#if variant_layout === 'thumbnails'}
											<SoImage image={{ ...item.image, alt: '' }} sizes="64px" class="variants__thumb" />
										{/if}
										<span data-so-text={so_text?.('items.label', item.id)}>{label(item)}</span>
									</SoLink>
								{/if}
							{/each}
						</div>
					</div>
				{/if}
				<div class="variants__prints">
					{#each items as item (item.id)}
						{#if visible(item)}
							<figure class={['variants__print', switchable && open !== item.id && 'so-state-off']}>
								<div
									class={['variants__frame', switchable && chosen === item.id && 'variants__frame--fresh', so_o?.frame]}
									id={panelId(item)}
									{...(switchable ? { role: 'tabpanel', 'aria-labelledby': tabId(item), tabindex: 0 } : {})}
								>
									<div class="variants__trim">
										<SoImage
											image={item.image}
											eager={so_eager && item.id === (switchable ? open : pictures[0].id)}
											loading={switchable ? 'eager' : undefined}
											sizes="(min-width: 1280px) 540px, (min-width: 768px) 44vw, 85vw"
											class={['variants__image', so_o?.image, so_oi?.[item.id]?.image]}
										/>
									</div>
								</div>
								{#if has(item.label)}
									<figcaption class={['variants__caption', switchable && 'so-state-off']} data-so-text={so_text?.('items.label', item.id)}>{item.label}</figcaption>
								{/if}
							</figure>
						{/if}
					{/each}
				</div>
			</div>
		{/if}
		{#if has(changes) || has(stays)}
			<div class={['variants__rules', so_o?.rules]}>
				{#if has(changes)}<p class={so_o?.changes} data-so-text={so_text?.('changes')}>{changes}</p>{/if}
				{#if has(stays)}<p class={so_o?.stays} data-so-text={so_text?.('stays')}>{stays}</p>{/if}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	.variants {
		padding-block: var(--so-space-lg);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.variants:where(.variants--tone-brand) {
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}
	.variants:where(.variants--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.variants__sheet {
		--variants-size: 100;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-lg);
		max-inline-size: var(--so-container-content);
		margin-inline: auto;
	}
	.variants__heading {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.variants__rules {
		overflow-wrap: anywhere;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		max-inline-size: 24em;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	/* The tab list comes before its panels for the keyboard, below the print on the page. */
	.variants__work {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-inline-size: 0;
	}
	.variants__foot {
		order: 1;
	}
	.variants__choices,
	.variants__prints {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--so-space-xs);
	}
	:where(.variants--pairs) .variants__choices,
	:where(.variants--pairs) .variants__prints {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}

	@media (max-width: 479.98px) {
		.variants__prints {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	/* A single shared ratio keeps the trim fixed even if the source pictures differ. */
	.variants__frame {
		aspect-ratio: 2 / 3;
		position: relative;
	}
	.variants__trim {
		position: absolute;
		inset: 0;
		overflow: clip;
	}
	:where(.variants--square) .variants__frame {
		aspect-ratio: 1;
	}
	:where(.variants--wide) .variants__frame {
		aspect-ratio: 16 / 9;
	}
	.variants__frame:where(:focus-visible) {
		outline: 2px solid currentColor;
		outline-offset: var(--so-space-2xs);
	}
	.variants__print {
		min-inline-size: 0;
		break-inside: avoid;
		overflow-wrap: anywhere;
	}
	:where(.variants__frame) :global(.variants__image) {
		display: block;
		inline-size: 100%;
		block-size: 100%;
		min-block-size: 0;
		object-fit: contain;
	}
	.variants__caption {
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	:where(.variants__choices) :global(.variants__tab) {
		min-inline-size: 0;
		min-block-size: 56px;
		padding-block: var(--so-space-xs);
		padding-inline: 0;
		text-align: center;
		white-space: normal;
		overflow-wrap: anywhere;
		text-wrap: balance;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
		text-decoration: none;
		text-underline-offset: 0.35em;
	}
	@media (hover: hover) {
		:where(.variants__choices) :global(.variants__tab:where(:hover)) {
			text-decoration: underline;
		}
	}
	:where(.variants__choices) :global(.variants__tab:where([aria-selected='true'])) {
		text-decoration: underline;
		text-decoration-thickness: 0.18em;
	}
	:where(.variants__choices) :global(.variants__tab:where(:active)) {
		background: color-mix(in srgb, currentColor 12%, transparent);
	}

	:where(.variants__choices) :global(.variants__tab:where(:focus-visible)) {
		outline: 2px solid currentColor;
		outline-offset: -2px;
	}
	:where(.variants__choices) :global(.variants__thumb) {
		display: block;
		inline-size: min(4rem, 100%);
		aspect-ratio: 1;
		margin-block-end: var(--so-space-xs);
		margin-inline: auto;
		object-fit: contain;
	}
	:where(.variants__choices) :global(.variants__tab:where(:has(.variants__thumb))) {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: start;
	}
	:where(.variants__choices :global(.variants__tab[aria-selected='true'])) :global(.variants__thumb) {
		outline: 2px solid currentColor;
		outline-offset: 2px;
	}

	.variants__choices:where(.variants__choices--long) {
		grid-template-columns: minmax(0, 1fr);
	}
	:where(.variants__choices--long) :global(.variants__tab) {
		flex-direction: row;
		align-items: center;
		text-align: start;
		gap: var(--so-space-md);
		border-block-start: 1px solid currentColor;
	}
	:where(.variants__choices--long) :global(.variants__thumb) {
		margin: var(--so-space-2xs);
		flex: none;
		inline-size: min(3rem, 25%);
	}

	/* Print, Edit and pages without scripts keep the full set side by side. */
	:where(.variants--single) .variants__prints {
		display: block;
		inline-size: min(100%, 85vw, 28rem);
		margin-inline: auto;
	}
	@media screen {
		:where(:global(.so-js) .variants--switchable) .variants__prints {
			display: block;
			inline-size: min(100%, 85vw, 28rem);
			margin-inline: auto;
		}
	}
	@media (min-width: 768px) {
		.variants {
			padding-block: var(--so-space-2xl);
		}
		.variants__prints {
			gap: var(--so-space-lg);
		}
	}
	@media screen and (min-width: 768px) {
		.variants__sheet:where(.variants--single, :global(.so-js) .variants--switchable) {
			grid-template-columns: minmax(0, 1fr) calc(clamp(32%, 52svh, 40%) * var(--variants-size) / 100) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
		}
		:where(.variants--single, :global(.so-js) .variants--switchable) .variants__heading {
			grid-area: 1 / 1;
			font-size: calc(var(--so-text-h1-size) * 0.6);
		}
		:where(.variants--single, :global(.so-js) .variants--switchable) .variants__work {
			grid-area: 1 / 2;
			align-self: start;
		}
		:where(.variants--single, :global(.so-js) .variants--switchable) .variants__prints {
			inline-size: 100%;
		}
		:where(.variants--single, :global(.so-js) .variants--switchable) .variants__rules {
			grid-area: 1 / 3;
			align-self: end;
		}
	}
	@media (min-width: 1024px) {
		:where(.variants--single, :global(.so-js) .variants--switchable) .variants__heading {
			font-size: calc(var(--so-text-h1-size) * 0.68);
		}
		:where(.variants__choices) :global(.variants__tab) {
			font-size: var(--so-text-lead-size);
		}
	}
	@media screen and (prefers-reduced-motion: no-preference) {
		.variants__frame:where(.variants__frame--fresh) {
			animation: ink 120ms cubic-bezier(0.2, 0, 0, 1);
		}
	}
	@keyframes ink {
		from { filter: brightness(0.86); }
		to { filter: brightness(1); }
	}
</style>
