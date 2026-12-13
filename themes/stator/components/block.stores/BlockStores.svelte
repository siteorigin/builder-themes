<script>
	/**
	 * App store buttons: a row of equal, neutral buttons, one for each store or download the owner links, with an
	 * optional small note under them (the requirements, such as "Requires iOS 16 or Android 10").
	 *
	 * Only stores that have a link are drawn, in the order the owner gave: a store without one would be a button that
	 * goes nowhere, so it is left out, and with none linked the whole block shows nothing, its note included. In the
	 * editor's Edit mode every store with a label stays, so a new one can be found and given its link.
	 *
	 * The buttons are the theme's own and never copy a vendor's badge. A site that must show a store's official badge
	 * artwork supplies it itself, under that store's brand guidelines.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		stores = [],
		note = 'Requires iOS 16 or Android 10.',
		showIcon = true,
		variant_layout = 'default',
		variant_tone = 'auto',
		so_text,
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		so_editing,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const shown = $derived((stores ?? []).filter((s) => has(s.label) && (so_editing || has(s.link))));
</script>

{#if so_editing || shown.length}
<div
	class={['stores', variant_tone === 'auto' ? 'stores--auto' : `stores--tone-${variant_tone}`, `stores--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if shown.length}
		<ul class={['stores__list', so_o?.list]}>
			{#each stores ?? [] as store (store.id)}
				{#if shown.includes(store)}
					<li class="stores__item">
						<SoLink link={store.link} appearance="secondary" class={['stores__store', so_o?.store, so_oi?.[store.id]?.store]} data-platform={store.platform}>
							{#if showIcon}<SoIcon name="download" class="stores__icon" />{/if}
							<span class="stores__copy">
								<span data-so-text={so_text?.('stores.label', store.id)} class={['stores__label', so_o?.label, so_oi?.[store.id]?.label]}>{store.label}</span>
								{#if has(store.hint)}
									<span data-so-text={so_text?.('stores.hint', store.id)} class={['stores__hint', so_o?.hint, so_oi?.[store.id]?.hint]}>{store.hint}</span>
								{/if}
							</span>
						</SoLink>
					</li>
				{/if}
			{/each}
		</ul>
		{#if has(note)}<p data-so-text={so_text?.('note')} class={['stores__note', so_o?.note]}>{note}</p>{/if}
	{/if}
</div>
{/if}

<style>
	.stores {
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-width: 0;
	}

	/* Equal buttons: they share a row's width up to a cap, and stack at full width on a phone. */
	.stores__list {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-sm);
	}
	.stores__item {
		display: flex;
		flex: 1 1 12rem;
		max-width: 15rem;
		min-width: 0;
	}
	:where(.stores--layout-centered) .stores__list {
		justify-content: center;
	}
	:where(.stores--layout-centered) .stores__note {
		text-align: center;
	}
	:where(.stores--layout-stacked) .stores__list {
		max-width: 24rem;
		flex-direction: column;
	}
	:where(.stores--layout-stacked) .stores__item {
		flex: none;
		max-width: none;
	}
	@container (max-width: 27rem) {
		.stores__item {
			flex-basis: 100%;
			max-width: none;
		}
	}

	/* The buttons: filled with the ground's own ink (dark on a light page, light on a dark one, so they hold in every
	   style variation), reversed on a dark section, drawn from the button's own variables. */
	:where(.stores__item) :global(.stores__store) {
		--so-btn-bg: var(--so-color-text);
		--so-btn-bg-hover: color-mix(in srgb, var(--so-color-text) 86%, var(--so-color-background));
		--so-btn-fg: var(--so-color-background);
		flex: 1 1 auto;
		min-height: max(44px, 3.25rem);
		min-width: 0;
		justify-content: flex-start;
		gap: var(--so-space-sm);
		padding-inline: var(--so-space-md);
		border-color: var(--so-color-text);
		box-shadow: none;
	}
	/* No tone class in automatic mode, so the section's ink reaches us
	   even when someone moves these buttons between two different grounds. */
	:where(.stores--auto) :global(.stores__store) {
		--so-btn-bg: var(--so-surface-ink, var(--so-color-text));
		--so-btn-bg-hover: var(--so-surface-ink-hover, color-mix(in srgb, var(--so-color-text) 86%, var(--so-color-background)));
		--so-btn-fg: var(--so-surface-ink-text, var(--so-color-background));
		border-color: transparent;
	}
	:where(.stores--tone-inverse) :global(.stores__store) {
		--so-btn-bg: var(--so-color-on-inverse);
		--so-btn-bg-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-btn-fg: var(--so-color-inverse);
		border-color: var(--so-color-on-inverse);
	}
	:where(.stores--tone-stage) {
		--so-surface-ink: var(--so-color-stage-action, var(--so-color-on-brand));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
	}
	:where(.stores--tone-stage) :global(.stores__store) {
		--so-btn-bg: var(--so-surface-ink);
		--so-btn-bg-hover: color-mix(in srgb, var(--so-color-stage-action, var(--so-color-on-brand)) 88%, var(--so-color-stage, var(--so-color-brand)));
		--so-btn-fg: var(--so-color-on-stage-action, var(--so-color-brand-strong));
		border-color: transparent;
	}
	/* On a phone a button is the row's width, its icon and label centred, as in the device hero. */
	@container (max-width: 27rem) {
		:where(.stores__item) :global(.stores__store) {
			justify-content: center;
		}
	}
	:where(.stores__item) :global(.stores__icon) {
		flex: none;
	}
	.stores__copy {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xs);
		min-width: 0;
		overflow-wrap: anywhere;
		text-align: start;
	}

	.stores__hint {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
	}
	.stores__note {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		/* A shade of the text around it, so it reads on a light page and inside a dark section alike. */
		color: color-mix(in srgb, currentColor 72%, transparent);
	}
	:where(.stores--tone-stage, .stores--auto) .stores__note {
		color: color-mix(in srgb, currentColor 84%, transparent);
	}
</style>
