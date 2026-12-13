<script>
	/**
	 * One person's page, opened: the trail back to everyone, then the person beside their portrait (their role, their
	 * name as the page's title, what they work on and a line in their own words), how to reach them as a ledger with an
	 * action that names them, their story, and their credentials (qualifications, registration and where to check
	 * them), quiet, under the portrait.
	 *
	 * From a tablet up the portrait stands at the start, 4:5, beside the words, and the credentials sit under it, so
	 * the story column and the portrait column each read down on their own. On a phone, and at any width without a
	 * portrait, the picture becomes a small plate (the portrait, or the person's initials on a quiet mat) beside the
	 * role and name, so the name, the number and the action are on the first screen and an empty frame is never drawn.
	 * Without a portrait on a wide screen the plate hangs in the margin beside the name, every line of the person's
	 * words starts on one edge, and how to reach them and their credentials stack in the end column.
	 *
	 * Each group under the name carries a small heading one level below it, so the page's outline reads name → contact
	 * → background → qualifications and registration.
	 */
	import { getContext } from 'svelte';
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';

	let {
		showBreadcrumbs = true,
		portrait = { assetId: null, alt: '' },
		eyebrow = 'Founding principal',
		heading = 'Eleanor Harrow',
		headingLevel = 'h1',
		lead = 'Retirement income and later-life planning',
		quote = 'A plan you understand is a plan you will keep.',
		contactLabel = 'Contact',
		contacts = [
			{ id: 'row-1', label: 'Office phone, ask for Eleanor', value: '+44 20 7946 0321', link: { type: 'tel', target: '+442079460321' } },
			{ id: 'row-2', label: 'Email', value: 'eleanor@harrowlane.example', link: { type: 'email', target: 'eleanor@harrowlane.example' } }
		],
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		bodyLabel = 'Background',
		body = [],
		showCredentials = true,
		registrationLabel = 'Qualifications and registration',
		qualifications = 'Example: a diploma in financial planning, kept up to date every year',
		registration = 'Example: registered with the firm’s regulator as a financial adviser, with an individual reference number.',
		verifyLabel = '',
		verifyLink = null,
		firmLabel = '',
		firmLink = null,
		variant_tone = 'default',
		so_text,
		so_eager = false,
		so_editing = false,
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// The trail the page hands down, from Home to the page itself ({ name, route }). Nothing where none is handed down.
	const trail = getContext('siteorigin:breadcrumb');
	const steps = $derived(showBreadcrumbs === true && Array.isArray(trail) && trail.length > 1 ? trail : []);
	const text = visitorText();
	const textLang = visitorTextLang();
	const uid = $props.id();
	const crumbsId = `so-crumbs:${uid}`;

	/** The groups' headings sit one level below the name (Heading 6 at most), so the outline skips none. */
	const groupHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 1) + 1, 6)}`);
	const rows = $derived((Array.isArray(contacts) ? contacts : []).filter((row) => has(row?.value)));
	const pictured = $derived(has(portrait));
	const primary = $derived(has(primaryLabel) && (so_editing || has(primaryLink)));
	const secondary = $derived(has(secondaryLabel) && (so_editing || has(secondaryLink)));
	const hasContact = $derived(rows.length > 0 || primary || secondary);
	const verifies = $derived(has(verifyLabel) && (so_editing || has(verifyLink)));
	const firmLinked = $derived(has(firmLabel) && (so_editing || has(firmLink)));
	const hasCredentials = $derived(showCredentials && (has(qualifications) || has(registration) || verifies || firmLinked));
	const identified = $derived(has(heading) || has(eyebrow));
	const introduced = $derived(has(lead) || has(quote));
	const aside = $derived(hasContact || (!pictured && hasCredentials));
	const present = $derived(pictured || identified || introduced || hasContact || hasCredentials || has(body) || steps.length);
	// A portrait or the contact column spans the rows of copy. Give the last row the spare space,
	// so a missing introduction or ledger never leaves an empty row and two gutters.
	const wideRows = $derived.by(() => {
		const count = [identified, introduced, pictured && hasContact, has(body)].filter(Boolean).length;
		return 'auto '.repeat(Math.max(0, count - 1)) + '1fr';
	});

	/** A telephone number or an email address, set large in the serif. */
	const direct = (link) => link?.type === 'tel' || link?.type === 'email' || /^(tel|mailto):/i.test(String(link?.href ?? ''));
	/** The first letters of a name's first and last words, for a person with no portrait. */
	function initials(name) {
		const words = String(name ?? '')
			.trim()
			.split(/\s+/)
			.filter(Boolean);
		if (!words.length) return '';
		const first = Array.from(words[0])[0] ?? '';
		const last = words.length > 1 ? (Array.from(words[words.length - 1])[0] ?? '') : '';
		return (first + last).toLocaleUpperCase();
	}
	/** The portrait sits beside the name, so it is decorative: its words would only repeat the name. */
	const decorative = (image) => ({ ...image, alt: '' });
</script>

<!-- Their qualifications, their registration, and where to check it: quiet, under a hairline. -->
{#snippet credentials()}
	{#if hasCredentials}
		<div class={['profile__registration', so_o?.registration]}>
			{#if has(registrationLabel)}
				<svelte:element this={groupHeading} data-so-text={so_text?.('registrationLabel')} class="profile__label">{registrationLabel}</svelte:element>
			{/if}
			{#if has(qualifications)}<p data-so-text={so_text?.('qualifications')} class={['profile__qualifications', so_o?.qualifications]}>{qualifications}</p>{/if}
			{#if has(registration)}<p data-so-text={so_text?.('registration')} class={['profile__statement', so_o?.statement]}>{registration}</p>{/if}
			{#if verifies || firmLinked}
				<ul class="profile__checks" role="list">
					{#if verifies}<li><SoLink data-so-text={so_text?.('verifyLabel')} link={verifyLink} appearance="text" class="profile__check">{verifyLabel}</SoLink></li>{/if}
					{#if firmLinked}<li><SoLink data-so-text={so_text?.('firmLabel')} link={firmLink} appearance="text" class="profile__check">{firmLabel}</SoLink></li>{/if}
				</ul>
			{/if}
		</div>
	{/if}
{/snippet}

<section
	class={['profile', 'so-section', !present && 'profile--empty', `profile--tone-${variant_tone}`, pictured ? 'profile--pictured' : 'profile--plate', so_o?.root, className]}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
>
	<div class={['profile__inner', so_o?.container]}>
		{#if steps.length}
			<!-- Named by a hidden element rather than aria-label, so the name can be marked as English when it is. -->
			<nav class="profile__breadcrumb" aria-labelledby={crumbsId}>
				<span id={crumbsId} hidden lang={textLang('breadcrumb')}>{text().breadcrumb}</span>
				<ol class="profile__crumbs">
					{#each steps as step, i (i)}
						<li class="profile__crumb">
							{#if i < steps.length - 1}
								<a class="profile__crumb-link" href={resolve(step.route)} lang={step.name ? undefined : textLang('home')}>{step.name || text().home}</a>
							{:else}
								<span aria-current="page">{step.name}</span>
							{/if}
						</li>
					{/each}
				</ol>
			</nav>
		{/if}

		<div class={['profile__grid', so_o?.grid]} style:--profile-rows={wideRows}>
			{#if identified}
				<div class={['profile__identity', so_o?.identity]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['profile__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['profile__name', so_o?.heading]}>{heading}</svelte:element>
					{/if}
				</div>
			{/if}

			{#if introduced}
				<div class={['profile__intro', so_o?.intro]}>
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['profile__lead', so_o?.lead]}>{lead}</p>{/if}
					{#if has(quote)}<p data-so-text={so_text?.('quote')} class={['profile__quote', so_o?.quote]}>{quote}</p>{/if}
				</div>
			{/if}

			<!-- How to reach them, then (without a portrait) their credentials: the end column on a wide screen. On a phone
			     this is not a box of its own. -->
			{#if aside}
				<div class={['profile__aside', so_o?.aside]}>
					{#if hasContact}
						<div class={['profile__contact', so_o?.contact]}>
							{#if rows.length}
								{#if has(contactLabel)}
									<svelte:element this={groupHeading} data-so-text={so_text?.('contactLabel')} class="profile__label">{contactLabel}</svelte:element>
								{/if}
								<dl class={['profile__ledger', so_o?.ledger]}>
									{#each contacts ?? [] as row (row.id)}
										{#if rows.includes(row)}
											<div class={['profile__row', so_o?.ledgerRow, so_oi?.[row.id]?.ledgerRow]}>
												{#if has(row.label)}<dt data-so-text={so_text?.('contacts.label', row.id)} class="profile__term">{row.label}</dt>{:else}<dt class="so-visually-hidden">{contactLabel}</dt>{/if}
												<dd class={['profile__value', has(row.link) && direct(row.link) && 'profile__value--direct', so_o?.ledgerValue, so_oi?.[row.id]?.ledgerValue]}>
													{#if has(row.link)}
														<SoLink data-so-text={so_text?.('contacts.value', row.id)} link={row.link} appearance="plain" class="profile__value-link" dir="auto">{row.value}</SoLink>
													{:else}
														<span data-so-text={so_text?.('contacts.value', row.id)} dir="auto">{row.value}</span>
													{/if}
												</dd>
											</div>
										{/if}
									{/each}
								</dl>
							{/if}
							{#if primary || secondary}
								<div class={['profile__actions', so_o?.actions]}>
									{#if primary}
										<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['profile__action', so_o?.action]}>{primaryLabel}</SoLink>
									{/if}
									{#if secondary}
										<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="text" class={['profile__link', so_o?.link]}>{secondaryLabel}</SoLink>
									{/if}
								</div>
							{/if}
						</div>
					{/if}
					{#if !pictured}{@render credentials()}{/if}
				</div>
			{/if}

			<!-- The portrait, and the credentials under it: one column at the start from a tablet up; on a phone each in its
			     own place. Either way the page reads name, contact, credentials, background, in the source as on the screen;
			     the picture sits beside the name, so it says nothing a reader would miss. -->
			<div class={['profile__side', so_o?.portraitRail]}>
				{#if pictured}
					<SoImage image={decorative(portrait)} eager={so_eager} sizes="(min-width: 768px) 40vw, 96px" class={['profile__portrait', so_o?.portrait]} />
					{@render credentials()}
				{:else if has(heading)}
					<div class={['profile__portrait', 'profile__initials', so_o?.portrait]} aria-hidden="true">{initials(heading)}</div>
				{/if}
			</div>

			{#if has(body)}
				<div class={['profile__story', so_o?.story]}>
					{#if has(bodyLabel)}
						<svelte:element this={groupHeading} data-so-text={so_text?.('bodyLabel')} class="profile__label">{bodyLabel}</svelte:element>
					{/if}
					<SoRichText data-so-text={so_text?.('body')} value={body} class={['profile__body', so_o?.body]} />
				</div>
			{/if}
		</div>
	</div>
</section>

<style>
	/* The colours the parts draw with, at no specificity, so each tone below sets its own. */
	:where(.profile) {
		--profile-mark: var(--so-color-brand);
		--profile-quiet: var(--so-color-muted);
		--profile-rule: var(--so-color-border);
		--profile-edge: var(--so-color-text);
		--profile-mat: var(--so-color-surface-alt);
	}
	:where(.profile--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* The paper hairline all but vanishes on linen: here it is mixed from the ink, as across the theme. */
	:where(.profile--tone-muted) {
		--profile-rule: color-mix(in srgb, currentColor 22%, transparent);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--profile-mat: var(--so-color-background);
	}

	/* A page's opening: less air above than a section takes, so the person is the first thing read. */
	.profile {
		align-content: center;
		padding-block: clamp(var(--so-space-2xl), 1.5rem + 3vw, var(--so-space-3xl)) var(--so-space-section);
	}
	.profile__inner {
		container-type: inline-size;
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The trail: small and quiet, each step a fingertip tall without pushing the name down. */
	.profile__breadcrumb {
		margin-block: -0.5rem calc(var(--so-space-xl) - 0.5rem);
	}
	.profile__crumbs {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	/* Each link is a fingertip tall; the current page's name keeps its own line height, so a long name that wraps
	   reads as one name rather than two lines a target apart. */
	.profile__crumb {
		display: inline-flex;
		align-items: center;
	}
	:where(.profile__crumb + .profile__crumb)::before {
		content: '/';
		content: '/' / '';
		margin-inline: var(--so-space-xs);
		color: var(--profile-rule);
	}
	.profile__crumb-link {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		min-width: 2.75rem;
		/* The pages above are quiet links; the person's own page stands in the ink, as on every page's breadcrumb. */
		color: var(--profile-quiet);
		text-decoration: none;
		transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	@media (hover: hover) {
		.profile__crumb-link:where(:hover) {
			color: var(--profile-mark);
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 0.2em;
		}
	}

	/* A phone: the plate beside the role and name; everything else beneath, full width, in reading order. The side
	   and end columns are not boxes of their own here, so the portrait, the contact and the credentials each take
	   their own place. */
	.profile:where(.profile--empty) {
		padding-block: 0;
	}
	.profile__side,
	.profile__aside {
		display: contents;
	}
	.profile__grid {
		--profile-rail-scale: 100;
		--profile-contact-share: 4;
		display: grid;
		grid-template-columns: 6rem minmax(0, 1fr);
		column-gap: var(--so-space-md);
		row-gap: var(--so-space-lg);
	}
	:where(.profile--plate) .profile__grid {
		grid-template-columns: 4.5rem minmax(0, 1fr);
	}

	:where(.profile__grid) :global(.profile__portrait) {
		grid-area: 1 / 1;
		align-self: start;
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 5;
		object-fit: cover;
		object-position: 50% 20%;
		border-radius: var(--so-radius-sm);
	}
	/* No portrait: a monogram, the initials large in the serif on the quiet mat, an ink rule over it like the ledger's,
	   so the plate reads as a mark of its own rather than a frame waiting for a picture. */
	.profile__initials {
		display: grid;
		place-items: center;
		background-color: var(--profile-mat);
		border-block-start: 1px solid var(--profile-edge);
		color: var(--so-color-text);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: 1;
		letter-spacing: var(--so-text-h2-tracking);
	}

	.profile__identity {
		grid-column: 2;
		align-self: center;
		min-width: 0;
	}
	.profile__identity:where(.profile--plate .profile__grid:not(:has(.profile__initials)) .profile__identity) {
		grid-column: 1 / -1;
	}
	.profile__eyebrow {
		color: var(--profile-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.profile__eyebrow) + .profile__name {
		margin-block-start: var(--so-space-xs);
	}
	.profile__name {
		max-width: 16em;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-wrap: balance;
	}

	.profile__intro {
		grid-column: 1 / -1;
		display: grid;
		gap: var(--so-space-md);
		max-width: 34em;
	}
	.profile__lead {
		text-wrap: balance;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}
	/* Their own words: the one italic on the page, in the serif, in ink like the roster's mottos. */
	.profile__quote {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-style: italic;
		font-weight: var(--so-text-h3-weight);
		line-height: 1.35;
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: pretty;
	}

	/* A group's heading: small and quiet, a label rather than a headline, so the name stays the one large thing. */
	.profile__label {
		color: var(--profile-quiet);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}

	/* How to reach them: the ledger (an ink rule, hairlines between rows, a telephone number and an email address
	   large in the serif), then the action that names them. */
	.profile__contact {
		grid-column: 1 / -1;
		container-type: inline-size;
		display: grid;
		align-content: start;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	.profile__ledger {
		display: grid;
		margin: 0;
		border-block-start: 1px solid var(--profile-edge);
	}
	.profile__row {
		display: grid;
		gap: var(--so-space-2xs);
		padding-block: var(--so-space-sm);
		border-block-end: 1px solid var(--profile-rule);
	}
	.profile__term {
		color: var(--profile-quiet);
		text-wrap: balance;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.profile__value {
		min-width: 0;
		margin: 0;
		overflow-wrap: anywhere;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	.profile__value--direct {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	/* A fingertip-sized target around the value, drawn past its lines so the row never moves and a value that wraps (a
	   long address) keeps its own lines clear of the label above; a hairline under it says it acts. */
	:where(.profile__value) :global(.profile__value-link) {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		margin-block: min(0px, calc((1lh - 2.75rem) / 2));
		color: inherit;
		text-decoration: underline;
		text-decoration-color: var(--profile-quiet);
		text-decoration-thickness: 1px;
		text-underline-offset: 0.22em;
		transition: color 150ms cubic-bezier(0.2, 0, 0, 1), text-decoration-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	@media (hover: hover) {
		:where(.profile__value) :global(.profile__value-link:where(:hover)) {
			color: var(--profile-mark);
			text-decoration-color: currentColor;
		}
	}
	@container (min-width: 26rem) {
		.profile__row {
			grid-template-columns: minmax(7rem, 2fr) minmax(0, 5fr);
			align-items: baseline;
			column-gap: var(--so-space-lg);
		}
	}

	.profile__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-sm) var(--so-space-lg);
		margin-block-start: var(--so-space-xs);
	}
	/* The text links are a fingertip tall on any screen. Their work, beside the button, takes its extra height back
	   from its margins so nothing moves; the register and the firm's page each keep a row of their own, so two never
	   overlap. */
	:where(.profile__actions, .profile__checks) :global(:is(.profile__link, .profile__check)) {
		padding-block: max(0.2em, calc((2.75rem - 1lh) / 2));
	}
	:where(.profile__actions) :global(.profile__link) {
		margin-block: min(0px, calc((1lh - 2.75rem) / 2 + 0.2em));
	}
	/* With no ledger above it, the button starts the group, level with the name. */
	.profile__actions:where(:first-child) {
		margin-block-start: 0;
	}
	:where(.profile__actions) :global(.profile__action) {
		text-wrap: balance;
	}
	@container (max-width: 29.98rem) {
		:where(.profile__actions) :global(.profile__action) {
			width: 100%;
		}
	}

	.profile__story {
		grid-column: 1 / -1;
		display: grid;
		align-content: start;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	/* A comfortable measure, about sixty-five characters, however wide the column. */
	:where(.profile__story) :global(.profile__body) {
		max-width: 32em;
	}

	/* Credentials: quiet, under a hairline, never louder than the person. */
	.profile__registration {
		grid-column: 1 / -1;
		display: grid;
		align-content: start;
		gap: var(--so-space-xs);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--profile-rule);
		min-width: 0;
	}
	.profile__qualifications,
	.profile__statement {
		max-width: 34em;
		text-wrap: pretty;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.profile__checks {
		display: grid;
		gap: 0;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* From a tablet, with a portrait: the portrait at the start, the registration under it; the person, how to reach
	   them and their story down the other column. The story begins where the ledger ends, whatever the picture's
	   height, and the registration where the picture ends. */
	@container (min-width: 40rem) {
		:where(.profile--pictured) .profile__grid {
			grid-template-columns: calc((100% - var(--so-grid-gutter)) * 0.4 * var(--profile-rail-scale) / 100) minmax(0, 1fr);
			grid-template-rows: var(--profile-rows);
			column-gap: var(--so-grid-gutter);
			row-gap: var(--so-space-xl);
		}
		:where(.profile--pictured) :is(.profile__intro, .profile__contact, .profile__story) {
			grid-column: 2;
		}
		:where(.profile--pictured) .profile__side {
			grid-area: 1 / 1 / -1 / 2;
			display: flex;
			flex-direction: column;
			gap: var(--so-space-xl);
			min-width: 0;
		}
	}
	/* No portrait: from a wider page (not a tablet, where the end column would leave how to reach them a few words a
	   line) the contact and credentials move into a column of their own. */
	@container (min-width: 56rem) {
		/* The plate hangs in the margin beside the name, every line of the person's words starts on the
		   name's edge, and how to reach them and their credentials stack in the end column from the top. */
		:where(.profile--plate) .profile__grid {
			grid-template-columns: 7.5rem minmax(0, 1fr) calc((100% - 7.5rem - 2 * var(--so-space-xl)) * var(--profile-contact-share) / (6 + var(--profile-contact-share)));
			grid-template-rows: var(--profile-rows);
			column-gap: var(--so-space-xl);
			row-gap: var(--so-space-xl);
		}
		:where(.profile--plate) .profile__grid:where(:not(:has(.profile__aside))) {
			grid-template-columns: 7.5rem minmax(0, 1fr);
		}
		:where(.profile--plate) :is(.profile__intro, .profile__story, .profile__identity) {
			grid-column: 2;
		}
		:where(.profile--plate) .profile__initials {
			grid-row: 1 / -1;
		}
		:where(.profile--plate) .profile__identity {
			align-self: start;
		}
		:where(.profile--plate) .profile__aside {
			grid-area: 1 / 3 / -1 / 4;
			display: flex;
			flex-direction: column;
			gap: var(--so-space-xl);
			min-width: 0;
			margin-inline-start: calc(var(--so-grid-gutter) - var(--so-space-xl));
		}
	}
	@container (min-width: 60rem) {
		/* The portrait stops growing at 25rem, so the credentials under it stay in the first screen. */
		:where(.profile--pictured) .profile__grid {
			grid-template-columns: minmax(0, calc(25rem * var(--profile-rail-scale) / 100)) minmax(0, 1fr);
			column-gap: calc(var(--so-grid-gutter) * 2);
		}
	}
</style>
