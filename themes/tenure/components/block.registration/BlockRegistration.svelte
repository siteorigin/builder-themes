<script>
	/** Show the record and its sources together. The reminder is only for
	 * the person editing the site and never becomes part of the record.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		label = 'Regulatory information',
		statement = 'Your firm’s legal name, who authorises and regulates it, and for what.',
		details,
		date = '',
		links,
		placeholderNote = 'Before you publish, replace this with your firm’s legal name, its regulator, the register and your number.',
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

	const inset = $derived(variant_tone === 'muted' || variant_tone === 'inverse');
	const rows = $derived((details ?? []).filter((row) => has(row.label) || has(row.value)));
	// Keep a single line of an unfinished pair readable, with no empty term.
	const paired = $derived(rows.every((row) => has(row.label) && has(row.value)));
	const visible = (item) => has(item.label) && (has(item.link) || so_editing);
	const sources = $derived((links ?? []).some(visible));
	const reminder = $derived(so_editing && has(placeholderNote) &&
		[statement, ...rows.flatMap((row) => [row.label, row.value])].some((value) =>
			/\[[^\]]+\]|demonstration firm|^Example\b|^Your (firm’s legal name|regulator’s public register|registration number)/i.test(value)
		)
	);
	const empty = $derived(!has(label) && !has(statement) && !rows.length && !has(date) && !sources && !reminder);
</script>

<div
	class={['registration', variant_tone === 'default' && 'registration--ruled', inset && 'registration--tone-' + variant_tone, so_o?.root, className]}
	id={so_id} hidden={empty} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if has(label)}<p data-so-text={so_text?.('label')} class={['registration__label', so_o?.label]}>{label}</p>{/if}
	{#if has(statement)}<p data-so-text={so_text?.('statement')} class={['registration__statement', so_o?.statement]}>{statement}</p>{/if}
	{#if rows.length}
		<svelte:element this={paired ? 'dl' : 'div'} class={['registration__details', so_o?.details]}>
			{#each details as row (row.id)}
				{#if has(row.label) || has(row.value)}
					<div class={['registration__row', variant_layout === 'default' && 'registration__row--pair', so_o?.detailRow, so_oi?.[row.id]?.detailRow]}>
						{#if has(row.label)}
							<svelte:element this={paired ? 'dt' : 'p'} data-so-text={so_text?.('details.label', row.id)} class={['registration__term', so_o?.term, so_oi?.[row.id]?.term]}>{row.label}</svelte:element>
						{/if}
						{#if has(row.value)}
							<svelte:element this={paired ? 'dd' : 'p'} data-so-text={so_text?.('details.value', row.id)} class={['registration__value', so_o?.value, so_oi?.[row.id]?.value]}><bdi>{row.value}</bdi></svelte:element>
						{/if}
					</div>
				{/if}
			{/each}
		</svelte:element>
	{/if}
	{#if has(date)}<p data-so-text={so_text?.('date')} class={['registration__date', so_o?.date]}>{date}</p>{/if}
	{#if sources}
		<ul class={['registration__links', so_o?.links]} role="list">
			{#each links as item (item.id)}
				{#if visible(item)}
					<li>
						<SoLink data-so-text={so_text?.('links.label', item.id)} link={item.link} appearance="text" class={['registration__link', so_o?.link, so_oi?.[item.id]?.link]}>{item.label}</SoLink>
					</li>
				{/if}
			{/each}
		</ul>
	{/if}
	{#if reminder}
		<p class="registration__note" data-so-text={so_text?.('placeholderNote')}>{placeholderNote}</p>
	{/if}
</div>

<style>
	:where(.registration) {
		--registration-line: color-mix(in srgb, currentColor 24%, transparent);
	}
	.registration {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-width: 0;
		overflow-wrap: anywhere;
		container: registration / inline-size;
	}
	.registration:where([hidden]) {
		display: none;
	}
	/* The ruled and plain treatments sit on their parent's paper. Keep
	   its ink and links too, including inside a plaque. */
	:where(.registration--ruled) {
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid currentColor;
	}
	:where(.registration--tone-muted, .registration--tone-inverse) {
		padding: min(8%, var(--so-space-lg));
		border-radius: var(--so-radius-sm);
	}
	:where(.registration--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.registration--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:where(.registration) :global(.registration__link) {
		align-self: flex-start;
		max-width: 100%;
	}
	:where(.registration--tone-inverse) :global(.registration__link) {
		color: inherit;
	}
	.registration__label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.registration__statement {
		max-width: var(--so-container-reading);
		white-space: pre-line;
		text-wrap: pretty;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.registration__details {
		--registration-share: 35;
		margin: 0;
	}
	.registration__row {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xs) var(--so-space-md);
		padding-block: var(--so-space-sm);
		border-block-start: 1px solid var(--registration-line);
	}
	.registration__term,
	.registration__date {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.registration__date,
	.registration__value {
		font-variant-numeric: tabular-nums;
	}
	.registration__value {
		margin: 0;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	.registration__links {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--so-space-lg);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.registration__links > :where(li) {
		min-width: 0;
	}
	:where(.registration__links) :global(.registration__link) {
		font-size: var(--so-text-small-size);
	}
	.registration__note {
		padding: var(--so-space-xs) var(--so-space-sm);
		border: 1px dashed currentColor;
		border-radius: var(--so-radius-sm);
		font-size: var(--so-text-small-size);
	}
	@container registration (min-width: 26rem) {
		.registration__row--pair:where(:has(> :nth-child(2))) {
			grid-template-columns: calc(var(--registration-share) * 1%) minmax(0, 1fr);
			align-items: baseline;
		}
	}
</style>
