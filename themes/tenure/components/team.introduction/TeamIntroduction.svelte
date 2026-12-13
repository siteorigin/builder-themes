<script>
	/**
	 * One person's page, opened by the thing that matters most about meeting them. Four arrangements of the same facts:
	 *
	 * - names: the portrait stands between the person's given and family names, as two people are introduced; how to
	 *   reach them follows as one deep band, then their story in a single centred column.
	 * - number: the telephone number is the largest thing on the page, for the visitor who came back for it, and the
	 *   person can be saved to a phone's contacts.
	 * - office: everyone in the office stays listed down a deep column, the open person marked, beside their work on
	 *   a light sheet. On a phone the list follows the profile.
	 * - story: the name runs across the page and the biography opens it, the portrait set into the prose; how to reach
	 *   them stands beside it on a deep panel (before it, on a phone).
	 *
	 * Their professional standing is always ordinary reading text. A missing portrait becomes initials where the
	 * arrangement needs a picture and nothing elsewhere; a missing motto leaves no gap. A name too long to stand
	 * beside a portrait, or of one word, goes whole under it.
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
		splitName = true,
		dropCap = true,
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
		saveLabel = '',
		secondaryLabel = '',
		secondaryLink = null,
		bodyLabel = 'Background',
		body = [],
		showCredentials = true,
		registrationLabel = 'Qualifications and registration',
		qualifications = 'Example: a diploma in financial planning, kept up to date every year',
		registration = 'Example: registered with the firm’s regulator as a financial adviser, with an individual reference number.',
		firmLabel = '',
		firmLink = null,
		peopleLabel = 'Also at the firm',
		people = [],
		variant_layout = 'names',
		so_text,
		so_eager = false,
		so_editing = false,
		so_o = undefined,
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

	const groupHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 1) + 1, 6)}`);
	const pictured = $derived(has(portrait));
	const office = $derived(variant_layout === 'office');
	const rows = $derived((Array.isArray(contacts) ? contacts : []).filter((row) => has(row?.value)));
	const action = $derived(has(primaryLabel) && (so_editing || has(primaryLink)));
	const service = $derived(has(secondaryLabel) && (so_editing || has(secondaryLink)));
	const practice = $derived(has(firmLabel) && (so_editing || has(firmLink)));
	const standing = $derived(showCredentials && (has(qualifications) || has(registration) || practice));
	const story = $derived(has(body) || has(quote));
	/** Everyone else; in the office's own list the person whose page this is stays, marked. */
	const others = $derived((Array.isArray(people) ? people : []).some((person) => has(person?.name) && (office || person.name !== heading)));

	const parts = $derived(
		String(heading ?? '')
			.trim()
			.split(/\s+/)
			.filter(Boolean)
	);
	const given = $derived(parts.slice(0, -1).join(' '));
	const family = $derived(parts.at(-1) ?? '');
	/** Only two short halves can stand on either side of a portrait. */
	const divided = $derived(splitName && variant_layout === 'names' && parts.length > 1 && [given, family].every((half) => Array.from(half).length <= 10));
	const initials = $derived(
		(parts.length > 1 ? [parts[0], family] : parts)
			.map((word) => Array.from(word)[0] ?? '')
			.join('')
			.toLocaleUpperCase()
	);
	/** What a row opens: a call, a message, or neither. */
	const opens = (row, kind) => row?.link?.type === kind || new RegExp(`^${kind === 'tel' ? 'tel' : 'mailto'}:`, 'i').test(String(row?.link?.href ?? ''));
	const decorative = (image) => ({ ...image, alt: '' });

	/** Save the destination of each contact link. Its visible text may just say “Call the office”. */
	function destination(kind) {
		const link = rows.find((row) => opens(row, kind))?.link;
		if (!link) return '';
		const address = String(link.href ?? link.target ?? '').replace(/^(tel|mailto):/i, '').split('?')[0];
		try {
			return decodeURIComponent(address);
		} catch {
			return address;
		}
	}
	const phone = $derived(destination('tel'));
	const email = $derived(destination('email'));
	const saves = $derived(variant_layout === 'number' && has(saveLabel) && has(heading) && (has(phone) || has(email)));
	const reachable = $derived(rows.length > 0 || action);
	const present = $derived(steps.length || pictured || has(heading) || has(eyebrow) || has(lead) || story || reachable || service || standing || others);
	const card = $derived.by(() => {
		const escape = (value) => String(value ?? '').replace(/[\r\n]+/g, ' ').replace(/([\\,;])/g, '\\$1');
		const lines = ['BEGIN:VCARD', 'VERSION:3.0', `N:${escape(family)};${escape(given)};;;`, `FN:${escape(heading)}`];
		if (has(eyebrow)) lines.push(`TITLE:${escape(eyebrow)}`);
		if (phone) lines.push(`TEL;TYPE=WORK,VOICE:${escape(phone)}`);
		if (email) lines.push(`EMAIL;TYPE=WORK:${escape(email)}`);
		return `data:text/vcard;charset=utf-8,${encodeURIComponent([...lines, 'END:VCARD', ''].join('\r\n'))}`;
	});
