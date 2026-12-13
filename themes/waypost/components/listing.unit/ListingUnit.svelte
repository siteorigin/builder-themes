<script>
	import { getContext } from 'svelte';
	import { resolve } from '$app/paths';
	import { activeItem, has, itemKey, tabKey } from '../runtime/util.js';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';
	import SoAction from '../runtime/Action.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		heading = 'Quay One',
		headingLevel = 'h1',
		showBreadcrumbs = true,
		kind = 'One-bedroom apartment',
		area = '54 m²',
		plans = [],
		details = [],
		planNote = 'Plans are illustrative, not to scale, and may change.',
		downloadLabel = 'Download plan',
		status = 'Under construction',
		statusKind = 'auto',
		price = 'Price on request',
		priceNote = '',
		actionLabel = '',
		actionLink = null,
		note = '',
		images = [],
		body = [],
		facts = [],
		items = [],
		so_text,
		so_eager = false,
		so_o,
		so_oi,
		so_id,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const trail = getContext('siteorigin:breadcrumb');
	const steps = $derived(showBreadcrumbs && trail?.length > 1 ? trail : []);
	const text = visitorText();
	const lang = visitorTextLang();
	const level = $derived(has(heading) ? `h${Math.min(6, Number(headingLevel.slice(1)) + 1)}` : headingLevel);
	const title = $derived(has(heading) || has(kind) || has(area));
	const pictures = $derived((images ?? []).filter((item) => has(item.image)));
	const drawings = $derived((plans ?? []).filter((plan) => has(plan.image)));
	const factList = $derived((facts ?? []).filter((fact) => has(fact.label) && has(fact.value)));
	const groupOf = (item) => item.group?.trim() || '';
	const groups = $derived([...new Set((items ?? []).filter((item) => has(item.title)).map(groupOf))]);
	const copy = $derived(has(body) || drawings.some((plan) => has(plan.caption)) || factList.length || groups.length);
	const action = $derived(has(actionLabel) && has(actionLink));
	const offer = $derived(has(status) || has(price) || action);
	const CLOSED = /^(?:(?:sold|withdrawn|fully booked|unavailable|not available|no availability)\b|let$)/i;
	const PENDING = /^(?:(?:under offer|sold subject to contract|sold stc|sstc|let agreed)\b|(?:reserved|pending)$)/i;
	const OPEN = /^(available|for sale|to let)$/i;
	const availability = $derived.by(() => {
		if (['open', 'pending', 'closed', 'stage'].includes(statusKind)) return statusKind;
		const words = String(status ?? '').trim();
		return PENDING.test(words) ? 'pending' : CLOSED.test(words) ? 'closed' : OPEN.test(words) ? 'open' : 'stage';
	});

	// Plan numbers count even empty rows. Removing a picture must never move its detail to another drawing.
	const windows = (index) => (details ?? []).filter((d) =>
		d.plan === index + 1 && has(d.title) && d.x >= 0 && d.y >= 0 &&
		d.width >= 1 && d.height >= 1 && d.x + d.width <= 100 && d.y + d.height <= 100
	);
	let chosen = $state({});
	const tabId = (detail) => `${uid}-tab-${itemKey(detail.id)}`;
	const panelId = (detail) => `${uid}-panel-${itemKey(detail.id)}`;
	const planName = (plan, index) => has(plan.label) ? plan.label : `Plan ${index + 1}`;
	const download = (src) => ({ href: src, download: src.split(/[?#]/)[0].split('/').pop() });
</script>

{#if title || drawings.length || offer || pictures.length || copy}
	<section class={['unit', 'so-section', 'unit--tone-default', so_o?.root, className]} id={so_id}>
		<div class={['unit__inner', so_o?.container]}>
			{#if steps.length}
				<nav class="unit__trail" aria-labelledby={`${uid}-crumbs`}>
					<span id={`${uid}-crumbs`} hidden lang={lang('breadcrumb')}>{text().breadcrumb}</span>
					<ol class="unit__crumbs">
						{#each steps as step, i (i)}
							<li class="unit__crumb">
								{#if i}<span aria-hidden="true">/</span>{/if}
								{#if i < steps.length - 1}
									<a class="unit__parent" href={resolve(step.route)} lang={step.name ? undefined : lang('home')}>{step.name || text().home}</a>
								{:else}
									<span aria-current="page">{step.name}</span>
								{/if}
							</li>
						{/each}
					</ol>
				</nav>
			{/if}
			{#if title}
				<div class={['unit__title', so_o?.title]}>
					{#if has(heading)}
						<svelte:element this={headingLevel} class={['unit__heading', heading.length > 24 && 'unit__heading--long', so_o?.heading]} data-so-text={so_text?.('heading')}>{heading}</svelte:element>
					{/if}
					{#if has(kind) || has(area)}
						<p class={['unit__summary', so_o?.summary]}>
							{#if has(kind)}<span data-so-text={so_text?.('kind')}>{kind}</span>{/if}
							{#if has(area)}
								<span class="unit__area">{#if has(kind)}<span aria-hidden="true">·&nbsp;</span>{/if}<bdi data-so-text={so_text?.('area')}>{area}</bdi></span>
							{/if}
						</p>
					{/if}
				</div>
			{/if}

			{#each plans ?? [] as plan, i (plan.id)}
				{#if has(plan.image)}
					{@const ratio = plan.image.width / plan.image.height}
					{@const views = ratio > 0 && Number.isFinite(ratio) ? windows(i) : []}
					{@const open = activeItem(views, chosen[plan.id], 0)}
					{@const name = planName(plan, i)}
					{@const eager = so_eager && plan === drawings[0]}
					<!-- Both sizes use the same original. A thumbnail chosen for the window would lose the fine dimensions. -->
					{@const original = { ...plan.image, srcset: undefined, sources: [], fallbackAlt: name }}
					<div class={['unit__paper', 'so-surface', views.length && 'unit__paper--detail']} style:--unit-ratio={ratio}>
						<div class="unit__whole">
							<SoAction mode="image" image={original} group={[uid, 'plans']}>
								<div class="unit__name" data-so-text={so_text?.('plans.label', plan.id)}>{name}</div>
								<div class="unit__drawing" dir="ltr">
									<SoImage image={original} {eager} fallbackAlt={name} class="unit__plan" />
									{#each views as d (d.id)}
										<span class={['unit__mark', d.id !== open && 'so-state-off']} aria-hidden="true"
											style:inset-inline-start={d.x + '%'} style:inset-block-start={d.y + '%'}
											style:inline-size={d.width + '%'} style:block-size={d.height + '%'}></span>
									{/each}
								</div>
							</SoAction>
						</div>
						{#if views.length}
							<div class="unit__details">
								{#if views.length > 1}
									<div class="unit__tabs so-tablist" role="tablist" aria-label={name}>
										{#each views as d (d.id)}
											<SoLink appearance="plain" so_control class="unit__tab" role="tab"
												id={tabId(d)} aria-controls={panelId(d)} aria-selected={open === d.id}
												tabindex={open === d.id ? 0 : -1} onkeydown={tabKey}
												onclick={() => (chosen[plan.id] = d.id)}>{d.title}</SoLink>
										{/each}
									</div>
								{/if}
								{#each details as d (d.id)}
									{#if views.includes(d)}
										<!-- The active tab panel has no focusable content of its own. -->
										<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
										<div class={['unit__detail', open !== d.id && 'so-state-off']}
											style:--unit-x={d.x} style:--unit-y={d.y} style:--unit-w={d.width} style:--unit-h={d.height}
											id={panelId(d)} role={views.length > 1 ? 'tabpanel' : undefined}
											aria-labelledby={views.length > 1 ? tabId(d) : undefined} tabindex={views.length > 1 ? 0 : undefined}>
											<!-- Insets here are fractions of the window. The drawing's own axes stay fixed in every language. -->
											<div class="unit__window" dir="ltr" aria-hidden="true">
												<SoImage image={original} {eager} class="unit__enlargement" />
											</div>
											<div class="unit__words">
												<svelte:element this={level} class={['unit__subject', so_o?.subject]} data-so-text={so_text?.('details.title', d.id)}>{d.title}</svelte:element>
												{#if has(d.text)}
													<p class={['unit__explanation', so_o?.explanation]} data-so-text={so_text?.('details.text', d.id)}>{d.text}</p>
												{/if}
											</div>
										</div>
									{/if}
								{/each}
							</div>
						{/if}
					</div>
				{/if}
			{/each}

			{#if offer || (drawings.length && (has(planNote) || has(downloadLabel)))}
				<div class={['unit__decision', so_o?.decision]}>
					{#if drawings.length && (has(planNote) || has(downloadLabel))}
						<div class="unit__key">
							{#if has(planNote)}<p class={['unit__note', so_o?.planNote]} data-so-text={so_text?.('planNote')}>{planNote}</p>{/if}
							{#if has(downloadLabel)}
								{#each drawings as plan, i (plan.id)}
									<SoLink link={download(plan.image.src)} appearance="link" class={['unit__download', so_o?.download]}>
										<span data-so-text={so_text?.('downloadLabel')}>{downloadLabel}</span>
										<span class={drawings.length === 1 ? 'so-visually-hidden' : undefined}> ({planName(plan, i)})</span>
									</SoLink>
								{/each}
							{/if}
						</div>
					{/if}
					{#if has(status) || has(price)}
						<div class="unit__terms">
							{#if has(status)}<p class={['unit__status', `unit__status--${availability}`, so_o?.status]} data-so-text={so_text?.('status')}>{status}</p>{/if}
							{#if has(price)}
								<p class={['unit__price', so_o?.price]} data-so-text={so_text?.('price')}>{price}</p>
								{#if has(priceNote)}<p class={['unit__note', so_o?.priceNote]} data-so-text={so_text?.('priceNote')}>{priceNote}</p>{/if}
							{/if}
						</div>
					{/if}
					{#if action}
						<div class="unit__ask">
							<SoLink link={actionLink} appearance="primary" class={['unit__action', so_o?.action]} data-so-text={so_text?.('actionLabel')}>{actionLabel}</SoLink>
							{#if has(note)}<p class={['unit__note', so_o?.note]} data-so-text={so_text?.('note')}>{note}</p>{/if}
						</div>
					{/if}
				</div>
			{/if}

			{#if pictures.length || copy}
				<div class={['unit__account', so_o?.account]}>
					{#if pictures.length}
						<div class={['unit__gallery', so_o?.gallery]}>
							{#each images as item (item.id)}
								{#if has(item.image)}
									<SoAction mode="image" image={item.image} group={[uid, 'renderings']}>
										<figure>
											<SoImage image={item.image} eager={!drawings.length && so_eager && item === pictures[0]}
												sizes="(min-width: 1024px) 67vw, 100vw" class={['unit__picture', so_o?.picture, so_oi?.[item.id]?.picture]} />
											{#if has(item.caption)}
												<figcaption class={['unit__caption', so_o?.caption, so_oi?.[item.id]?.caption]} data-so-text={so_text?.('images.caption', item.id)}>{item.caption}</figcaption>
											{/if}
										</figure>
									</SoAction>
								{/if}
							{/each}
						</div>
					{/if}
					{#if copy}
						<div class={['unit__copy', so_o?.copy]}>
							{#if has(body)}<SoRichText value={body} class={['unit__body', so_o?.body]} data-so-text={so_text?.('body')} />{/if}
							{#each plans ?? [] as plan (plan.id)}
								{#if has(plan.image) && has(plan.caption)}
									<p class={['unit__description', so_o?.description]} data-so-text={so_text?.('plans.caption', plan.id)}>{plan.caption}</p>
								{/if}
							{/each}
							{#if factList.length}
								<dl class={['unit__facts', so_o?.facts]}>
									{#each facts as fact (fact.id)}
										{#if factList.includes(fact)}
											<div>
												<dt class={['unit__label', so_o?.label, so_oi?.[fact.id]?.label]} data-so-text={so_text?.('facts.label', fact.id)}>{fact.label}</dt>
												<dd class={['unit__value', so_o?.value, so_oi?.[fact.id]?.value]} data-so-text={so_text?.('facts.value', fact.id)}>{fact.value}</dd>
											</div>
										{/if}
									{/each}
								</dl>
							{/if}
							{#each groups as group (group)}
								<div>
									{#if group}<svelte:element this={level} class={['unit__subject', so_o?.group]}>{group}</svelte:element>{/if}
									<ul class="unit__list" role="list">
										{#each items as item (item.id)}
											{#if has(item.title) && groupOf(item) === group}
												<li>
													<p class={['unit__item', so_o?.itemTitle]} data-so-text={so_text?.('items.title', item.id)}>{item.title}</p>
													{#if has(item.description)}<p class={['unit__description', so_o?.itemText]} data-so-text={so_text?.('items.description', item.id)}>{item.description}</p>{/if}
												</li>
											{/if}
										{/each}
									</ul>
								</div>
							{/each}
						</div>
					{/if}
				</div>
			{/if}
		</div>
	</section>
{/if}

<style>
	.unit {
		align-content: center;
		padding-inline: var(--so-container-gutter);
		padding-block: var(--so-space-xs) var(--so-space-2xl);
		background: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
	}
	.unit__inner {
		max-inline-size: var(--so-container-content);
		margin-inline: auto;
	}
	.unit__crumbs, .unit__crumb {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		column-gap: var(--so-space-xs);
	}
	.unit__crumb, .unit__parent {
		display: inline-flex;
		align-items: center;
		min-block-size: 2.75rem;
	}
	.unit__parent {
		min-inline-size: 44px;
		color: var(--so-color-muted);
		text-underline-offset: 0.2em;
		text-decoration-thickness: 1px;
	}
	@media (hover: hover) {
		.unit__parent:where(:hover) { color: var(--so-color-brand); }
	}
	.unit__title {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--so-space-xs) var(--so-space-lg);
		padding-block-end: var(--so-space-md);
	}
	.unit__heading {
		flex: 1 1 auto;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.unit__heading--long { flex-basis: 100%; }
	.unit__summary, :where(.unit__copy) :global(.unit__body) {
		max-inline-size: 29em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.unit__area {
		display: inline-block;
		max-inline-size: 100%;
		color: var(--so-color-brand);
		font-variant-numeric: tabular-nums;
	}

	/* The paper continues the white of the source drawing across the fold. Its ink
	   stays dark even when the page's own text and focus colours are light. */
	.unit__paper {
		--unit-ink: color-mix(in srgb, var(--so-color-inverse) 75%, black);
		--unit-rule: color-mix(in srgb, var(--so-color-accent) 58%, black);
		--unit-wash: color-mix(in srgb, var(--so-color-accent) 18%, transparent);
		--so-surface-ink: var(--unit-ink);
		--so-surface-ink-hover: var(--unit-rule);
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 64%, transparent);
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: center;
		background: white;
		color: var(--unit-ink);
		border: 1px solid color-mix(in srgb, var(--unit-ink) 15%, transparent);
	}
	:where(.unit__paper) + .unit__paper { margin-block-start: var(--so-space-lg); }
	.unit__whole {
		min-inline-size: 0;
		padding-block-end: var(--so-space-xs);
	}
	/* Reserve the end of the label for the viewer mark, clear of all dimension lines. */
	.unit__name {
		display: flex;
		align-items: center;
		min-block-size: 3.5rem;
		padding-inline: var(--so-space-md) var(--so-space-2xl);
		font-weight: var(--so-text-button-weight);
	}
	.unit__drawing {
		position: relative;
		margin-inline: auto;
	}
	:where(.unit__drawing) :global(.unit__plan) {
		display: block;
		inline-size: 100%;
		block-size: auto;
	}
	/* Matching ink and a wash distinguish both frames from the walls of the home. */
	.unit__mark {
		position: absolute;
		outline: 2px solid var(--unit-rule);
		outline-offset: -1px;
		background: var(--unit-wash);
		pointer-events: none;
	}
	.unit__details {
		display: flex;
		flex-direction: column;
		min-inline-size: 0;
	}
	.unit__detail {
		--unit-shape: calc(var(--unit-ratio) * var(--unit-w) / var(--unit-h));
	}
	.unit__window {
		position: relative;
		overflow: hidden;
		aspect-ratio: var(--unit-shape);
	}
	.unit__window::after {
		content: '';
		position: absolute;
		inset: 0;
		background: var(--unit-wash);
		outline: 1px solid var(--unit-rule);
		outline-offset: -1px;
		pointer-events: none;
	}
	:where(.unit__window) :global(.unit__enlargement) {
		position: absolute;
		max-inline-size: none;
		inline-size: calc(10000% / var(--unit-w));
		block-size: auto;
		inset-inline-start: calc(-100% * var(--unit-x) / var(--unit-w));
		inset-block-start: calc(-100% * var(--unit-y) / var(--unit-h));
	}
	.unit__words {
		display: grid;
		gap: var(--so-space-xs);
		padding: var(--so-space-md);
	}
	.unit__subject, .unit__price, .unit__value {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.unit__explanation, .unit__description {
		max-inline-size: 31em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	.unit__tabs {
		display: flex;
		flex-wrap: wrap;
		order: 1;
		padding-inline: var(--so-space-xs);
	}
	:where(.unit__tabs) :global(.unit__tab) {
		max-inline-size: 100%;
		min-block-size: 3rem;
		font-weight: var(--so-text-button-weight);
	}
	.unit__decision {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-md);
		padding-block-start: var(--so-space-md);
	}
	.unit__key {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		column-gap: var(--so-space-md);
	}
	:where(.unit__key) .unit__note { flex: 1 1 10rem; }
	.unit__terms, .unit__ask {
		display: grid;
		justify-items: start;
		gap: var(--so-space-xs);
		min-inline-size: 0;
		max-inline-size: 100%;
		font-variant-numeric: tabular-nums;
	}
	.unit__trail, .unit__name, .unit__tabs, .unit__key, .unit__status, .unit__note, .unit__caption, .unit__label {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.unit__note, .unit__caption, .unit__label { color: var(--so-color-muted); }
	.unit__note, .unit__caption { max-inline-size: 33em; }
	:where(.unit__key) :global(.unit__download) {
		display: inline-block;
		max-inline-size: 100%;
		align-content: center;
		min-block-size: 2.75rem;
		padding-block: var(--so-space-xs);
		font-weight: var(--so-text-button-weight);
	}
	.unit__status {
		color: var(--so-color-brand);
		font-weight: var(--so-text-button-weight);
	}
	.unit__status:where(:not(.unit__status--stage))::before {
		content: '';
		display: inline-block;
		inline-size: 0.65em;
		block-size: 0.65em;
		margin-inline-end: var(--so-space-xs);
		border: 1px solid currentColor;
	}
	.unit__status:where(.unit__status--open)::before { background: currentColor; }
	.unit__status:where(.unit__status--pending)::before { background: linear-gradient(currentColor 50%, transparent 50%); }
	.unit__status:where(.unit__status--closed) { color: var(--so-color-muted); }
	:where(.unit__ask) :global(.unit__action) {
		max-inline-size: 100%;
		min-block-size: 3rem;
	}
	.unit__account {
		--unit-split: 8;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
	}
	:where(.unit__decision, .unit__paper) + .unit__account { margin-block-start: var(--so-space-2xl); }
	.unit__gallery, .unit__copy, .unit__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		gap: var(--so-space-lg);
		min-inline-size: 0;
	}
	:where(.unit__gallery) :global(.unit__picture) {
		inline-size: 100%;
		block-size: auto;
		aspect-ratio: 3 / 2;
		object-fit: cover;
	}
	.unit__caption { margin-block-start: var(--so-space-xs); }
	.unit__facts {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 8.75rem), 1fr));
		gap: var(--so-space-md);
		font-variant-numeric: tabular-nums;
	}
	.unit__item { font-weight: var(--so-text-button-weight); }
	.unit__list { gap: var(--so-space-xs); }
	:where(.unit__subject) + .unit__list { margin-block-start: var(--so-space-md); }

	@media (max-width: 767px) {
		.unit__terms {
			display: flex;
			align-items: baseline;
			flex-wrap: wrap;
			column-gap: var(--so-space-md);
		}
		.unit__ask { inline-size: 100%; }
		:where(.unit__ask) :global(.unit__action) { inline-size: 100%; }
	}
	@media (min-width: 768px) {
		.unit__paper--detail {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			column-gap: var(--so-space-lg);
			padding-inline: var(--so-space-md);
		}
		.unit__whole { padding-block-end: var(--so-space-md); }
		/* Cap the picture by reducing its actual width, never letterbox it inside
		   the rectangle the percentage marks are positioned against. */
		:where(.unit__paper--detail) .unit__whole {
			inline-size: 100%;
			max-inline-size: calc(clamp(27rem, 100svh - 21rem, 39rem) * var(--unit-ratio));
			margin-inline: auto;
		}
		:where(.unit__paper--detail) .unit__name { padding-inline-start: 0; }
		.unit__details {
			padding-block: var(--so-space-lg);
			padding-inline: var(--so-space-xs);
		}
		.unit__detail {
			inline-size: 100%;
			max-inline-size: calc(21rem * var(--unit-shape));
			margin-inline: auto;
		}
		.unit__words { padding: var(--so-space-md) 0 0; }
		.unit__tabs { padding-inline: 0; }
		.unit__decision {
			flex-direction: row;
			flex-wrap: wrap;
			column-gap: var(--so-space-lg);
		}
		.unit__key { flex: 1 1 14rem; }
		.unit__terms, .unit__ask { flex: 0 1 auto; }
		.unit__ask { justify-items: end; text-align: end; }
		.unit__account { flex-direction: row; }
		.unit__gallery { flex: var(--unit-split) 1 0; }
		.unit__copy { flex: calc(12 - var(--unit-split)) 1 0; }
		.unit__copy:where(:only-child) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-2xl);
		}
		:where(.unit__copy:only-child) .unit__facts { grid-column: 1 / -1; }
	}
	@media (min-width: 1024px) {
		.unit__paper--detail {
			column-gap: var(--so-space-2xl);
			padding-inline: var(--so-space-lg);
		}
		.unit__decision, .unit__account { column-gap: var(--so-space-2xl); }
		.unit__key { align-self: start; }
	}
</style>
