<script>
	/**
	 * A public proof sheet. The picture opens the viewer and its label marks the frame.
	 * Native checkboxes also work on a page without scripts. In print, keep the marked
	 * frames, or the whole sheet when nothing is marked. No choices leave the page.
	 */
	import { has } from '../runtime/util.js';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';
	import SoAction from '../runtime/Action.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = '',
		heading = 'Choose your prints',
		headingLevel = 'h2',
		lead = 'Open a photograph to see it full size. Tick the references you’d like to keep.',
		frames = [],
		limit = 0,
		openImage = true,
		countLabel = 'Selected',
		filterLabel = 'Selected only',
		clearLabel = 'Clear selection',
		copyLabel = 'Copy references',
		note = '',
		emptyNote = '',
		variant_layout = 'sheet',
		variant_fit = 'whole',
		variant_tone = 'default',
		slot_after,
		so_text,
		so_o,
		so_oi,
		so_id,
		so_editing,
		so_eager,
		so_appear,
		so_stagger,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const text = visitorText();
	const textLang = visitorTextLang();
	const pictures = $derived((frames ?? []).filter((frame) => has(frame.image)));
	const first = $derived(so_eager && pictures[0]);
	const sheet = $derived(so_editing || pictures.length > 0);
	const intro = $derived(has(eyebrow) || has(heading) || has(lead));
	const empty = $derived(!sheet && !has(emptyNote) && !(headingLevel === 'h1' && has(heading)) && !slot_after);

	// Number the original places, including gaps. A missing file never renumbers the
	// others. Distinguish repeated file names when two rolls share a reference.
	const number = (i) => String(i + 1).padStart(2, '0');
	const references = $derived.by(() => {
		const names = (frames ?? []).map((frame, i) => frame.reference?.trim() || number(i));
		const repeat = new Set(names).size < names.length;
		return new Map((frames ?? []).map((frame, i) => [frame.id, repeat ? `${number(i)} · ${names[i]}` : names[i]]));
	});

	let marked = $state([]);
	let favourites = $state(false);
	const chosen = $derived(pictures.filter((frame) => marked.includes(frame.id)));
	const maximum = $derived(Math.min(Math.max(0, Math.floor(Number(limit) || 0)) || pictures.length, pictures.length));
	const full = $derived(chosen.length >= maximum);
	const filtered = $derived(favourites && chosen.length > 0 && has(filterLabel));
	const selection = $derived(chosen.map((frame) => references.get(frame.id)).join('\n'));
	let status = $state('');
	let attempt = 0;
	function change(next) {
		attempt++;
		status = '';
		marked = next;
		if (!next.length) favourites = false;
	}
	function toggle(id, checked) {
		change(checked ? [...marked, id] : marked.filter((key) => key !== id));
	}
	async function copy() {
		if (!selection || so_editing) return;
		const current = ++attempt;
		status = '';
		try {
			await navigator.clipboard.writeText(selection);
			if (current === attempt) status = 'actionCopied';
		} catch {
			// The list remains selectable when the browser has no clipboard access.
			if (current === attempt) status = 'actionCopyFailed';
		}
	}

	const sizes = $derived(variant_layout === 'rows' ? '(min-width: 768px) 35vw, 50vw' : '(min-width: 1024px) 33vw, (min-width: 560px) 50vw, 100vw');
</script>

