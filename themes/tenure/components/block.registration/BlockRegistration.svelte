<script>
	/**
	 * The registration block: the firm's (or an adviser's) regulatory status as a ledger, so a visitor can check it.
	 * An ink rule, the statement in the serif, then the register and number as label and value, then up to three links
	 * to where it can be verified. Its wording ships as bracketed placeholders; while any remain, the editor shows a
	 * note asking for the real details, which the published site never shows.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		label = 'Regulatory information',
		statement = 'Your firm’s legal name, who authorises and regulates it, and for what.',
		details = [
			{ id: 'item-1', label: 'Register', value: 'Your regulator’s public register' },
			{ id: 'item-2', label: 'Registration number', value: 'Your registration number' }
		],
		links = [],
		placeholderNote = 'Before you publish, replace this with your firm’s legal name, its regulator, the register and your number.',
		variant_tone = 'default',
		so_text,
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const rows = $derived((Array.isArray(details) ? details : []).filter((row) => has(row?.label) || has(row?.value)));
	const verify = $derived((Array.isArray(links) ? links : []).filter((item) => has(item?.label)));
	const bracketed = $derived([statement, ...rows.map((r) => r.value)].some((v) => typeof v === 'string' && /\[[^\]]+\]|demonstration firm|^Your /.test(v)));
</script>

<div
	class={['registration', `registration--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
>
	{#if has(label)}<p data-so-text={so_text?.('label')} class={['registration__label', so_o?.label]}>{label}</p>{/if}
	{#if has(statement)}<p data-so-text={so_text?.('statement')} class={['registration__statement', so_o?.statement]}>{statement}</p>{/if}
	{#if rows.length}
		<dl class={['registration__details', so_o?.details]}>
			{#each rows as row (row.id)}
				<div class={['registration__row', so_o?.detailRow]}>
					<dt data-so-text={so_text?.('details.label', row.id)} class="registration__term">{row.label}</dt>
					<dd data-so-text={so_text?.('details.value', row.id)} class={['registration__value', so_o?.value]}>{row.value}</dd>
				</div>
			{/each}
		</dl>
	{/if}
	{#if verify.length}
		<ul class={['registration__links', so_o?.links]}>
			{#each verify as item (item.id)}
				<li><SoLink data-so-text={so_text?.('links.label', item.id)} link={item.link} appearance="text" class={['registration__link', so_o?.link]}>{item.label}</SoLink></li>
			{/each}
		</ul>
	{/if}
	{#if so_editing && bracketed && has(placeholderNote)}
		<p class="registration__note" data-so-text={so_text?.('placeholderNote')}>{placeholderNote}</p>
	{/if}
</div>

<style>
	.registration {
		--registration-quiet: var(--so-color-muted);
		--registration-rule: var(--so-color-border);
		--registration-edge: var(--so-color-text);
		display: grid;
		gap: var(--so-space-sm);
		max-width: var(--so-container-reading);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--registration-edge);
		color: var(--so-color-text);
	}
	.registration--tone-muted {
		padding: var(--so-space-md) var(--so-space-lg) var(--so-space-lg);
		background-color: var(--so-color-surface-alt);
	}
	.registration--tone-inverse {
		--registration-quiet: color-mix(in srgb, var(--so-color-on-inverse) 80%, transparent);
		--registration-rule: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--registration-edge: var(--so-color-on-inverse);
		padding: var(--so-space-md) var(--so-space-lg) var(--so-space-lg);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.registration__label {
		color: var(--registration-quiet);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.registration__statement {
		font-family: var(--so-font-display);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: 1.4;
	}
	.registration__details {
		margin: 0;
	}
	.registration__row {
		display: grid;
		gap: 2px var(--so-space-md);
		padding-block: var(--so-space-sm);
		border-block-start: 1px solid var(--registration-rule);
	}
	.registration__term {
		color: var(--registration-quiet);
		font-size: var(--so-text-small-size);
	}
	.registration__value {
		margin: 0;
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
	}
	.registration__links {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--so-space-lg);
		margin: 0;
		padding: 0;
		list-style: none;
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
	@media (min-width: 640px) {
		.registration__row {
			grid-template-columns: minmax(9rem, 1fr) 2fr;
		}
	}
</style>
