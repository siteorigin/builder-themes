<script>
	/**
	 * A working document, with its contents set in the margin. The index and the document draw
	 * from the same list. A paragraph without a title stays in the text and takes no number.
	 * Each guide has its own fragment names, even when the same guide is placed twice.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoIcon from '../runtime/Icon.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		indexLabel = 'Contents',
		note = '',
		sections,
		headingLevel = 'h2',
		numbered = true,
		pinIndex = true,
		backLabel = 'Back to contents',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_editing = false,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const named = $derived(sections.filter((part) => has(part.title)));
	const indexed = $derived(variant_layout !== 'reading' && named.length > 1);
	const number = (part) => String(named.indexOf(part) + 1).padStart(2, '0');
	const target = (part) => `${uid}-entry-${number(part)}`;
	const present = (part) => has(part.title) || has(part.body);
</script>

{#if sections.some(present) || so_editing}
<section
	class={['guide', 'so-section', `guide--tone-${variant_tone}`, `guide--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['guide__inner', so_o?.container]}>
		{#if indexed}
			<nav
				id={`${uid}-index`} tabindex="-1" aria-labelledby={has(indexLabel) ? `${uid}-label` : undefined}
				class={['guide__index', pinIndex && 'guide__index--pinned', so_o?.index]}
			>
				{#if has(indexLabel)}
					<p id={`${uid}-label`} data-so-text={so_text?.('indexLabel')} class={['guide__label', so_o?.indexLabel]}>{indexLabel}</p>
				{/if}
				<ol class="guide__list">
					{#each sections as part (part.id)}
						{#if has(part.title)}
							<li class="guide__entry">
								<SoLink link={{ href: `#${target(part)}` }} appearance="plain" class={['guide__jump', so_o?.jump]}>
									{#if numbered}<span aria-hidden="true" class="guide__position">{number(part)}</span>{/if}
									<span class="guide__name">{part.title}</span>
								</SoLink>
							</li>
						{/if}
					{/each}
				</ol>
			</nav>
		{/if}
		<div class={['guide__document', so_o?.document]}>
			{#if has(note)}<p data-so-text={so_text?.('note')} class={['guide__note', so_o?.note]}>{note}</p>{/if}
			{#each sections as part (part.id)}
				{#if present(part)}
					<div class={['guide__section', so_o?.section, so_oi?.[part.id]?.section]}>
						{#if has(part.title)}
							<svelte:element
								this={headingLevel} id={indexed ? target(part) : undefined} tabindex={indexed ? -1 : undefined}
								class={['guide__heading', so_o?.heading, so_oi?.[part.id]?.heading]}
							>
								{#if numbered}<span aria-hidden="true" class={['guide__number', so_o?.number, so_oi?.[part.id]?.number]}>{number(part)}</span>{/if}
								<span data-so-text={so_text?.('sections.title', part.id)}>{part.title}</span>
							</svelte:element>
						{/if}
						{#if has(part.body)}
							<div class={['guide__body', so_o?.body, so_oi?.[part.id]?.body]}>
								<SoRichText data-so-text={so_text?.('sections.body', part.id)} value={part.body} />
							</div>
						{/if}
					</div>
				{/if}
			{/each}
			{#if indexed && has(backLabel)}
				<SoLink link={{ href: `#${uid}-index` }} appearance="plain" class={['guide__back', so_o?.back]}>
					<SoIcon name="arrow-up" />
					<span class="guide__name" data-so-text={so_text?.('backLabel')}>{backLabel}</span>
				</SoLink>
			{/if}
		</div>
	</div>
</section>
{/if}

<style>
	:where(.guide--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.guide--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.guide--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.guide {
		--guide-rule: color-mix(in srgb, currentColor 22%, transparent);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	.guide__inner {
		--guide-share: 4;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xl);
		align-items: start;
		max-width: var(--so-container-reading);
		margin-inline: auto;
	}
	.guide__index,
	.guide__document {
		min-width: 0;
		border-block-start: 1px solid currentColor;
	}
	.guide__label,
	.guide__note {
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--guide-rule);
	}
	.guide__label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	.guide__list {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.guide__entry {
		border-block-end: 1px solid var(--guide-rule);
	}
	:where(.guide__entry) :global(.guide__jump),
	:where(.guide__document) :global(.guide__back) {
		display: flex;
		align-items: baseline;
		gap: var(--so-space-md);
		min-height: 44px;
		scroll-margin-block-start: calc(var(--so-header-offset, 4.5rem) + 1rem);
		padding-block: var(--so-space-sm);
		color: inherit;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		text-decoration: none;
	}
	.guide__name {
		min-width: 0;
		text-decoration: underline;
		text-underline-offset: 0.19em;
		text-decoration-color: color-mix(in srgb, currentColor 42%, transparent);
	}
	.guide__number,
	.guide__position {
		flex: none;
		font-variant-numeric: tabular-nums;
		color: var(--so-color-brand);
	}
	.guide__position,
	.guide__note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
	}
	.guide__note {
		color: var(--so-color-muted);
	}
	:where(.guide--tone-inverse) :is(.guide__label, .guide__note, .guide__position, .guide__number) {
		color: inherit;
	}

	.guide__section {
		min-width: 0;
		padding-block: var(--so-space-lg) var(--so-space-xl);
		border-block-end: 1px solid var(--guide-rule);
	}
	.guide__section:where(:last-child) {
		padding-block-end: 0;
		border-block-end: 0;
	}
	.guide__heading {
		display: flex;
		align-items: baseline;
		gap: var(--so-space-md);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: balance;
		break-after: avoid;
	}
	.guide__heading > :where(span) {
		min-width: 0;
	}
	.guide__number {
		font-size: 0.8em;
	}
	.guide__body {
		max-width: 34em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	:where(.guide__heading) + .guide__body {
		margin-block-start: var(--so-space-md);
	}
	.guide__body :global(:where(h2, h3)) {
		font-size: 1.125em;
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		break-after: avoid;
	}
	:where(.guide__document) :global(.guide__back) {
		margin-block-start: var(--so-space-md);
		width: fit-content;
		max-width: 100%;
		align-items: center;
	}
	:where(.guide__document) :global(:where(.guide__back) .so-icon) {
		flex: none;
	}
	:where(.guide) :global(:is(.guide__jump, .guide__back):where(:focus-visible)),
	.guide__heading:where(:focus-visible),
	.guide__index:where(:focus-visible) {
		outline: 2px solid currentColor;
		outline-offset: 3px;
	}
	@media (hover: hover) {
		:global(:where(.guide__jump:hover, .guide__back:hover)) .guide__name {
			text-decoration-color: currentColor;
			text-decoration-thickness: 2px;
		}
	}
	@media (min-width: 1024px) {
		:where(.guide--layout-default) .guide__inner:where(:has(> .guide__index)) {
			--guide-columns: max(2, var(--so-grid-columns));
			--guide-span: round(max(1, min(var(--guide-columns) - 1, var(--guide-columns) * var(--guide-share) / 12)), 1);
			max-width: var(--so-container-content);
			grid-template-columns: repeat(var(--guide-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.guide--layout-default) .guide__index {
			grid-column: 1 / calc(var(--guide-span) + 1);
		}
		:where(.guide--layout-default .guide__index) + .guide__document {
			grid-column: calc(var(--guide-span) + 1) / -1;
		}
	}
	@media screen and (min-width: 1024px) and (min-height: 38rem) {
		/* A long index scrolls with the page, so the last links are always reachable. */
		:where(.guide--layout-default) .guide__index--pinned:where(:not(:has(.guide__entry:nth-child(7)))) {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + 1.5rem);
		}
	}
	@media print {
		.guide__index,
		:where(.guide__document) :global(.guide__back) {
			display: none;
		}
		.guide__inner,
		.guide__document {
			display: block;
		}
	}
</style>