</script>

{#snippet crumbs()}
	{#if steps.length}
		<nav class="intro-person__breadcrumb" aria-labelledby={crumbsId}>
			<span id={crumbsId} hidden lang={textLang('breadcrumb')}>{text().breadcrumb}</span>
			<ol class="intro-person__crumbs">
				{#each steps as step, i (i)}
					<li class="intro-person__crumb">
						{#if i < steps.length - 1}
							<a class="intro-person__crumb-link" href={resolve(step.route)} lang={step.name ? undefined : textLang('home')}>{step.name || text().home}</a>
						{:else}
							<span aria-current="page">{step.name}</span>
						{/if}
					</li>
				{/each}
			</ol>
		</nav>
	{/if}
{/snippet}

{#snippet picture(plate)}
	{#if pictured}
		<SoImage image={decorative(portrait)} eager={so_eager} sizes="(min-width: 768px) 260px, 130px" class={['intro-person__portrait', so_o?.portrait]} />
	{:else if plate && initials}
		<div class={['intro-person__portrait', 'intro-person__initials', so_o?.portrait]} aria-hidden="true">{initials}</div>
	{/if}
{/snippet}

{#snippet name()}
	{#if has(heading)}
		<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['intro-person__name', so_o?.heading]}>{#if divided}<span class="intro-person__given">{given}</span>{' '}<span class="intro-person__family">{family}</span>{:else}{heading}{/if}</svelte:element>
	{/if}
{/snippet}

{#snippet role()}
	{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['intro-person__role', so_o?.eyebrow]}>{eyebrow}</p>{/if}
{/snippet}

{#snippet focus()}
	{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['intro-person__lead', so_o?.lead]}>{lead}</p>{/if}
{/snippet}

{#snippet reach()}
	{#if reachable}
		<div class={['intro-person__reach', !office && 'intro-person__reach--tone-inverse', so_o?.contact]}>
			{#if has(contactLabel)}<svelte:element this={groupHeading} data-so-text={so_text?.('contactLabel')} class="so-visually-hidden">{contactLabel}</svelte:element>{/if}
			{#if rows.length}
				<dl class={['intro-person__contacts', rows.length > 2 && 'intro-person__contacts--many']}>
					{#each contacts ?? [] as row (row.id)}
						{#if rows.includes(row)}
							<div class={['intro-person__contact', opens(row, 'tel') && 'intro-person__contact--number', so_o?.contactRow]}>
								{#if has(row.label)}<dt data-so-text={so_text?.('contacts.label', row.id)} class={['intro-person__term', rows.length <= 2 && opens(row, 'email') && 'so-visually-hidden']}>{row.label}</dt>{:else}<dt class="so-visually-hidden">{contactLabel}</dt>{/if}
								<dd class="intro-person__value">
									{#if has(row.link)}
										<SoLink data-so-text={so_text?.('contacts.value', row.id)} link={row.link} appearance="plain" class="intro-person__value-link" dir="auto">{row.value}</SoLink>
									{:else}
										<span data-so-text={so_text?.('contacts.value', row.id)} dir="auto">{row.value}</span>
									{/if}
								</dd>
							</div>
						{/if}
					{/each}
				</dl>
			{/if}
			{#if saves}
				<a class={['so-btn', 'so-btn--primary', 'intro-person__action', so_o?.action]} href={card} download={`${parts.join('-').toLowerCase()}.vcf`}><span data-so-text={so_text?.('saveLabel')}>{saveLabel}</span></a>
			{:else if action}
				<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['intro-person__action', so_o?.action]}>{primaryLabel}</SoLink>
			{/if}
		</div>
	{/if}
{/snippet}

{#snippet account()}
	{#if has(body)}
		{#if has(bodyLabel)}<svelte:element this={groupHeading} data-so-text={so_text?.('bodyLabel')} class="so-visually-hidden">{bodyLabel}</svelte:element>{/if}
		<SoRichText data-so-text={so_text?.('body')} value={body} class={['intro-person__body', so_o?.body]} />
	{/if}
{/snippet}

{#snippet words()}
	{#if has(quote)}<p data-so-text={so_text?.('quote')} class={['intro-person__quote', so_o?.quote]}>{quote}</p>{/if}
{/snippet}

{#snippet work()}
	{#if service}
		<p class="intro-person__work"><SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="link" class={['intro-person__work-link', so_o?.link]}>{secondaryLabel}</SoLink></p>
	{/if}
{/snippet}

{#snippet record()}
	{#if standing}
		<div class={['intro-person__record', so_o?.registration]}>
			{#if has(registrationLabel)}<svelte:element this={groupHeading} data-so-text={so_text?.('registrationLabel')} class="intro-person__label">{registrationLabel}</svelte:element>{/if}
			{#if has(qualifications)}<p data-so-text={so_text?.('qualifications')} class={so_o?.qualifications}>{qualifications}</p>{/if}
			{#if has(registration)}<p data-so-text={so_text?.('registration')} class={so_o?.statement}>{registration}</p>{/if}
			{#if practice}<p><SoLink data-so-text={so_text?.('firmLabel')} link={firmLink} appearance="link" class="intro-person__firm">{firmLabel}</SoLink></p>{/if}
		</div>
	{/if}
{/snippet}

{#snippet colleagues()}
	{#if others}
		<div class="intro-person__people">
			{#if has(peopleLabel)}<svelte:element this={groupHeading} data-so-text={so_text?.('peopleLabel')} class="intro-person__label">{peopleLabel}</svelte:element>{/if}
			<ul class={['intro-person__names', so_o?.colleagues]} role="list">
				{#each people as person (person.id)}
					{#if has(person.name) && (office || person.name !== heading)}
						<li class={['intro-person__colleague', person.name === heading && 'intro-person__colleague--open', so_o?.colleague]}>
							{#if person.name === heading || !has(person.link)}
								<span aria-current={person.name === heading ? 'page' : undefined} data-so-text={so_text?.('people.name', person.id)} class="intro-person__colleague-name">{person.name}</span>
							{:else}
								<SoLink data-so-text={so_text?.('people.name', person.id)} link={person.link} appearance="plain" class="intro-person__colleague-name intro-person__colleague-link">{person.name}</SoLink>
							{/if}
							{#if office && has(person.role)}<span data-so-text={so_text?.('people.role', person.id)} class="intro-person__colleague-role">{person.role}</span>{/if}
						</li>
					{/if}
				{/each}
			</ul>
		</div>
	{/if}
{/snippet}

<section
	class={['intro-person', 'so-section', `intro-person--layout-${variant_layout}`, divided && 'intro-person--divided', dropCap && 'intro-person--initial', !pictured && 'intro-person--plate', so_o?.root, className]}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
>
	{#if present || so_editing}
		{#if variant_layout === 'office'}
			<div class="intro-person__office">
				<div class="intro-person__sheet">
					{@render crumbs()}
					<div class="intro-person__who">
						{@render picture(false)}
						<div class="intro-person__title">{@render name()}{@render role()}</div>
					</div>
					{@render focus()}
					{@render reach()}
					{#if story || service}<div class="intro-person__reading">{@render account()}{@render work()}{@render words()}</div>{/if}
					{@render record()}
				</div>
				{#if others}<div class="intro-person__list intro-person__list--tone-inverse">{@render colleagues()}</div>{/if}
			</div>
		{:else if variant_layout === 'number'}
			<div class={['intro-person__band', 'intro-person__band--deep', 'intro-person__band--tone-inverse', so_o?.opening]}>
				<div class={['intro-person__inner', so_o?.container]}>
					{@render crumbs()}
					<div class="intro-person__who">
						{@render picture(true)}
						<div class="intro-person__title">{@render name()}{@render role()}</div>
					</div>
					{@render reach()}
				</div>
			</div>
			{#if story || service || has(lead)}
				<div class="intro-person__band">
					<div class="intro-person__inner intro-person__reading">{@render focus()}{@render account()}{@render words()}{@render work()}</div>
				</div>
			{/if}
			{#if standing || others}<div class="intro-person__band intro-person__band--soft">
				<div class="intro-person__inner intro-person__foot">{@render record()}{@render colleagues()}</div>
			</div>{/if}
		{:else if variant_layout === 'story'}
			<div class="intro-person__band">
				<div class={['intro-person__inner', so_o?.container]}>
					{@render crumbs()}
					<div class="intro-person__title">{@render name()}{@render role()}</div>
					{#if reachable || pictured || story}
						<div class={['intro-person__columns', so_o?.columns]}>
							{#if reachable}<div class={['intro-person__beside', so_o?.contactSide]}>{@render reach()}</div>{/if}
							{#if pictured || story}<div class={['intro-person__reading', so_o?.reading]}>{@render picture(false)}{@render account()}{@render words()}</div>{/if}
						</div>
					{/if}
				</div>
			</div>
			{#if has(lead) || service || standing || others}
				<div class="intro-person__band intro-person__band--soft">
					<div class="intro-person__inner intro-person__foot">
						{#if has(lead) || service}<div class="intro-person__practice">{@render focus()}{@render work()}</div>{/if}
						{@render record()}{@render colleagues()}
					</div>
				</div>
			{/if}
		{:else}
			<div class="intro-person__band">
				<div class={['intro-person__inner', so_o?.container]}>
					{@render crumbs()}
					<div class="intro-person__pair">{@render picture(true)}{@render name()}</div>
					{#if has(eyebrow) || has(lead)}<div class="intro-person__under">{@render role()}{@render focus()}</div>{/if}
				</div>
			</div>
			{#if reachable}<div class="intro-person__band intro-person__band--deep intro-person__band--reach">
				<div class="intro-person__inner">{@render reach()}</div>
			</div>{/if}
			{#if story || service}
				<div class="intro-person__band">
					<div class="intro-person__inner intro-person__reading">{@render account()}{@render words()}{@render work()}</div>
				</div>
			{/if}
			{#if standing || others}<div class="intro-person__band intro-person__band--soft">
				<div class="intro-person__inner intro-person__foot">{@render record()}{@render colleagues()}</div>
			</div>{/if}
		{/if}
	{/if}
</section>

<style>
	/* The colours the parts draw with, at no specificity, so each ground below sets its own. */
	:where(.intro-person) {
		--person-mark: var(--so-color-brand);
		--person-quiet: var(--so-color-muted);
		--person-ring: var(--so-color-focus);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
	}
	.intro-person__band {
		padding-block: var(--so-space-2xl);
	}
	.intro-person__band:where(:first-child) {
		padding-block-start: var(--so-space-lg);
	}
	.intro-person__band:where(.intro-person__band--soft) {
		background-color: var(--so-color-surface-alt);
	}
	.intro-person__band:where(.intro-person__band--deep),
	.intro-person__list,
	.intro-person__reach:where(.intro-person--layout-story .intro-person__reach) {
		--person-mark: var(--so-color-accent);
		--person-quiet: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
		--person-ring: var(--so-color-on-inverse);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.intro-person__inner {
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	.intro-person__breadcrumb {
		margin-block-end: var(--so-space-md);
	}
	.intro-person__crumbs {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.intro-person__crumb {
		display: inline-flex;
		align-items: center;
	}
	:where(.intro-person__crumb + .intro-person__crumb)::before {
		content: '/';
		content: '/' / '';
		margin-inline: var(--so-space-xs);
		color: var(--person-quiet);
	}
	.intro-person__crumb-link {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		min-width: 2.75rem;
		color: var(--person-quiet);
		text-decoration: none;
	}
	.intro-person__crumb-link:where(:focus-visible) {
		outline: 2px solid var(--person-ring);
	}

	:where(.intro-person) :global(.intro-person__portrait) {
		display: block;
		width: 6.5rem;
		height: auto;
		aspect-ratio: 4 / 5;
		object-fit: cover;
		object-position: 50% 20%;
	}
	.intro-person__initials {
		display: grid;
		place-items: center;
		background-color: color-mix(in srgb, currentColor 12%, transparent);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: 1;
	}
	.intro-person__name {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-wrap: balance;
	}
	.intro-person__role {
		margin-block-start: var(--so-space-2xs);
		color: var(--person-mark);
		font-weight: var(--so-text-button-weight);
	}
	.intro-person__lead {
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		text-wrap: balance;
	}
	.intro-person__who {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-items: center;
		gap: var(--so-space-md);
	}
	.intro-person__who:where(.intro-person--layout-office.intro-person--plate .intro-person__who) {
		grid-template-columns: minmax(0, 1fr);
	}

	/* How to reach them: the number in the serif, the address under it, then one action. */
	.intro-person__reach {
		display: grid;
		justify-items: start;
		gap: var(--so-space-md);
	}
	.intro-person__contacts {
		display: grid;
		min-width: 0;
		max-width: 100%;
		gap: var(--so-space-md);
		margin: 0;
	}
	.intro-person__term {
		color: var(--person-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.intro-person__value {
		margin: 0;
	}
	.intro-person__value:where(.intro-person__contact--number .intro-person__value) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h2-weight);
		line-height: 1.2;
		font-variant-numeric: lining-nums;
	}
	:where(.intro-person) :global(.intro-person__value-link) {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		margin-block: min(0px, calc((1lh - 2.75rem) / 2));
		color: inherit;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
	}

	:where(.intro-person) :global(:is(.intro-person__value-link, .intro-person__work-link, .intro-person__firm, .intro-person__colleague-link, .intro-person__action):where(:focus-visible)) {
		outline: 2px solid var(--person-ring);
		outline-offset: 3px;
	}

	.intro-person__reading {
		display: grid;
		gap: var(--so-space-lg);
	}
	:where(.intro-person__reading) :global(.intro-person__body) {
		max-width: 34em;
	}
	:where(.intro-person__reading) :global(.intro-person__body > p:where(:first-child)) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: 1.35;
		text-wrap: pretty;
	}
	.intro-person__quote {
		max-width: 22em;
		font-family: var(--so-text-h3-family);
		font-size: calc(var(--so-text-h3-size) * 1.15);
		font-style: italic;
		line-height: 1.25;
		text-wrap: balance;
	}
	.intro-person__work {
		font-weight: var(--so-text-button-weight);
	}
	:where(.intro-person__work, .intro-person__record) :global(:is(.intro-person__work-link, .intro-person__firm)) {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		color: var(--person-mark);
	}

	.intro-person__label {
		font-family: var(--so-text-h4-family, var(--so-text-h3-family));
		font-size: var(--so-text-h4-size, var(--so-text-lead-size));
		font-weight: var(--so-text-h4-weight, var(--so-text-h3-weight));
		line-height: var(--so-text-h4-line-height, 1.3);
	}
	.intro-person__record {
		display: grid;
		align-content: start;
		gap: var(--so-space-xs);
		max-width: 34em;
	}
	.intro-person__foot {
		display: grid;
		gap: var(--so-space-xl);
	}
	.intro-person__people {
		display: grid;
		align-content: start;
		gap: var(--so-space-xs);
	}
	.intro-person__names {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--so-space-lg);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	:where(.intro-person__names) :global(.intro-person__colleague-name) {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		font-family: var(--so-text-h4-family, var(--so-text-h3-family));
		font-size: var(--so-text-h4-size, var(--so-text-lead-size));
		font-weight: var(--so-text-h4-weight, var(--so-text-h3-weight));
		line-height: 1.2;
	}
	:where(.intro-person__names) :global(.intro-person__colleague-link) {
		color: inherit;
		text-decoration: underline;
		text-decoration-color: var(--person-quiet);
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
	}

	/* Names: the portrait between them. */
	.intro-person__pair,
	.intro-person__under {
		display: grid;
		justify-items: center;
		text-align: center;
	}
	.intro-person__pair {
		gap: var(--so-space-md);
	}
	.intro-person__under {
		gap: var(--so-space-2xs);
		margin-block-start: var(--so-space-xs);
	}
	.intro-person__reach:where(.intro-person--layout-names .intro-person__reach) {
		justify-items: center;
		text-align: center;
	}
	.intro-person__reading:where(.intro-person--layout-names .intro-person__reading) {
		max-width: calc(var(--so-container-reading) + 2 * var(--so-container-gutter));
	}
	.intro-person__foot:where(.intro-person--layout-names .intro-person__foot) {
		max-width: calc(var(--so-container-reading) + 2 * var(--so-container-gutter));
	}
	.intro-person__quote:where(.intro-person--layout-names .intro-person__quote) {
		color: var(--person-mark);
	}
	.intro-person__band:where(.intro-person__band--reach) {
		padding-block: var(--so-space-lg);
	}

	/* Number: the thing to keep. */
	.intro-person__reach:where(.intro-person--layout-number .intro-person__reach) {
		margin-block-start: var(--so-space-xl);
	}
	.intro-person__value:where(.intro-person--layout-number .intro-person__contact--number .intro-person__value) {
		font-family: var(--so-text-display-family);
		font-size: calc(var(--so-text-display-size) * 0.96);
		font-weight: var(--so-text-display-weight);
		line-height: 1.1;
		letter-spacing: var(--so-text-display-tracking);
	}
	:where(.intro-person--layout-number .intro-person__contact--number) :global(.intro-person__value-link) {
		text-decoration: none;
	}
	.intro-person__lead:where(.intro-person--layout-number .intro-person__lead, .intro-person--layout-story .intro-person__lead) {
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: calc(var(--so-text-h2-size) * 0.86);
		font-weight: var(--so-text-h2-weight);
		line-height: 1.14;
		letter-spacing: var(--so-text-h2-tracking);
	}
	.intro-person__name:where(.intro-person--layout-number .intro-person__name) {
		font-size: var(--so-text-h2-size);
	}

	/* Story: the biography opens the page, the portrait set into it. */
	.intro-person__columns {
		--person-story-share: 8;
		display: grid;
		gap: var(--so-space-xl);
		margin-block-start: var(--so-space-lg);
	}
	.intro-person__reach:where(.intro-person--layout-story .intro-person__reach) {
		align-self: start;
		padding: var(--so-space-lg);
	}
	.intro-person__beside {
		align-self: start;
		min-width: 0;
	}
	.intro-person__reading:where(.intro-person--layout-story .intro-person__reading) {
		display: flow-root;
	}
	:where(.intro-person--layout-story .intro-person__reading) :global(.intro-person__portrait) {
		float: inline-end;
		width: min(40%, 13rem);
		margin-block: 0.5rem var(--so-space-sm);
		margin-inline-start: var(--so-space-md);
	}
	:where(.intro-person--layout-story.intro-person--initial .intro-person__reading:dir(ltr)) :global(.intro-person__body > p:where(:first-child)::first-letter) {
		float: inline-start;
		padding-inline-end: 0.08em;
		color: var(--person-mark);
		/* design-lint-allow literal-font-size: the initial spans two lines of its own paragraph, including ascenders */
		font-size: calc(2lh / 0.87);
		line-height: 0.82;
	}
	.intro-person__quote:where(.intro-person--layout-story .intro-person__quote) {
		clear: both;
		padding-block-start: var(--so-space-xl);
		font-size: calc(var(--so-text-h2-size) * 0.8);
	}
	.intro-person__practice {
		display: grid;
		gap: var(--so-space-xs);
	}

	/* Office: the sheet, and everyone down a deep column beside it. */
	.intro-person__sheet {
		--person-mark: var(--so-color-inverse);
		--person-quiet: color-mix(in srgb, var(--so-color-inverse) 80%, var(--so-color-on-inverse));
		--person-ring: var(--so-color-inverse);
		--so-color-brand: var(--so-color-inverse);
		--so-color-on-brand: var(--so-color-on-inverse);
		--so-color-brand-strong: color-mix(in srgb, var(--so-color-inverse) 86%, var(--so-color-on-inverse));
		display: grid;
		align-content: start;
		gap: var(--so-space-lg);
		min-width: 0;
		padding: var(--so-space-lg) var(--so-container-gutter) var(--so-space-2xl);
		background-color: var(--so-color-on-inverse);
		color: var(--so-color-inverse);
	}
	.intro-person__breadcrumb:where(.intro-person__sheet .intro-person__breadcrumb) {
		margin-block-end: 0;
	}
	.intro-person__list {
		padding: var(--so-space-2xl) var(--so-container-gutter);
	}
	.intro-person__names:where(.intro-person__list .intro-person__names) {
		display: grid;
		gap: var(--so-space-md);
		margin-block-start: var(--so-space-sm);
	}
	.intro-person__colleague:where(.intro-person__list .intro-person__colleague) {
		display: grid;
		justify-items: start;
	}
	.intro-person__colleague:where(.intro-person__colleague--open) {
		color: var(--person-mark);
	}
	.intro-person__colleague-role {
		color: var(--person-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.intro-person__label:where(.intro-person__list .intro-person__label) {
		color: var(--person-quiet);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-small-size);
	}

	@media (hover: hover) {
		.intro-person__crumb-link:where(:hover) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
		:where(.intro-person__names) :global(.intro-person__colleague-link:where(:hover)) {
			color: var(--person-mark);
		}
		:where(.intro-person--layout-number .intro-person__contact--number) :global(.intro-person__value-link:where(:hover)) {
			text-decoration: underline;
			text-decoration-thickness: 2px;
		}
	}
	@media (max-width: 559.98px) {
		:where(.intro-person) :global(.intro-person__action) {
			width: 100%;
		}
	}
	@media (min-width: 768px) {
		.intro-person__band {
			padding-block: var(--so-space-3xl);
		}
		.intro-person__pair:where(.intro-person--divided .intro-person__pair) {
			grid-template-columns: minmax(0, 1fr) 13rem minmax(0, 1fr);
			align-items: center;
			justify-items: stretch;
		}
		:where(.intro-person--layout-names .intro-person__pair) :global(.intro-person__portrait) {
			width: 13rem;
		}
		:where(.intro-person--divided .intro-person__pair) :global(.intro-person__portrait) {
			grid-area: 1 / 2;
		}
		.intro-person__name:where(.intro-person--divided .intro-person__name) {
			display: grid;
			grid-area: 1 / 1 / 2 / -1;
			grid-template-columns: subgrid;
			font-size: calc(var(--so-text-display-size) * 1.15);
		}
		.intro-person__given {
			text-align: end;
		}
		.intro-person__family {
			grid-column: 3;
			text-align: start;
		}
		.intro-person__pair:where(.intro-person--divided .intro-person__pair) {
			column-gap: var(--so-space-lg);
		}
		.intro-person__under {
			margin-block-start: var(--so-space-md);
		}
		.intro-person__reach:where(.intro-person--layout-names .intro-person__reach) {
			display: flex;
			flex-wrap: wrap;
			justify-content: space-between;
			align-items: center;
			text-align: start;
		}
		.intro-person__value:where(.intro-person--layout-names .intro-person__contact--number .intro-person__value) {
			font-size: var(--so-text-h2-size);
		}
		.intro-person__contacts:where(.intro-person--layout-names .intro-person__contacts) {
			display: flex;
			flex-wrap: wrap;
			align-items: end;
			column-gap: var(--so-space-2xl);
		}
		.intro-person__contacts:where(.intro-person--layout-names .intro-person__contacts--many) {
			display: grid;
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 19rem), 1fr));
			gap: var(--so-space-lg) var(--so-grid-gutter);
			width: 100%;
			align-items: start;
		}
		.intro-person__foot:where(.intro-person--layout-number .intro-person__foot, .intro-person--layout-story .intro-person__foot) {
			grid-template-columns: minmax(0, 7fr) minmax(0, 4fr);
			column-gap: calc(var(--so-grid-gutter) * 2);
		}
		.intro-person__value:where(.intro-person--layout-number .intro-person__contact--number .intro-person__value) {
			font-size: calc(var(--so-text-display-size) * 1.6);
		}
		.intro-person__practice {
			grid-column: 1 / -1;
		}
		.intro-person__names:where(.intro-person--layout-number .intro-person__names, .intro-person--layout-story .intro-person__names) {
			display: grid;
		}
		:where(.intro-person__who) :global(.intro-person__portrait) {
			width: 7.5rem;
		}
	}
	@media (min-width: 1024px) {
		.intro-person__columns:where(:has(.intro-person__beside):has(.intro-person__reading)) {
			grid-template-columns: calc((100% - 2 * var(--so-grid-gutter)) * var(--person-story-share) / 12) minmax(0, 1fr);
			column-gap: calc(var(--so-grid-gutter) * 2);
			margin-block-start: var(--so-space-xl);
		}
		.intro-person__beside:where(:not(:only-child)) {
			grid-column: 2;
			grid-row: 1;
		}
		.intro-person__name:where(.intro-person--layout-story .intro-person__name) {
			font-size: calc(var(--so-text-display-size) * 1.3);
		}
		:where(.intro-person--layout-story .intro-person__reading) :global(.intro-person__body > p:where(:first-child)) {
			font-size: calc(var(--so-text-h3-size) * 1.12);
		}
		/* The column's ground runs to the page's edge; its words start where every page's do. */
		.intro-person__office:where(:has(.intro-person__list)) {
			--office-edge: max(var(--so-container-gutter), calc(50vw - var(--so-container-content) / 2));
			display: grid;
			grid-template-columns: calc(var(--office-edge) + 18rem) minmax(0, 1fr);
		}
		.intro-person__list {
			grid-column: 1;
			grid-row: 1;
			padding-inline: var(--office-edge) var(--so-space-lg);
			padding-block-start: var(--so-space-xl);
		}
		.intro-person__people:where(.intro-person__list .intro-person__people) {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 0px) + var(--so-space-xl));
		}
		.intro-person__sheet:where(:only-child) {
			padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-reading)) / 2));
		}
		.intro-person__sheet:where(:not(:only-child)) {
			grid-column: 2;
			grid-row: 1;
			padding-inline: var(--so-space-2xl) var(--office-edge);
			padding-block: var(--so-space-xl) var(--so-space-3xl);
		}
		.intro-person__who:where(.intro-person--layout-office .intro-person__who) {
			grid-template-columns: minmax(0, 1fr) auto;
		}
		:where(.intro-person--layout-office .intro-person__who) :global(.intro-person__portrait) {
			order: 1;
			width: 10rem;
		}
		.intro-person__lead:where(.intro-person--layout-office .intro-person__lead) {
			max-width: 20em;
			font-family: var(--so-text-h3-family);
			font-size: var(--so-text-h3-size);
			line-height: var(--so-text-h3-line-height);
		}
		.intro-person__value:where(.intro-person--layout-office .intro-person__contact--number .intro-person__value) {
			font-size: calc(var(--so-text-h2-size) * 0.8);
		}
	}
</style>
