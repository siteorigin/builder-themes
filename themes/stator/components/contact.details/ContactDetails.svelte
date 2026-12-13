<script>
	/** A directory of labelled addresses, with short notes and optional copy controls. */
	import { onDestroy, tick } from 'svelte';
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Ways to reach us',
		headingLevel = 'h2',
		lead = 'Choose a team and send your question straight to them.',
		items = [],
		pinIntro = false,
		stageRings = 'end',
		showCopy = false,
		copyLabel = 'Copy',
		copiedLabel = 'Copied',
		copyFailedLabel = 'Select the address and copy it by hand.',
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const intro = $derived(has(eyebrow) || has(heading) || has(lead));
	const action = $derived(has(actionLabel) && (so_editing || has(actionLink)));
	const shown = (item) => so_editing || has(item.value);
	const methods = $derived((items ?? []).some(shown));
	// A plus sign, an extension or a range of hours needs to stay in order on a right-to-left page.
	const numeric = (text) => /^[+()\s\p{Nd}:.,٫٬–—-]+$/u.test(text);

	let canCopy = $state(false);
	let copied = $state(null);
	let failed = $state(null);
	let timer;
	let request = 0;
	const label = $derived(has(copyLabel) ? copyLabel : 'Copy');
	const success = $derived(has(copiedLabel) ? copiedLabel : 'Copied');
	const failure = $derived(has(copyFailedLabel) ? copyFailedLabel : 'Select the address and copy it by hand.');
	$effect(() => {
		canCopy = !!navigator.clipboard?.writeText || !!document.queryCommandSupported?.('copy');
	});
	onDestroy(() => {
		request++;
		clearTimeout(timer);
	});

	/** Copies `text`; true only when the browser says it did. */
	async function write(text) {
		try {
			if (navigator.clipboard?.writeText) {
				await navigator.clipboard.writeText(text);
				return true;
			}
		} catch {
			// Refused (a frame without permission, an insecure page): fall through to the textarea.
		}
		const was = document.activeElement;
		const area = document.createElement('textarea');
		try {
			area.value = text;
			area.setAttribute('readonly', '');
			area.style.cssText = 'position:fixed;inset-block-start:0;inset-inline-start:0;opacity:0;pointer-events:none';
			document.body.append(area);
			area.select();
			return document.execCommand('copy');
		} catch {
			return false;
		} finally {
			// The textarea took focus to be selected: it goes, and focus goes back to the control that asked.
			area.remove();
			if (was instanceof HTMLElement) was.focus({ preventScroll: true });
		}
	}

	async function copy(event, item) {
		const value = event.currentTarget.closest('.contact__method')?.querySelector('.contact__value');
		const n = ++request;
		clearTimeout(timer);
		copied = failed = null;
		const done = await write(item.value);
		await tick();
		if (n !== request || !value?.isConnected) return;
		if (done) {
			copied = item.id;
			timer = setTimeout(() => (copied = null), 2200);
		} else {
			getSelection()?.selectAllChildren(value);
			failed = item.id;
		}
	}
</script>

