<script>
	/**
	 * A few things that belong to somebody, large, and one great brace gathering them into what is done about them: the
	 * printer's mark for "all of this is that". Each group is as tall as its own lines and its brace is drawn to fit.
	 * Connected to a collection, each entry is a group.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'What we look after',
		headingLevel = 'h2',
		items,
		variant_tone = 'default',
		so_text,
		so_oi = undefined,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const itemHeading = $derived.by(() => {
		const level = Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2);
		return `h${Math.min(has(heading) ? level + 1 : level, 6)}`;
	});
</script>

<section
	class={['braced', 'so-section', 'braced--quiet-title', `braced--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
>
	<div class={['braced__inner', so_o?.container]}>
		{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['braced__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
		{#if has(items)}
			<ul role="list" class={['braced__list', so_o?.list]}>
				{#each items as item (item.id)}
					<li class={['braced__group', so_o?.group]}>
						{#if has(item.things)}<p data-so-text={so_text?.('items.things', item.id)} class={['braced__things', so_o?.things, so_oi?.[item.id]?.things]}>{item.things}</p>{/if}
						<!-- The brace in three pieces and two straight runs, so it grows without its curls being stretched. -->
						<span class="braced__brace" aria-hidden="true">
							<svg class="braced__end" viewBox="0 0 24 24" focusable="false"><path d="M1 1.5C9 1.5 12 8 12 24" /></svg>
							<span class="braced__run"></span>
							<svg class="braced__point" viewBox="0 0 24 48" focusable="false"><path d="M12 0C12 15 14 22 23 24C14 26 12 33 12 48" /></svg>
							<span class="braced__run"></span>
							<svg class="braced__end" viewBox="0 0 24 24" focusable="false"><path d="M1 22.5C9 22.5 12 16 12 0" /></svg>
						</span>
						<div class={['braced__words', so_o?.words]}>
							{#if has(item.title)}<svelte:element this={itemHeading} class={['braced__title', so_o?.title, so_oi?.[item.id]?.title]}>{#if has(item.link)}<SoLink link={item.link} appearance="plain" class="braced__link"><span data-so-text={so_text?.('items.title', item.id)}>{item.title}</span></SoLink>{:else}<span data-so-text={so_text?.('items.title', item.id)}>{item.title}</span>{/if}</svelte:element>{/if}
							{#if has(item.detail)}<p data-so-text={so_text?.('items.detail', item.id)} class={['braced__detail', so_o?.detail, so_oi?.[item.id]?.detail]}>{item.detail}</p>{/if}
						</div>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.braced {
		padding-block: var(--so-space-2xl) var(--so-space-section);
		overflow-wrap: break-word;
	}
	:where(.braced) {
		--braced-mark: var(--so-color-brand);
		--braced-ring: var(--so-color-focus);
	}
	:where(.braced--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.braced--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.braced--tone-inverse) {
		--braced-mark: var(--so-color-accent);
		--braced-ring: var(--so-color-on-inverse);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.braced__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.braced__heading {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.braced__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xl);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.braced__group {
		--braced-width: 2rem;
		display: grid;
		grid-template-columns: minmax(0, 1fr) var(--braced-width);
		column-gap: var(--so-space-sm);
		row-gap: var(--so-space-sm);
	}
	.braced__things {
		font-family: var(--so-text-display-family);
		font-size: calc(var(--so-text-display-size) * 0.86);
		font-weight: var(--so-text-display-weight);
		line-height: 1.16;
		letter-spacing: var(--so-text-display-tracking);
		white-space: pre-line;
		text-wrap: balance;
	}
	.braced__brace {
		grid-column: 2;
		display: flex;
		flex-direction: column;
		color: var(--braced-mark);
	}
	.braced__brace:where(:dir(rtl)) {
		transform: scaleX(-1);
	}
	.braced__end,
	.braced__point {
		display: block;
		flex: none;
		width: 100%;
		height: auto;
		overflow: visible;
		fill: none;
		stroke: currentColor;
		stroke-width: 2px;
	}
	:where(.braced__end, .braced__point) path {
		vector-effect: non-scaling-stroke;
	}
	.braced__run {
		flex: 1 1 0;
		width: 2px;
		margin-inline-start: calc(50% - 1px);
		background-color: currentColor;
	}
	.braced__words {
		grid-column: 1 / -1;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: end;
		text-align: end;
	}
	.braced__title {
		color: var(--braced-mark);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: 1.2;
		letter-spacing: var(--so-text-h3-tracking);
	}
	:where(.braced__title) :global(.braced__link) {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		color: inherit;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
	}
	:where(.braced__title) :global(.braced__link:where(:focus-visible)) {
		outline: 2px solid var(--braced-ring);
		outline-offset: 2px;
	}
	@media (hover: hover) {
		:where(.braced__title) :global(.braced__link:where(:hover)) {
			text-decoration-thickness: 2px;
		}
	}
	.braced__detail {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	@media (min-width: 768px) {
		.braced__list {
			row-gap: var(--so-space-3xl);
		}
		.braced__group {
			--braced-width: 3.5rem;
			grid-template-columns: minmax(0, 6.5fr) var(--braced-width) minmax(0, 4.5fr);
			align-items: center;
			column-gap: var(--so-space-lg);
		}
		.braced__things {
			font-size: calc(var(--so-text-display-size) * 1.14);
			line-height: 1.12;
		}
		.braced__brace {
			align-self: stretch;
			/* A group of one line still has room for the whole mark. */
			min-height: calc(var(--braced-width) * 4);
		}
		.braced__title {
			font-size: var(--so-text-h2-size);
			overflow-wrap: anywhere;
		}
		.braced__words {
			grid-column: 3;
			row-gap: var(--so-space-2xs);
			justify-items: start;
			text-align: start;
		}
	}
</style>
