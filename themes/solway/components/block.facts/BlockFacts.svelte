<script>
	/**
	 * The practical facts: where, how long, in what form and how to reach us. Each fact is an optional line icon, a
	 * label and a value (a telephone number or an address is a real link when it has one), set in a quiet framed panel
	 * or as an open hairline list. A fact with no value is left out rather than shown with a dash, and with every
	 * fact gone the block is left out of the page, heading and frame too (the editor's Edit, so_editing, keeps them all,
	 * to be filled). It is a block, not a section: it has nothing around it for the column, slot
	 * or design it is placed in.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'The practical details',
		headingLevel = 'h2',
		items,
		showIcons = true,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** The facts a visitor sees: those with a value. In the editor's Edit every entry stays, so an empty one can be filled. */
	const shown = $derived((Array.isArray(items) ? items : []).filter((item) => so_editing || has(item?.value)));
	/** An email address: a mailto: link, or one word with an @ in it. */
	const emailish = (value, link) => String(link?.href ?? '').startsWith('mailto:') || /^[^\s@]+@[^\s@]+$/.test(String(value ?? '').trim());
	// Keep the plus sign, dialling code and number together even on a right-to-left page.
	const number = (value) => /^[+\p{Nd}][\p{Nd}\s./()–—-]*$/u.test(String(value).trim());
	/**
	 * A clock range: a time ("9", "9am", "10 am", "8:00", "8.30 pm"), a dash or "to", and another time. Split on it, a
	 * value alternates between the words around the ranges and the ranges themselves.
	 */
	const CLOCK_RANGE =
		/((?<![\p{N}:.])\p{Nd}{1,2}(?:[:.]\p{Nd}{2})?(?:[ \u00a0\u202f]?[AaPp]\.?[Mm]\.?)?(?:[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*|[ \t\u00a0\u202f]+to[ \t\u00a0\u202f]+)\p{Nd}{1,2}(?:[:.]\p{Nd}{2})?(?:[ \u00a0\u202f]?[AaPp]\.?[Mm]\.?)?(?![\p{L}\p{N}:]))/u;
	/**
	 * Opening hours written as one sentence ("Monday to Thursday 8:00 to 19:00, Friday 8:00 to 16:00"): with two or
	 * more clock ranges, each after the first following a comma or semicolon and then words (the days), each day and its
	 * times start a line of their own, the punctuation kept where it was. The parts of a line alternate as a split value's
	 * do. Anything else (a value with its own line breaks, two ranges on one day, words with no times) gets null and runs
	 * as written.
	 */
	const hoursLines = (value) => {
		const text = String(value ?? '');
		if (text.includes('\n')) return null;
		const parts = text.split(CLOCK_RANGE);
		if (parts.length < 5) return null;
		const lines = [[parts[0], parts[1]]];
		for (let i = 2; i < parts.length - 1; i += 2) {
			const turn = /^([,;])[ \t\u00a0\u202f]+(.*\p{L}.*)$/su.exec(parts[i]);
			if (!turn) return null;
			lines[lines.length - 1].push(turn[1]);
			lines.push([turn[2], parts[i + 1]]);
		}
		lines[lines.length - 1].push(parts[parts.length - 1]);
		return lines;
	};
</script>

<!-- An email address breaks preferentially after its @, and a range of times ("10 am–2 pm") stays
     on one line while the words around it wrap; unlinked hours for several days take a line a day. The words stay the
     same to copy or hear. -->
{#snippet ranges(parts)}{#each parts as part, i (i)}{#if i % 2}<bdo dir="ltr" class="facts__range">{part}</bdo>{:else}{part}{/if}{/each}{/snippet}
{#snippet address(value, link)}{#if emailish(value, link)}{#each String(value).split(/(?<=@)/) as part, i (i)}{#if i}<wbr />{/if}{part}{/each}{:else if !has(link) && hoursLines(value)}{#each hoursLines(value) as line, i (i)}<span class="facts__line">{@render ranges(line)}</span>{/each}{:else}{@render ranges(String(value).split(CLOCK_RANGE))}{/if}{/snippet}

<!-- With no fact to show the block is left out, heading and frame too; in Edit it stays to be filled. -->
{#if shown.length || so_editing}
<div class={['facts', `facts--tone-${variant_tone}`, `facts--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(heading)}
		<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['facts__heading', so_o?.heading]}>{heading}</svelte:element>
	{/if}
	{#if shown.length}
		<ul role="list" class={['facts__list', so_o?.list]}>
			{#each items ?? [] as item (item.id)}
				{#if shown.includes(item)}
					<li class={['facts__row', so_o?.row, so_oi?.[item.id]?.row]}>
						{#if showIcons && has(item.icon)}<span class={['facts__icon', so_o?.icon, so_oi?.[item.id]?.icon]} aria-hidden="true"><SoIcon name={item.icon} class="facts__glyph" /></span>{/if}
						<div class="facts__text">
							{#if has(item.label)}<p data-so-text={so_text?.('items.label', item.id)} class={['facts__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</p>{/if}
							<p class={['facts__value', so_o?.value, so_oi?.[item.id]?.value]}>
								{#if has(item.link)}
									<SoLink data-so-text={so_text?.('items.value', item.id)} link={item.link} appearance="link" class="facts__link"><span dir={number(item.value) ? 'ltr' : 'auto'}>{@render address(item.value, item.link)}</span></SoLink>
								{:else}
									<span data-so-text={so_text?.('items.value', item.id)} dir={number(item.value) ? 'ltr' : 'auto'}>{@render address(item.value, item.link)}</span>
								{/if}
							</p>
						</div>
					</li>
				{/if}
			{/each}
		</ul>
	{/if}
</div>
{/if}

<style>
	/* The panel: a quiet frame on the theme's surface. The open list has none, until a tone gives it a ground. */
	.facts {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
		color: var(--so-color-text);
	}
	.facts:where(.facts--layout-default, .facts--layout-grid) {
		padding: var(--so-space-lg);
		background: var(--so-color-surface);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-lg);
	}
	.facts:where(.facts--tone-muted) {
		padding: var(--so-space-lg);
		background: var(--so-color-surface-alt);
		border: 1px solid transparent;
		border-radius: var(--so-radius-lg);
	}
	.facts:where(.facts--tone-inverse) {
		padding: var(--so-space-lg);
		color: var(--so-color-on-inverse);
		background: var(--so-color-inverse);
		border: 1px solid transparent;
		border-radius: var(--so-radius-lg);
	}
	.facts__heading {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}

	/* The facts: each a row of icon and text, ruled off from the one before. */
	.facts__list {
		--fact-width: 14;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		margin: 0;
	}
	.facts__row {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-md);
		padding-block: var(--so-space-md);
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		min-width: 0;
	}
	.facts__row:where(:first-child) {
		border-block-start: 0;
		padding-block-start: 0;
	}
	.facts__row:where(:last-child) {
		padding-block-end: 0;
	}
	/* A line icon in the brand colour, the same mark wherever practical facts are listed. */
	.facts__icon {
		display: flex;
		flex: none;
		align-items: center;
		justify-content: center;
		width: 1.5rem;
		height: 1.5rem;
		color: var(--so-color-brand);
	}
	/* The mark a little over the text's size, sized on its own box rather than the tile's type. */
	:where(.facts__icon) :global(.facts__glyph) {
		inline-size: 1.5rem;
		block-size: 1.5rem;
	}
	:where(.facts--tone-inverse) .facts__icon {
		color: var(--so-color-accent);
	}
	.facts__text {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.facts__label {
		margin: 0;
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:where(.facts--tone-inverse) .facts__label {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	.facts__value {
		margin: 0;
		white-space: pre-line;
		overflow-wrap: anywhere;
	}
	/* A fingertip each way: a short number ("999") still takes a full target, its digits at the line's start. */
	:where(.facts__value) :global(.facts__link) {
		display: inline-flex;
		align-items: center;
		justify-content: flex-start;
		min-height: 2.75rem;
		min-inline-size: 2.75rem;
		max-inline-size: 100%;
	}
	.facts__value :where(span[dir="ltr"]) {
		unicode-bidi: isolate-override;
	}
	.facts__range {
		display: inline-block;
		max-width: 100%;
		vertical-align: bottom;
	}
	.facts__line {
		display: block;
	}

	/* On a phone the panel and its rows tighten a step, so the facts keep their width. */
	@media (max-width: 479.98px) {
		.facts:where(.facts--layout-default, .facts--layout-grid, .facts--tone-muted, .facts--tone-inverse) {
			padding: var(--so-space-md);
		}
		.facts__row:where(:not(:first-child)) {
			padding-block-start: var(--so-space-sm);
		}
		.facts__row:where(:not(:last-child)) {
			padding-block-end: var(--so-space-sm);
		}
	}

	/* The grid follows the panel width, including in a narrow slot on a wide screen. */
	:where(.facts--layout-grid) .facts__list {
		grid-template-columns: repeat(auto-fit, minmax(min(100%, max(var(--fact-width) * 1rem, 50% - var(--so-space-lg))), 1fr));
		gap: var(--so-space-lg);
	}
	:where(.facts--layout-grid) .facts__row {
		padding-block: 0;
		border-block-start: 0;
	}
	:where(.facts--layout-grid) .facts__row:where(:last-child:nth-child(odd)) {
		grid-column: 1 / -1;
	}
	/* Exactly three can make one even row, but only if all three fit. */
	:where(.facts--layout-grid) .facts__list:where(:has(> :nth-child(3):last-child)) {
		display: flex;
		flex-wrap: wrap;
	}
	:where(.facts--layout-grid) .facts__row {
		flex: 1 1 min(100%, var(--fact-width) * 1rem);
	}

	/* The open version sits directly on the containing band's ground, even on a dark or brand band. */
	.facts:where(.facts--layout-list.facts--tone-default) {
		color: inherit;
		--so-surface-ink: currentColor;
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
	}
	:where(.facts--layout-list.facts--tone-default) .facts__icon,
	:where(.facts--layout-list.facts--tone-default) .facts__label {
		color: inherit;
	}
</style>
