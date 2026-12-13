<script>
	/**
	 * Scale a pair of weights from either side. Keep each method's last edit when comparing methods.
	 * All the recipes remain legible on paper and before any script runs.
	 */
	import { activeItem, has, itemKey } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Weigh out a brew',
		headingLevel = 'h2',
		lead = '',
		instructions = 'Change either weight to scale the recipe. Amounts round to the nearest hundredth.',
		methods = [],
		baseLabel = 'Ground coffee',
		unit = 'g',
		firstMethod = 1,
		showRatio = true,
		groupLabel = 'Method',
		resetLabel = 'Reset weights',
		invalidMessage = 'Use up to two decimal places. Both weights must be between 0.01 and 99999.99.',
		variant_tone = 'default',
		variant_layout = 'counter',
		so_o,
		so_oi,
		so_id,
		so_text,
		so_appear,
		so_stagger,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const itemHeading = $derived(has(heading) ? `h${Math.min(6, (Number(headingLevel.slice(1)) || 2) + 1)}` : headingLevel);
	const label = $derived(has(baseLabel) ? baseLabel : 'Ground coffee');
	const reset = $derived(has(resetLabel) ? resetLabel : 'Reset weights');
	const error = $derived(has(invalidMessage) ? invalidMessage : 'Use up to two decimal places. Both weights must be between 0.01 and 99999.99.');

	// Store the calculation in hundredths. Even the product of two maximum amounts is a safe integer.
	const valid = (amount) => Number.isSafeInteger(amount) && amount >= 1 && amount <= 9999999;
	const hundredths = (value) => Math.round((Number(value) + Number.EPSILON) * 100);
	const usable = (row) => has(row?.name) && has(row.otherLabel) && valid(hundredths(row.base)) && valid(hundredths(row.other));
	const recipes = $derived(Array.isArray(methods) ? methods.filter(usable) : []);
	const picking = $derived(variant_layout === 'counter' && recipes.length > 1);
	let chosen = $state(null);
	const active = $derived(activeItem(recipes, chosen, Math.max(0, Math.round(firstMethod || 1) - 1)));
	const fieldId = (method, side) => `${uid}-${itemKey(method.id)}-${side}`;

	// A simple ratio, reduced exactly, including proportions such as 3 to 2 or 1 to 16.
	function ratio(method) {
		const base = hundredths(method.base);
		const other = hundredths(method.other);
		let a = base;
		let b = other;
		while (b) [a, b] = [b, a % b];
		return `${base / a} : ${other / a}`;
	}

	// Accept a decimal point or a local decimal separator. Reject grouping and mixed separators.
	function parse(raw) {
		const decimal = raw.trim()
			.replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) % 16))
			.replace(/[,٫]/g, '.');
		return /^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(decimal) ? hundredths(decimal) : 0;
	}

	let edits = $state({});
	function change(method, side, raw) {
		edits = { ...edits, [method.id]: { side, raw } };
	}

	function weights(method) {
		const base = hundredths(method.base);
		const other = hundredths(method.other);
		const original = { base: String(base / 100), other: String(other / 100) };
		const edit = Object.hasOwn(edits, method.id) ? edits[method.id] : null;
		if (!edit) return { ...original, original };
		const amount = parse(edit.raw);
		const fromBase = edit.side === 'base';
		const target = Math.round(fromBase ? amount * other / base : amount * base / other);
		const bad = !valid(amount) || !valid(target);
		const result = bad ? '' : String(target / 100);
		return {
			base: fromBase ? edit.raw : result,
			other: fromBase ? result : edit.raw,
			invalid: bad ? edit.side : null,
			original
		};
	}
</script>

<section
	class={['ratio', 'so-section', `ratio--tone-${variant_tone}`, `ratio--layout-${variant_layout}`, picking && 'ratio--pick', so_o?.root, className]}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
