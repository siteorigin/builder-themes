<script>
	/**
	 * One person, in their own words. The portrait takes the short rail. Without a picture the
	 * name and role take that rail, keeping the account of the work on the same line down the page.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Operations and strategy',
		name = 'Nadia Okafor',
		headingLevel = 'h2',
		role = 'Principal adviser',
		bio = 'I start with the jobs that end up back on the owner’s desk. We take one of them apart together and work out which decisions someone else could make.',
		portrait = null,
		crop = 'auto',
		details = [],
		actionLabel = '',
		actionLink = null,
		showMark = true,
		markColor = 'var(--so-color-accent)',
		variant_tone = 'default',
		variant_layout = 'default',
		variant_size = 'default',
		so_text,
		so_oi,
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const pictured = $derived(has(portrait));
	const identified = $derived(has(name) || has(role) || has(eyebrow));
	const hasAction = $derived(has(actionLabel) && (has(actionLink) || so_editing));
	const hasDetails = $derived(details.some(item => has(item.label) || has(item.value)));
	const hasWork = $derived(has(bio) || hasDetails || hasAction);
	const longest = $derived(Math.max(1, ...String(name).trim().split(/\s+/).map(word => Array.from(word).length)));
</script>

{#snippet identity()}
	<div class={['profile__identity', so_o?.identity]}>
		{#if has(eyebrow)}<p class={['profile__eyebrow', so_o?.eyebrow]} data-so-text={so_text?.('eyebrow')}>{eyebrow}</p>{/if}
		{#if has(name)}
			<svelte:element this={headingLevel} class={['profile__name', so_o?.name]} data-so-text={so_text?.('name')}>{name}</svelte:element>
		{/if}
		{#if has(role)}<p class={['profile__role', so_o?.role]} data-so-text={so_text?.('role')}>{role}</p>{/if}
	</div>
{/snippet}

{#if pictured || identified || hasWork || so_editing}
<section
	class={[
		'profile', 'so-section',
		`profile--tone-${variant_tone}`,
		`profile--layout-${variant_layout}`,
		`profile--size-${variant_size}`,
		pictured && 'profile--pictured',
		pictured && identified && variant_size === 'compact' && 'profile--contact',
		showMark && 'profile--marked',
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['profile__inner', so_o?.container]} style:--profile-mark={markColor} style:--profile-word={longest}>
		{#if pictured || identified}
			<div class={['profile__rail', so_o?.rail]}>
				{#if pictured}
					<div class={['profile__frame', `profile__frame--${crop}`, so_o?.frame]}>
						<SoImage image={portrait} sizes="auto, (min-width: 768px) 40vw, 100vw" fallbackAlt="" class={['profile__portrait', so_o?.portrait]} />
					</div>
				{:else}
					{@render identity()}
				{/if}
			</div>
		{/if}
		{#if hasWork || (pictured && identified)}
			<div class={['profile__body', so_o?.body]}>
				{#if pictured && identified}{@render identity()}{/if}
				{#if has(bio)}<p class={['profile__bio', so_o?.bio]} data-so-text={so_text?.('bio')}>{bio}</p>{/if}
				{#if hasDetails}
					<ul class={['profile__details', so_o?.details]}>
						{#each details as item (item.id)}
							{#if has(item.label) || has(item.value)}
								<li class={['profile__detail', so_o?.detail, so_oi?.[item.id]?.detail]}>
									{#if has(item.label)}
										<span class={['profile__label', so_o?.label, so_oi?.[item.id]?.label]} data-so-text={so_text?.('details.label', item.id)}>{item.label}</span>
									{/if}
									{#if has(item.value)}
										<span class={['profile__value', so_o?.value, so_oi?.[item.id]?.value]}>
											{#if has(item.link)}
												<SoLink link={item.link} appearance="plain" class="profile__link" data-so-text={so_text?.('details.value', item.id)}><bdi>{item.value}</bdi></SoLink>
											{:else}
												<bdi data-so-text={so_text?.('details.value', item.id)}>{item.value}</bdi>
											{/if}
										</span>
									{/if}
								</li>
							{/if}
						{/each}
					</ul>
				{/if}
				{#if hasAction}
					<SoLink link={actionLink} appearance="primary" class={['profile__action', so_o?.action]} data-so-text={so_text?.('actionLabel')}>{actionLabel}</SoLink>
				{/if}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	.profile {
		--profile-quiet: var(--so-color-muted);
		--profile-accent: var(--so-color-brand);
		background: var(--so-color-background);
		color: var(--so-color-text);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	.profile:where(.profile--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.profile:where(.profile--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--profile-quiet: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
		--profile-accent: var(--so-color-on-inverse);
	}
	.profile__inner {
		--profile-share: 4;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-lg);
		max-width: var(--so-container-content);
		margin-inline: auto;
		align-items: start;
	}
	.profile__rail,
	.profile__body {
		min-width: 0;
		container-type: inline-size;
	}
	.profile__body {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-lg);
	}
	/* The rule starts where the words do. A short accent sits on the rule itself. */
	:where(.profile:not(.profile--pictured)) .profile__inner,
	:where(.profile--pictured) .profile__body {
		position: relative;
		border-block-start: 1px solid currentColor;
		padding-block-start: var(--so-space-md);
	}
	:where(.profile--marked:not(.profile--pictured)) .profile__inner::before,
	:where(.profile--marked.profile--pictured) .profile__body::before {
		content: '';
		position: absolute;
		inset-block-start: -2px;
		inset-inline-start: 0;
		width: min(14%, 4rem);
		height: 3px;
		background: var(--profile-mark);
	}
	.profile__frame {
		aspect-ratio: 5 / 4;
		border-radius: var(--so-radius-md);
		overflow: clip;
	}
	:where(.profile__frame) :global(.profile__portrait) {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 24%;
	}
	.profile__frame:where(.profile__frame--portrait) {
		aspect-ratio: 4 / 5;
	}
	.profile__frame:where(.profile__frame--square) {
		aspect-ratio: 1;
	}
	.profile__identity {
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-xs);
		width: 100%;
	}
	.profile__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--profile-accent);
	}
	.profile__name {
		max-width: 16em;
		font-family: var(--so-text-h1-family);
		font-size: clamp(var(--so-text-h3-size), min(12cqi, 156cqi / var(--profile-word)), var(--so-text-h1-size));
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		text-wrap: balance;
	}
	.profile__role {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	.profile__bio {
		max-width: 36em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		text-wrap: pretty;
		white-space: pre-line;
	}
	.profile__details {
		width: 100%;
		max-width: var(--so-container-reading);
	}
	.profile__detail {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xs);
		align-items: baseline;
		padding-block: var(--so-space-sm);
		border-block-start: 1px solid color-mix(in srgb, currentColor 24%, transparent);
	}
	.profile__detail:where(:last-child) {
		border-block-end: 1px solid color-mix(in srgb, currentColor 24%, transparent);
	}
	.profile__label {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--profile-quiet);
	}
	.profile__value {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
		font-variant-numeric: tabular-nums;
	}
	:where(.profile__value) :global(.profile__link) {
		display: block;
		width: fit-content;
		max-width: 100%;
		min-width: min(44px, 100%);
		min-height: 44px;
		padding-block: max(0px, (44px - 1lh) / 2);
		padding-inline-end: calc(var(--so-space-xs) + 1em);
		margin-block: min(0px, (1lh - 44px) / 2);
		color: inherit;
		text-decoration: underline;
		text-underline-offset: 0.2em;
		text-decoration-color: color-mix(in srgb, currentColor 45%, transparent);
	}
	/* The arrow is a box of its own, so the underline stays on the words. It counts no width, so it
	   keeps to the last word's line, and draws in the room the link keeps at its end. */
	:where(.profile__value) :global(.profile__link)::after {
		content: '→';
		content: '→' / '';
		display: inline-block;
		contain: inline-size;
		white-space: nowrap;
		text-indent: var(--so-space-xs);
	}
	:where(.profile__value:dir(rtl)) :global(.profile__link)::after {
		content: '←';
		content: '←' / '';
	}
	@media (hover: hover) {
		:where(.profile__value) :global(.profile__link:where(:hover)) {
			text-decoration-color: currentColor;
		}
	}
	@container (min-width: 24rem) {
		.profile__detail:where(:has(> :nth-child(2))) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
			column-gap: var(--so-space-md);
		}
	}

	@media (max-width: 767.98px) {
		:where(.profile__body) :global(.profile__action) {
			width: 100%;
		}
		/* A contact at the foot of a service page keeps the face and name together on the phone. */
		:where(.profile--contact) .profile__inner {
			position: relative;
			border-block-start: 1px solid currentColor;
			padding-block-start: var(--so-space-md);
			grid-template-columns: min(30%, 9rem) minmax(0, 1fr);
			gap: var(--so-space-md);
		}
		:where(.profile--contact) .profile__body {
			display: contents;
			position: static;
		}
		:where(.profile--contact) .profile__identity {
			container-type: inline-size;
			grid-column: 2;
		}
		:where(.profile--contact) :is(.profile__bio, .profile__details),
		:where(.profile--contact) :global(.profile__action) {
			grid-column: 1 / -1;
		}
	}
	@media (min-width: 768px) {
		.profile__inner {
			--profile-columns: max(2, var(--so-grid-columns));
			--profile-span: round(clamp(var(--profile-min, 1), var(--profile-columns) * var(--profile-share) / 12, var(--profile-columns) - 1), 1);
			grid-template-columns: repeat(var(--profile-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		/* Keep at least a quarter of a custom site grid for the name, even on an odd number of tracks. */
		:where(.profile:not(.profile--pictured)) .profile__inner {
			--profile-min: round(up, var(--profile-columns) / 4, 1);
		}
		.profile__rail {
			grid-row: 1;
			grid-column: 1 / span var(--profile-span);
		}
		.profile__body {
			grid-row: 1;
			grid-column: calc(var(--profile-span) + 1) / -1;
		}
		:where(.profile--layout-end) .profile__rail {
			grid-column: calc(var(--profile-columns) - var(--profile-span) + 1) / -1;
		}
		:where(.profile--layout-end) .profile__body {
			grid-column: 1 / span calc(var(--profile-columns) - var(--profile-span));
		}
		.profile__body:where(:only-child),
		.profile__rail:where(:only-child) {
			grid-column: 1 / -1;
		}
		:where(.profile__rail:only-child) .profile__frame {
			max-width: 30rem;
		}
		.profile__frame:where(.profile__frame--auto) {
			aspect-ratio: 4 / 5;
		}
	}

	/* The smaller version sits at the end of a practice page as a named contact for that work. */
	:where(.profile--size-compact) .profile__body {
		gap: var(--so-space-md);
	}
	:where(.profile--size-compact) .profile__name {
		font-family: var(--so-text-h2-family);
		font-size: clamp(var(--so-text-h3-size), min(11cqi, 156cqi / var(--profile-word)), var(--so-text-h2-size));
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:where(.profile--size-compact) .profile__bio {
		max-width: 44em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
</style>