{#if so_editing || intro || action || methods}
<section
	class={['contact', 'so-section', `contact--tone-${variant_tone}`, `contact--layout-${variant_layout}`, `contact--rings-${stageRings}`, pinIntro && 'contact--pin', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['contact__inner', so_o?.container]}>
		{#if intro || action}
			<div class={['contact__content', so_o?.content]}>
				{#if intro}
					<div class={['contact__intro', so_o?.intro]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['contact__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['contact__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['contact__lead', so_o?.lead]}>{lead}</p>{/if}
					</div>
				{/if}
				{#if action}
					<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['contact__action', so_o?.action]}>{actionLabel}</SoLink>
				{/if}
			</div>
		{/if}
		{#if methods}
			<ul class={['contact__list', so_o?.list]}>
				{#each items ?? [] as item (item.id)}
					{#if shown(item)}
						{@const offer = showCopy && canCopy && has(item.value)}
						<li class={['contact__method', so_o?.method, so_oi?.[item.id]?.method]}>
							{#if has(item.icon) || has(item.label)}
								<div class="contact__name">
									{#if has(item.icon)}
										<div class={['contact__icon', so_o?.icon, so_oi?.[item.id]?.icon]}><SoIcon name={item.icon} /></div>
									{/if}
									{#if has(item.label)}
										<span data-so-text={so_text?.('items.label', item.id)} class={['contact__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</span>
									{/if}
								</div>
							{/if}
							<div class="contact__body">
								<SoLink data-so-text={so_text?.('items.value', item.id)} link={item.link} appearance="plain" dir="auto" class={['contact__value', so_o?.value, so_oi?.[item.id]?.value]}>
									{#if numeric(item.value)}<bdo dir="ltr">{item.value}</bdo>{:else}{item.value}{/if}
								</SoLink>
								{#if has(item.detail)}
									<p data-so-text={so_text?.('items.detail', item.id)} class={['contact__detail', so_o?.detail, so_oi?.[item.id]?.detail]}>{item.detail}</p>
								{/if}
								{#if offer}
									<span role="status" class={failed === item.id ? 'contact__status' : 'so-visually-hidden'}>{failed === item.id ? failure : copied === item.id ? success : ''}</span>
								{/if}
							</div>
							{#if offer}
								<button type="button" class="contact__copy" disabled={so_editing} onclick={(e) => copy(e, item)} aria-label={`${copied === item.id ? success : label} ${item.value}`}>
									<span class:contact__spacer={copied === item.id}>{label}</span>
									<span class:contact__spacer={copied !== item.id}>{success}</span>
								</button>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>
{/if}

<style>
	:where(.contact--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.contact--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.contact--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.contact {
		align-content: center;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
	}
	.contact__inner {
		--contact-split: 4;
		grid-template-columns: minmax(0, 1fr);
		display: grid;
		gap: var(--so-space-2xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.contact__intro {
		display: grid;
		align-content: start;
		justify-items: start;
		gap: var(--so-space-sm);
	}
	.contact__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--contact-muted);
	}
	:where(.contact--tone-inverse) .contact__eyebrow {
		color: var(--so-color-accent);
	}
	.contact__heading {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.contact__lead {
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--contact-muted);
	}
	:where(.contact) {
		--contact-muted: var(--so-color-muted);
		--contact-rule: color-mix(in srgb, currentColor 16%, transparent);
	}
	:where(.contact--tone-inverse) {
		--contact-muted: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
	}
	.contact__content {
		display: grid;
		align-content: start;
		justify-items: start;
		gap: var(--so-space-lg);
	}
	.contact__list {
		container-type: inline-size;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		min-width: 0;
	}
	.contact__method {
		display: grid;
		grid-template-columns: minmax(0, 1fr) fit-content(42%);
		align-content: start;
		align-items: center;
		gap: var(--so-space-sm);
		padding-block: var(--so-space-md);
		border-block-start: 1px solid var(--contact-rule);
	}
	.contact__method:where(:first-child) {
		border-color: currentColor;
	}
	.contact__method:where(:last-child) {
		border-block-end: 1px solid var(--contact-rule);
	}
	.contact__name {
		display: flex;
		align-items: center;
		gap: var(--so-space-sm);
		grid-column: 1 / -1;
		min-width: 0;
	}
	.contact__body {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-sm);
		justify-items: start;
		grid-column: 1 / -1;
	}
	.contact__name:where(:has(~ .contact__copy)),
	.contact__body:where(:first-child:has(+ .contact__copy)) {
		grid-column-end: 2;
	}
	.contact__detail,
	.contact__status {
		max-width: 38em;
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		color: var(--contact-muted);
	}
	.contact__icon {
		display: grid;
		place-items: center;
		container-type: inline-size;
		flex: none;
		width: 1.25rem;
		min-height: 0;
		aspect-ratio: 1;
		color: var(--contact-muted);
	}
	:where(.contact__icon) > :global(.so-icon) {
		inline-size: calc(1.25em + 100cqi - 1.25rem);
		block-size: calc(1.25em + 100cqi - 1.25rem);
	}
	.contact__label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--contact-muted);
	}
	:where(.contact__method) :global(.contact__value) {
		display: inline-flex;
		align-items: center;
		min-width: 0;
		max-width: 100%;
		font-family: var(--so-text-h3-family);
		font-size: clamp(var(--so-text-body-size), 3.6cqi, var(--so-text-h3-size));
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		color: inherit;
	}
	:where(.contact__method) :global(a.contact__value) {
		min-height: 44px;
		padding-block: var(--so-space-xs);
		margin-block: calc(var(--so-space-xs) * -1);
		text-decoration: underline;
		text-decoration-color: color-mix(in srgb, currentColor 35%, transparent);
		text-decoration-thickness: max(1px, 0.05em);
		text-underline-offset: 0.2em;
	}
	.contact__copy {
		display: grid;
		grid-row: 1;
		grid-column: 2;
		min-width: 44px;
		min-height: 44px;
		place-items: center;
		padding: var(--so-space-xs) var(--so-space-sm);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		color: inherit;
		background: transparent;
		border: 1px solid color-mix(in srgb, currentColor 60%, transparent);
		border-radius: var(--so-radius-button);
		cursor: pointer;
		overflow-wrap: anywhere;
	}
	:where(.contact__copy) > span {
		grid-area: 1 / 1;
	}
	.contact__spacer {
		visibility: hidden;
	}
	@media (hover: hover) {
		:where(.contact__method) :global(a.contact__value):where(:hover) {
			color: var(--so-surface-link, var(--so-surface-ink, var(--so-color-brand)));
			text-decoration-color: currentColor;
		}
		.contact__copy:where(:hover) {
			background: color-mix(in srgb, currentColor 8%, transparent);
			border-color: currentColor;
		}
	}

	/* Put labels beside their addresses only when the contact list itself has room. */
	@container (min-width: 36rem) {
		.contact__method:where(.contact--layout-default *) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr) fit-content(28%);
			column-gap: var(--so-space-md);
			padding-block: var(--so-space-lg);
		}
		.contact__name:where(.contact--layout-default *) {
			grid-column: 1;
		}
		.contact__name:where(.contact--layout-default :has(+ .contact__body > .contact__detail)) {
			align-self: start;
		}
		.contact__body:where(.contact--layout-default .contact__name + *) {
			grid-column-start: 2;
		}
		.contact__body:where(.contact--layout-default :has(+ .contact__copy)) {
			grid-column-end: 3;
		}
		.contact__copy:where(.contact--layout-default *) {
			grid-column: 3;
		}
	}
	@media (min-width: 1024px) {
		.contact__inner:where(.contact--layout-default *) {
			--contact-columns: max(2, var(--so-grid-columns));
			--contact-rail: round(max(1, min(var(--contact-columns) - 1, var(--contact-columns) * var(--contact-split) / 12)), 1);
			grid-template-columns: repeat(var(--contact-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.contact__content:where(.contact--layout-default *) {
			grid-column: 1 / span var(--contact-rail);
		}
		.contact__list:where(.contact--layout-default *) {
			grid-column: calc(var(--contact-rail) + 1) / -1;
		}
		.contact__content:where(:only-child) {
			grid-column: 1 / -1;
		}
		.contact__list:where(:only-child) {
			grid-column: 1 / -1;
		}
	}

	@media screen and (min-width: 1024px) and (min-height: 480px) {
		.contact__content:where(.contact--layout-default.contact--pin .contact__inner > :not(:only-child)) {
			position: sticky;
			top: calc(var(--so-header-offset, 0px) + var(--so-space-lg));
		}
	}
	/* Product stage: the section opens a page on the theme's stage colour. */
	:where(.contact--tone-stage) {
		background-color: var(--so-color-stage, var(--so-color-brand));
		background-image: repeating-radial-gradient(
			circle at var(--contact-rings, 90%) 120%,
			transparent 0 calc(var(--so-space-stage-ring, 72px) - 1.5px),
			var(--so-color-stage-line, transparent) calc(var(--so-space-stage-ring, 72px) - 1px) var(--so-space-stage-ring, 72px)
		);
		color: var(--so-color-on-stage, var(--so-color-on-brand));
		--so-surface-ink: var(--so-color-stage-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-stage-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-stage-action, var(--so-color-on-brand)) 88%, var(--so-color-stage, var(--so-color-brand)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
		--contact-muted: color-mix(in srgb, var(--so-color-on-stage, var(--so-color-on-brand)) 84%, var(--so-color-stage, var(--so-color-brand)));
	}
	:where(.contact--rings-end:dir(rtl)) {
		--contact-rings: 10%;
	}
	:where(.contact--rings-center) {
		--contact-rings: 50%;
	}
	:where(.contact--rings-off) {
		background-image: none;
	}
	/* Opening a page, the heading is the page's title, at the size every other page's title takes. */
	.contact__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	/* The directory and grid open with the introduction above the addresses. */
	.contact__intro:where(:is(.contact--layout-directory, .contact--layout-grid) *) {
		max-width: var(--so-container-reading);
	}
	.contact__method:where(.contact--layout-directory *) {
		padding-block: var(--so-space-lg);
	}
	:where(.contact--layout-directory .contact__method) :global(.contact__value) {
		font-family: var(--so-text-h1-family);
		font-size: clamp(var(--so-text-body-size), 5.2cqi, var(--so-text-display-size));
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	.contact__list:where(.contact--layout-grid *) {
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 21rem), 1fr));
		gap: var(--so-space-md) var(--so-grid-gutter);
	}
	.contact__method:where(.contact--layout-grid *) {
		border-block-start-color: currentColor;
		border-block-end: none;
	}
	@media (min-width: 1024px) {
		.contact__list:where(.contact--layout-grid :has(> :nth-child(4):last-child)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media print {
		.contact__copy,
		.contact__status {
			display: none;
		}
		.contact__method {
			break-inside: avoid;
		}
	}
</style>
