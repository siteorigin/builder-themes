<script>
	/**
	 * A personal invitation beside an agenda. Keep an arranged date in the editor when the owner
	 * switches back to open appointments, but leave it out of the published invitation.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'By appointment',
		heading = 'Your first meeting',
		headingLevel = 'h2',
		lead = 'Bring your questions. You are welcome to bring someone with you, too.',
		fixedDate = false,
		date = '',
		time = '',
		duration = 'One hour, no charge',
		location = 'At our office or by video',
		portrait = { src: null, alt: '' },
		hostName = '',
		role = '',
		actionLabel = '',
		actionLink = null,
		linkLabel = '',
		link = null,
		agenda,
		numbered = true,
		note = '',
		variant_tone = 'default',
		variant_layout = 'plaque',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		so_editing,
		class: className = ''
	} = $props();

	const when = $derived((fixedDate && (has(date) || has(time))) || has(duration) || has(location));
	const host = $derived(has(portrait) || has(hostName) || has(role));
	const primary = $derived(has(actionLabel) && (has(actionLink) || so_editing));
	const secondary = $derived(has(linkLabel) && (has(link) || so_editing));
	const intro = $derived(has(eyebrow) || has(heading) || has(lead));
	const invitation = $derived(intro || when || host || primary || secondary);
	const points = $derived((agenda ?? []).filter((point) => has(point.title) || has(point.text)));
	const numbers = $derived(new Map(points.map((point, index) => [point.id, String(index + 1).padStart(2, '0')])));
	const details = $derived(points.length || has(note));
	const empty = $derived(!invitation && !details);
</script>

<section
	class={['meeting', !empty && 'so-section', `meeting--tone-${variant_tone}`, so_o?.root, className]}
	hidden={empty} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['meeting__inner', so_o?.container]}>
		{#if invitation}
			<div class={['meeting__invitation', variant_layout === 'plaque' && 'meeting__invitation--tone-inverse', so_o?.invitation]}>
				{#if intro}
					<div class="meeting__intro">
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['meeting__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['meeting__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['meeting__lead', so_o?.lead]}>{lead}</p>{/if}
					</div>
				{/if}
				{#if when}
					<div class={['meeting__when', so_o?.when]}>
						{#if fixedDate && has(date)}<p data-so-text={so_text?.('date')} class={['meeting__date', so_o?.date]}>{date}</p>{/if}
						{#if fixedDate && has(time)}<p data-so-text={so_text?.('time')} class={['meeting__time', so_o?.time]}>{time}</p>{/if}
						{#if has(duration)}<p data-so-text={so_text?.('duration')} class={['meeting__duration', so_o?.duration]}>{duration}</p>{/if}
						{#if has(location)}<p data-so-text={so_text?.('location')} class={['meeting__location', so_o?.location]}>{location}</p>{/if}
					</div>
				{/if}
				{#if host}
					<div class={['meeting__host', so_o?.host]}>
						{#if has(portrait)}
							<div class="meeting__clip">
								<SoImage image={portrait} eager={so_eager} sizes="108px" class={['meeting__portrait', so_o?.portrait]} />
							</div>
						{/if}
						{#if has(hostName) || has(role)}
							<div>
								{#if has(hostName)}<p data-so-text={so_text?.('hostName')} class={['meeting__name', so_o?.hostName]}>{hostName}</p>{/if}
								{#if has(role)}<p data-so-text={so_text?.('role')} class={['meeting__role', so_o?.role]}>{role}</p>{/if}
							</div>
						{/if}
					</div>
				{/if}
				{#if primary || secondary}
					<div class={['meeting__actions', so_o?.actions]}>
						{#if primary}
							<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['meeting__action', so_o?.action]}>{actionLabel}</SoLink>
						{/if}
						{#if secondary}
							<SoLink data-so-text={so_text?.('linkLabel')} link={link} appearance="text" class={['meeting__link', so_o?.link]}>{linkLabel}</SoLink>
						{/if}
					</div>
				{/if}
			</div>
		{/if}
		{#if details}
			<div class={['meeting__details', so_o?.details]}>
				{#if points.length}
					<svelte:element this={numbered ? 'ol' : 'ul'} role="list" class={['meeting__agenda', so_o?.agenda]}>
						{#each agenda as point (point.id)}
							{#if has(point.title) || has(point.text)}
								<li class={['meeting__point', so_o?.point, so_oi?.[point.id]?.point]}>
									{#if numbered}<span aria-hidden="true" class="meeting__number">{numbers.get(point.id)}</span>{/if}
									<div>
										{#if has(point.title)}
											<p data-so-text={so_text?.('agenda.title', point.id)} class={['meeting__title', so_o?.pointTitle, so_oi?.[point.id]?.pointTitle]}>{point.title}</p>
										{/if}
										{#if has(point.text)}
											<p data-so-text={so_text?.('agenda.text', point.id)} class={['meeting__detail', so_o?.detail, so_oi?.[point.id]?.detail]}>{point.text}</p>
										{/if}
									</div>
								</li>
							{/if}
						{/each}
					</svelte:element>
				{/if}
				{#if has(note)}<p data-so-text={so_text?.('note')} class={['meeting__note', so_o?.note]}>{note}</p>{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	.meeting {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		container: meeting / inline-size;
		overflow-wrap: anywhere;
		align-content: center;
	}
	.meeting:where([hidden]) {
		display: none;
	}
	:where(.meeting) {
		--meeting-mark: var(--so-color-brand);
		--meeting-rule: var(--so-color-border);
	}
	:where(.meeting--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* The light sheet: the plaque's two colours exchanged, so a page in a dark look has a bright leaf to read from. The
	   section's own colours are set again here, and everything drawn in it follows. */
	:where(.meeting--tone-sheet) {
		--so-color-background: var(--so-color-on-inverse);
		--so-color-surface: var(--so-color-on-inverse);
		--so-color-surface-alt: color-mix(in srgb, var(--so-color-inverse) 8%, var(--so-color-on-inverse));
		--so-color-text: var(--so-color-inverse);
		--so-color-muted: color-mix(in srgb, var(--so-color-inverse) 80%, var(--so-color-on-inverse));
		--so-color-brand: var(--so-color-inverse);
		--so-color-brand-strong: color-mix(in srgb, var(--so-color-inverse) 86%, var(--so-color-on-inverse));
		--so-color-on-brand: var(--so-color-on-inverse);
		--so-color-border: color-mix(in srgb, var(--so-color-inverse) 26%, var(--so-color-on-inverse));
		--so-color-focus: var(--so-color-inverse);
		--so-color-error: var(--so-color-inverse);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.meeting--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.meeting--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--meeting-mark: var(--so-color-accent);
		--meeting-rule: color-mix(in srgb, currentColor 22%, transparent);
	}

	.meeting__inner {
		--meeting-split: 6;
		display: grid;
		align-items: center;
		grid-template-columns: minmax(0, 1fr);
		margin-inline: auto;
		max-width: var(--so-container-reading);
		row-gap: var(--so-space-2xl);
	}
	.meeting__invitation {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		container: invitation / inline-size;
		row-gap: var(--so-space-lg);
	}
	:where(.meeting__invitation--tone-inverse) {
		--meeting-mark: var(--so-color-accent);
		--meeting-rule: color-mix(in srgb, currentColor 26%, transparent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		padding: min(var(--so-space-plaque, var(--so-space-2xl)), 9%);
		outline: var(--so-border-plaque, 0 solid transparent);
		outline-offset: calc(-1 * var(--so-space-xs));
	}
	.meeting__eyebrow {
		color: var(--meeting-mark);
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.meeting__heading {
		max-width: 16em;
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.meeting__lead {
		max-width: 34em;
		text-wrap: pretty;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}
	:where(.meeting__heading + *).meeting__lead {
		margin-block-start: var(--so-space-md);
	}
	.meeting__when {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xs);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	.meeting__when:where(:not(:first-child)) {
		border-block-start: 1px solid var(--meeting-rule);
		padding-block-start: var(--so-space-md);
	}
	.meeting__date {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.meeting__time, .meeting__duration {
		font-variant-numeric: tabular-nums;
	}
	.meeting__location, .meeting__note, .meeting__detail {
		white-space: pre-line;
	}
	.meeting__host {
		display: flex;
		gap: var(--so-space-md);
		align-items: center;
	}
	.meeting__clip {
		flex: 0 0 min(28%, 5.5rem);
		border-radius: var(--so-radius-sm);
		overflow: hidden;
	}
	:where(.meeting__clip) :global(.meeting__portrait) {
		display: block;
		width: 100%;
		aspect-ratio: 1;
		object-fit: cover;
		object-position: center 30%;
	}
	.meeting__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.meeting__role {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.meeting__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-xs) var(--so-space-lg);
	}
	:where(.meeting__actions) :global(.meeting__link) {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
		max-width: 100%;
	}
	@container invitation (width < 25rem) {
		:where(.meeting__actions) :global(.meeting__action) {
			width: 100%;
		}
	}
	@container invitation (width < 16rem) {
		.meeting__host {
			flex-direction: column;
			align-items: start;
		}
		.meeting__clip {
			flex: none;
			width: min(45%, 5.5rem);
		}
	}
	.meeting__details {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-lg);
	}
	.meeting__agenda {
		border-block-start: 1px solid currentColor;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.meeting__point {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		padding-block: var(--so-space-lg);
		border-block-end: 1px solid var(--meeting-rule);
		column-gap: var(--so-space-md);
	}
	.meeting__point:where(:has(.meeting__number)) {
		grid-template-columns: minmax(0, max-content) minmax(0, 1fr);
	}
	.meeting__title, .meeting__number {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.meeting__number {
		color: var(--meeting-mark);
		font-variant-numeric: tabular-nums;
	}
	.meeting__detail:where(:not(:first-child)) {
		margin-block-start: var(--so-space-xs);
	}
	.meeting__detail, .meeting__note {
		max-width: 38em;
		text-wrap: pretty;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}

	@container meeting (min-width: 56rem) {
		.meeting__inner:where(:has(.meeting__invitation + .meeting__details)) {
			--meeting-columns: max(2, var(--so-grid-columns));
			--meeting-span: round(max(1, min(var(--meeting-columns) - 1, var(--meeting-columns) * var(--meeting-split) / 12)), 1);
			grid-template-columns: repeat(var(--meeting-columns), minmax(0, 1fr));
			max-width: var(--so-container-content);
			column-gap: var(--so-grid-gutter);
		}
		:where(.meeting__inner:has(.meeting__invitation + .meeting__details)) .meeting__invitation {
			grid-column: 1 / span var(--meeting-span);
		}
		:where(.meeting__invitation + *).meeting__details {
			grid-column: calc(var(--meeting-span) + 1) / -1;
		}
	}
</style>