>
	<div class={['ratio__inner', so_o?.container]}>
		{#if has(heading) || has(eyebrow) || has(lead)}
			<div class={['ratio__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p class={['ratio__eyebrow', so_o?.eyebrow]} data-so-text={so_text?.('eyebrow')}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} class={['ratio__heading', so_o?.heading]} data-so-text={so_text?.('heading')}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p class={['ratio__lead', so_o?.lead]} data-so-text={so_text?.('lead')}>{lead}</p>{/if}
				{#if recipes.length && has(instructions)}
					<p class={['ratio__lead', 'ratio__instructions', so_o?.instructions]} data-so-text={so_text?.('instructions')}>{instructions}</p>
				{/if}
			</div>
		{/if}
		{#if recipes.length}
			<div class={['ratio__desk', so_o?.desk]}>
				{#if picking}
					<fieldset class={['ratio__selector', so_o?.selector]}>
						<legend class="so-visually-hidden">{has(groupLabel) ? groupLabel : 'Method'}</legend>
						{#each methods as method (method.id)}
							{#if usable(method)}
								<label class={['ratio__choice', so_o?.choice, so_oi?.[method.id]?.choice]}>
									<input
										class="ratio__radio"
										type="radio"
										name={uid + '-method'}
										value={method.id}
										checked={active === method.id}
										onchange={() => (chosen = method.id)}
									/>
									<span class="ratio__name" data-so-text={so_text?.('methods.name', method.id)}>{method.name}</span>
									{#if showRatio}<bdi dir="ltr" class="ratio__factor">{ratio(method)}</bdi>{/if}
								</label>
							{/if}
						{/each}
					</fieldset>
				{/if}
				<div class="ratio__recipes">
					{#each methods as method (method.id)}
						{#if usable(method)}
							{@const quantities = weights(method)}
							{@const warning = fieldId(method, 'warning')}
							<div class={['ratio__recipe', picking && active !== method.id && 'so-state-off', so_o?.recipe, so_oi?.[method.id]?.recipe]}>
								<div class="ratio__title">
									<svelte:element this={itemHeading} class={['ratio__method', so_o?.method, so_oi?.[method.id]?.method]} data-so-text={picking ? undefined : so_text?.('methods.name', method.id)}>{method.name}</svelte:element>
									{#if showRatio}<bdi dir="ltr" class="ratio__factor">{ratio(method)}</bdi>{/if}
								</div>
								<div class="ratio__balance">
									<div class={['ratio__pair', so_o?.pair]}>
										{#each ['base', 'other'] as side}
											{@const name = side === 'base' ? label : method.otherLabel}
											{@const id = fieldId(method, side)}
											<label class={['ratio__field', so_o?.field]} for={id}>
												<span class={['ratio__label', so_o?.label]}>{name}{#if has(unit)}{' '}<bdi>({unit})</bdi>{/if}</span>
												<input
													class={['ratio__amount', so_o?.amount]}
													id={id}
													type="text"
													inputmode="decimal"
													dir="ltr"
													autocomplete="off"
													aria-label={`${name}${has(unit) ? ' (' + unit + ')' : ''} · ${method.name}`}
													aria-invalid={quantities.invalid === side || undefined}
													aria-describedby={quantities.invalid === side ? warning : undefined}
													value={quantities[side]}
													oninput={(event) => change(method, side, event.currentTarget.value)}
												/>
												<bdi class="ratio__number" dir="ltr">{quantities.invalid ? quantities.original[side] : quantities[side]}</bdi>
											</label>
										{/each}
									</div>
									<p class="ratio__warning" id={warning} role="status" aria-atomic="true">
										{#if quantities.invalid}
											{error}
										{:else}
											<span class="so-visually-hidden">{method.name}. {label} {quantities.base} {unit}. {method.otherLabel} {quantities.other} {unit}.</span>
										{/if}
									</p>
									{#if has(method.note)}
										<p class={['ratio__note', so_o?.note, so_oi?.[method.id]?.note]} data-so-text={so_text?.('methods.note', method.id)}>{method.note}</p>
									{/if}
									<div class="ratio__actions">
										<SoLink appearance="plain" so_control class={['ratio__reset', so_o?.reset]} aria-label={`${reset} · ${method.name}`} onclick={() => delete edits[method.id]}>{reset}</SoLink>
										{#if has(method.actionLabel) && has(method.actionLink)}
											<SoLink appearance="text" link={method.actionLink} class={['ratio__action', so_o?.action, so_oi?.[method.id]?.action]} data-so-text={so_text?.('methods.actionLabel', method.id)}>{method.actionLabel}</SoLink>
										{/if}
									</div>
								</div>
							</div>
						{/if}
					{/each}
				</div>
			</div>
		{/if}
	</div>
</section>

<style>
	.ratio {
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		color: var(--so-color-text);
		background: var(--so-color-background);
	}
	.ratio:where(.ratio--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.ratio:where(.ratio--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(:where(html:not([data-so-editing]))) .ratio:where(:not(:has(.ratio__inner > *))) {
		display: none;
	}
	.ratio__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		container: recipe-scale / inline-size;
	}
	.ratio__intro {
		display: grid;
		gap: var(--so-space-xs);
		max-width: 48rem;
	}
	.ratio__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.ratio--tone-inverse) .ratio__eyebrow {
		color: var(--so-color-accent);
	}
	.ratio__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.ratio__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.ratio--tone-inverse) .ratio__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.84;
	}
	.ratio__desk {
		--ratio-split: 5;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: var(--so-space-lg) var(--so-grid-gutter);
	}
	.ratio__selector {
		margin: 0;
		padding: 0;
		border: none;
		min-width: 0;
	}
	.ratio__choice,
	.ratio__title {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-xs) var(--so-space-sm);
	}
	.ratio__choice {
		position: relative;
		padding-block: var(--so-space-md);
		min-height: 48px;
		border-block-start: 1px solid color-mix(in srgb, currentColor 24%, transparent);
		cursor: pointer;
	}
	.ratio__choice:where(:last-child) {
		border-block-end: 1px solid color-mix(in srgb, currentColor 24%, transparent);
	}
	.ratio__choice:where(:has(:checked)) {
		border-block-start-color: currentColor;
	}
	/* The native radio covers the entire row, including the space before the ratio. */
	.ratio__radio {
		position: absolute;
		inset: 0;
		margin: 0;
		width: 100%;
		height: 100%;
		cursor: pointer;
		opacity: 0;
	}
	.ratio__choice::before {
		content: '';
		flex: none;
		width: 1.125rem;
		height: 1.125rem;
		border: 1px solid currentColor;
		border-radius: var(--so-radius-pill);
	}
	.ratio__choice:where(:has(:checked))::before {
		border-width: 0.34rem;
		color: var(--so-color-brand);
	}
	:where(.ratio--tone-inverse) .ratio__choice:where(:has(:checked))::before {
		color: var(--so-color-on-inverse);
	}
	.ratio__choice:where(:has(:focus-visible)) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	.ratio__name {
		flex: 1 1 6em;
		min-width: 0;
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		line-height: var(--so-text-button-line-height);
		font-weight: var(--so-text-button-weight);
		letter-spacing: var(--so-text-button-tracking);
		text-transform: var(--so-text-button-transform, none);
	}
	@media (hover: hover) {
		:where(.ratio__choice:hover) .ratio__name {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	.ratio__factor {
		font-variant-numeric: tabular-nums;
		color: var(--so-color-muted);
	}
	:where(.ratio--tone-inverse) .ratio__factor {
		color: var(--so-color-on-inverse);
	}
	.ratio__recipes,
	.ratio__recipe {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: var(--so-space-lg) var(--so-grid-gutter);
	}
	.ratio__recipe {
		border-block-start: 1px solid currentColor;
		padding-block-start: var(--so-space-md);
	}
	.ratio__method {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.ratio__pair {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: var(--so-space-sm) var(--so-grid-gutter);
	}
	.ratio__field {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
		flex: 1 1 8em;
		min-width: 0;
		container: weight / inline-size;
	}
	.ratio__label {
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		line-height: var(--so-text-button-line-height);
		font-weight: var(--so-text-button-weight);
		letter-spacing: var(--so-text-button-tracking);
		text-transform: var(--so-text-button-transform, none);
	}
	.ratio__amount,
	.ratio__number {
		width: 100%;
		min-width: 0;
		min-height: 48px;
		padding: var(--so-space-xs);
		border: 1px solid color-mix(in srgb, currentColor 62%, transparent);
		border-radius: var(--so-radius-sm);
		background: transparent;
		color: inherit;
		font-family: var(--so-text-display-family);
		font-size: clamp(var(--so-text-body-size), 16cqi, var(--so-text-display-size));
		line-height: 1.25;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		font-variant-numeric: tabular-nums;
	}

	:where(.ratio:dir(rtl)) .ratio__amount,
	:where(.ratio:dir(rtl)) .ratio__number {
		text-align: end;
	}
	.ratio__amount:where(:focus) {
		border-color: currentColor;
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	.ratio__amount:where([aria-invalid]) {
		border-style: dashed;
	}
	.ratio__warning:where(:not(:has(.so-visually-hidden))) {
		margin-block-start: var(--so-space-sm);
		color: var(--so-color-error);
	}
	:where(.ratio--tone-inverse) .ratio__warning {
		color: var(--so-color-error-on-inverse, var(--so-color-on-inverse));
	}
	.ratio__note {
		margin-block-start: var(--so-space-md);
		max-width: 38em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		color: var(--so-color-muted);
	}
	:where(.ratio--tone-inverse) .ratio__note {
		color: var(--so-color-on-inverse);
		opacity: 0.84;
	}
	.ratio__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-xs) var(--so-space-md);
		margin-block-start: var(--so-space-sm);
	}
	:where(.ratio__actions) :global(.ratio__reset),
	:where(.ratio__actions) :global(.ratio__action) {
		min-height: 44px;
		min-width: min(100%, 44px);
		max-width: 100%;
		text-align: start;
	}
	:where(.ratio__actions) :global(.ratio__reset) {
		color: inherit;
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	:where(.ratio--tone-inverse .ratio__actions) :global(.ratio__action) {
		color: var(--so-color-on-inverse);
	}

	/* Without script or on paper, read every recipe, including the weights chosen so far. */
	.ratio__number {
		border: 0;
		min-height: 0;
		padding: 0;
	}
	.ratio__instructions,
	.ratio__amount,
	.ratio__selector,
	.ratio__warning,
	:where(.ratio__actions) :global(.ratio__reset) {
		display: none;
	}
	@media not print {
		:global(:where(.so-js)) .ratio__instructions,
		:global(:where(.so-js)) .ratio__amount,
		:global(:where(.so-js)) .ratio__selector,
		:global(:where(.so-js)) .ratio__warning,
		:global(:where(.so-js)) :where(.ratio__actions) :global(.ratio__reset) {
			display: block;
		}
		:global(:where(.so-js)) .ratio__number,
		:global(:where(.so-js)) :where(.ratio--pick) .ratio__title {
			display: none;
		}
	}
	@container recipe-scale (min-width: 44rem) {
		.ratio__desk {
			--ratio-cols: max(2, var(--so-grid-columns));
			--ratio-span: clamp(1, round(var(--ratio-cols) * var(--ratio-split) / 12, 1), var(--ratio-cols) - 1);
		}
		.ratio__recipe {
			grid-template-columns: repeat(var(--ratio-cols), minmax(0, 1fr));
		}
		.ratio__title {
			grid-column: 1 / span var(--ratio-span);
			flex-direction: column;
			align-items: flex-start;
		}
		.ratio__balance {
			grid-column: calc(1 + var(--ratio-span)) / -1;
		}
		@media not print {
			:global(:where(.so-js)) :where(.ratio--pick) .ratio__desk {
				grid-template-columns: repeat(var(--ratio-cols), minmax(0, 1fr));
			}
			.ratio__selector {
				grid-column: 1 / span var(--ratio-span);
			}
			:global(:where(.so-js)) :where(.ratio--pick) .ratio__recipes {
				grid-column: calc(1 + var(--ratio-span)) / -1;
			}
			:global(:where(.so-js)) :where(.ratio--pick) .ratio__balance {
				grid-column: 1 / -1;
			}
		}
	}
	@media print {
		.ratio__recipe {
			break-inside: avoid;
		}
		.ratio__number {
			font-size: var(--so-text-h3-size);
		}
	}
</style>