{#if !empty}
	<section class={['proofs', 'so-section', `proofs--tone-${variant_tone}`, `proofs--layout-${variant_layout}`, variant_fit === 'crop' && 'proofs--crop', so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
		<div class={['proofs__inner', so_o?.container]}>
			{#if intro}
				<div class={['proofs__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p class={['proofs__eyebrow', so_o?.eyebrow]} data-so-text={so_text?.('eyebrow')}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} class={['proofs__heading', so_o?.heading]} data-so-text={so_text?.('heading')}>{heading}</svelte:element>
					{/if}
					{#if has(lead) && sheet}<p class={['proofs__lead', so_o?.lead]} data-so-text={so_text?.('lead')}>{lead}</p>{/if}
				</div>
			{/if}
			{#if sheet}
				<div class={['proofs__tools', so_o?.tools]}>
					<p class="proofs__count" aria-live="polite" aria-atomic="true" id={`${uid}-count`}>
						{countLabel} <bdi dir="ltr">{chosen.length} / {maximum}</bdi>
					</p>
					{#if has(filterLabel)}
						<button type="button" aria-pressed={filtered} class="proofs__button" disabled={so_editing || !chosen.length}
							onclick={() => (favourites = !filtered)}>{filterLabel}</button>
					{/if}
					{#if has(clearLabel)}
						<button type="button" class="proofs__button" aria-disabled={!chosen.length} disabled={so_editing}
							onclick={() => change([])}>{clearLabel}</button>
					{/if}
				</div>
				<ul class={['proofs__grid', so_o?.grid]} role="list" style:--proofs-count={filtered ? chosen.length : pictures.length || 1}>
					{#each frames ?? [] as frame (frame.id)}
						{@const selected = marked.includes(frame.id)}
						{#if (has(frame.image) || so_editing) && (!filtered || selected)}
							{@const reference = references.get(frame.id)}
							{@const caption = has(frame.caption) ? frame.caption : frame.image?.alt}
							<li class={['proofs__item', so_o?.item, so_oi?.[frame.id]?.item]}>
								<div class={['proofs__picture', so_o?.picture, so_oi?.[frame.id]?.picture]}>
									<SoAction mode={openImage ? 'image' : 'none'} image={frame.image} group={[uid, 'proofs']}>
										<figure class="proofs__figure">
											<SoImage image={frame.image} eager={frame === first} {sizes} class={['proofs__image', so_o?.image, so_oi?.[frame.id]?.image]} />
											<figcaption class="so-visually-hidden">{reference}{#if has(caption)} · {caption}{/if}</figcaption>
										</figure>
									</SoAction>
								</div>
								<label class={['proofs__label', so_o?.label, so_oi?.[frame.id]?.label]}>
									<input class="proofs__check" type="checkbox" checked={selected} disabled={so_editing || (!selected && full)}
										aria-describedby={limit > 0 ? `${uid}-count` : undefined}
										onchange={(event) => toggle(frame.id, event.currentTarget.checked)} />
									<span class="proofs__box" aria-hidden="true"></span>
									<span class="proofs__words">
										<bdi class={['proofs__ref', so_o?.reference, so_oi?.[frame.id]?.reference]}>{reference}</bdi>
										{#if has(frame.caption)}
											<span class={['proofs__caption', so_o?.caption, so_oi?.[frame.id]?.caption]} data-so-text={so_text?.('frames.caption', frame.id)}>{frame.caption}</span>
										{:else if has(caption)}
											<span class="so-visually-hidden">{caption}</span>
										{/if}
									</span>
								</label>
							</li>
						{/if}
					{/each}
				</ul>
				{#if chosen.length}
					<div class={['proofs__selected', so_o?.selected]}>
						<p class="proofs__refs"><bdi>{selection}</bdi></p>
						{#if has(copyLabel)}
							<button type="button" class="proofs__button" onclick={copy}>{copyLabel}</button>
							<span class="proofs__status" role="status" lang={status ? textLang(status) : undefined}>{status ? text()[status] : ''}</span>
						{/if}
					</div>
				{/if}
				{#if has(note)}<p class={['proofs__note', so_o?.note]} data-so-text={so_text?.('note')}>{note}</p>{/if}
			{:else if has(emptyNote)}
				<p class={['proofs__note', so_o?.emptyNote]} data-so-text={so_text?.('emptyNote')}>{emptyNote}</p>
			{/if}
			{@render slot_after?.()}
		</div>
	</section>
{/if}

<style>
	.proofs {
		--proofs-rule: var(--so-color-border);
		--proofs-quiet: var(--so-color-muted);
		--proofs-paper: var(--so-color-surface);
		background: var(--nested-ground, var(--so-color-background));
		color: var(--so-color-text);
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		align-content: center;
		overflow-wrap: anywhere;
	}
	.proofs:where(.proofs--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.proofs:where(.proofs--tone-inverse) {
		--proofs-rule: color-mix(in srgb, var(--so-color-on-inverse) 25%, transparent);
		--proofs-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
		--proofs-paper: color-mix(in srgb, var(--so-color-on-inverse) 6%, var(--so-color-inverse));
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.proofs__inner {
		container: proofs / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		width: 100%;
		min-width: 0;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.proofs__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
	}
	.proofs__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		color: var(--proofs-quiet);
	}
	.proofs__heading {
		max-width: 24ch;
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.proofs__lead {
		max-width: 54ch;
		color: var(--proofs-quiet);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}
	@container proofs (min-width: 48rem) {
		.proofs__intro:where(:has(.proofs__heading)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.proofs__intro:has(.proofs__heading)) .proofs__lead {
			grid-column: 2;
			grid-row: 1 / span 2;
			align-self: end;
		}
	}

	.proofs__tools,
	.proofs__selected,
	.proofs__label,
	.proofs__note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
	}
	.proofs__tools,
	.proofs__selected {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0 var(--so-space-lg);
		padding-block-start: var(--so-space-xs);
		border-block-start: 1px solid currentColor;
	}
	.proofs__count,
	.proofs__refs {
		margin-inline-end: auto;
		max-width: 100%;
	}
	.proofs__refs {
		flex: 1 1 30ch;
		white-space: pre-line;
		user-select: all;
	}
	.proofs__status {
		flex-basis: 100%;
		text-align: end;
	}
	.proofs__button {
		min-width: min(100%, 44px);
		min-height: 44px;
		max-width: 100%;
		padding: var(--so-space-xs) 0;
		font: inherit;
		color: inherit;
		border: 0;
		background: transparent;
		text-decoration: underline;
		text-underline-offset: 0.2em;
		text-align: start;
		overflow-wrap: anywhere;
		cursor: pointer;
	}
	.proofs__button:where(:disabled, [aria-disabled='true']) {
		color: var(--proofs-quiet);
		cursor: default;
		text-decoration: none;
	}
	.proofs__button:where([aria-pressed='true']) {
		text-decoration-thickness: 2px;
	}
	.proofs__button:where([aria-pressed='true'])::before {
		content: '✓ ' / '';
	}
	@media (hover: hover) {
		.proofs__button:where(:enabled:not([aria-disabled='true']):hover) {
			text-decoration-thickness: 2px;
		}
	}
	.proofs__button:where(:focus-visible),
	.proofs__label:where(:has(:focus-visible)),
	.proofs__picture:where(:has(:focus-visible)) {
		outline: 2px solid currentColor;
		outline-offset: 3px;
	}
	:where(.proofs__picture) > :global(.so-action--image:where(:focus-visible)) {
		outline: none;
	}
	:where(:global(:root:not(.so-js))) .proofs__tools {
		display: none;
	}

	/* One file per frame, in roll order. A short selection opens up across the sheet. */
	.proofs__grid {
		--proofs-columns: 4;
		--proofs-across: 2;
		display: grid;
		grid-template-columns: repeat(min(var(--proofs-columns), var(--proofs-across), var(--proofs-count)), minmax(0, 1fr));
		gap: var(--so-space-lg) var(--so-grid-gutter);
		padding: 0;
		margin: 0;
		list-style: none;
	}
	.proofs__item {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.proofs__picture {
		position: relative;
		width: 100%;
		min-width: 0;
	}
	.proofs__figure {
		aspect-ratio: 3 / 2;
		margin: 0;
		overflow: hidden;
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
		background: var(--proofs-paper);
	}
	:where(.proofs__figure) :global(.proofs__image) {
		width: 100%;
		height: 100%;
		display: block;
		object-fit: contain;
	}
	:where(.proofs--crop .proofs__figure) :global(.proofs__image) {
		object-fit: cover;
	}
	:where(.proofs__picture) > :global(.so-action--image) {
		display: block;
		width: 100%;
	}
	:where(.proofs__picture) > :global(.so-action--image)::after {
		display: none;
	}
	@container proofs (width < 17rem) {
		.proofs__grid {
			--proofs-across: 1;
		}
	}
	@container proofs (min-width: 36rem) {
		.proofs__grid {
			--proofs-across: 3;
		}
	}
	@container proofs (min-width: 56rem) {
		.proofs__grid {
			--proofs-across: 6;
		}
	}
	:where(.proofs--layout-rows) .proofs__grid {
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-md);
	}
	:where(.proofs--layout-rows) .proofs__item {
		border-block-end: 1px solid var(--proofs-rule);
		padding-block-end: var(--so-space-md);
	}
	@container proofs (min-width: 18rem) {
		:where(.proofs--layout-rows) .proofs__item {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
			gap: var(--so-grid-gutter);
			align-items: center;
		}
	}

	/* The check and caption together make one full-width target, separate from the viewer. */
	.proofs__label {
		position: relative;
		display: flex;
		align-items: baseline;
		gap: var(--so-space-xs);
		min-height: 44px;
		padding-block: var(--so-space-sm);
	}
	.proofs__check {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		opacity: 0;
		cursor: pointer;
	}
	.proofs__box {
		direction: ltr;
		display: inline-block;
		flex: none;
		width: 1em;
		aspect-ratio: 1;
		border: 1px solid currentColor;
		transform: translateY(0.12em);
	}
	.proofs__check:where(:disabled) + :where(.proofs__box) {
		border-style: dashed;
	}
	.proofs__check:where(:disabled) {
		cursor: default;
	}
	.proofs__check:where(:checked) + :where(.proofs__box)::after {
		content: '';
		display: block;
		width: 40%;
		height: 75%;
		border-block-end: 2px solid currentColor;
		border-inline-end: 2px solid currentColor;
		transform: translate(72%, 4%) rotate(45deg);
	}
	.proofs__words {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--so-space-sm);
		min-width: 0;
		align-items: baseline;
	}
	.proofs__ref {
		font-weight: var(--so-text-h3-weight);
	}
	.proofs__caption,
	.proofs__note {
		color: var(--proofs-quiet);
		max-width: 62ch;
	}
	@media print {
		.proofs__tools,
		.proofs__selected,
		.proofs__grid:where(:has(:checked)) > :where(.proofs__item:not(:has(:checked))) {
			display: none;
		}
		.proofs__item {
			break-inside: avoid;
		}
	}
</style>
