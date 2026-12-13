<script>
	/**
	 * Standard plans share a panel of columns. With a starting member count, the team takes
	 * the stage and the plans become rows of one chart. Both layouts keep single rates visible
	 * and show both periods without scripts. The control changes the totals only on this page.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Pricing',
		heading = 'Pay monthly, or once a year for less',
		headingLevel = 'h2',
		lead = 'Every plan includes projects, tasks and a shared timeline. Compare the monthly rate for each billing period.',
		monthlyLabel = 'Monthly',
		annualLabel = 'Annual',
		switchLabel = 'Billing period',
		switchNote = '',
		initialPeriod = 'monthly',
		initialMembers = 0,
		annualUnit = 'month',
		memberLabels = undefined,
		plans,
		variant_tone = 'default',
		so_text,
		so_oi,
		so_editing = undefined,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const linked = (plan) => has(plan.actionLabel) && (so_editing || has(plan.actionLink));
	const shown = (plan) => so_editing || has(plan.name) || has(plan.description) || has(plan.monthlyPrice)
		|| has(plan.annualPrice) || has(plan.features) || linked(plan);
	const visible = $derived((plans ?? []).filter(shown));
	/** Keep the starting period editable until the visitor chooses another one. */
	let selected = $state();
	const billing = $derived(differs ? selected ?? initialPeriod : 'monthly');
	/** What the status line says after the switch is used: empty until then, so nothing is announced on load. */
	let announced = $state('');

	// Member pricing is opt-in. Existing calculators use two monthly rates.
	const byMember = $derived(initialMembers > 0 && visible.length > 0);
	const annualInvoice = $derived(byMember && annualUnit === 'year');
	const uid = $props.id();
	const maxMembers = 9999;
	let entered = $state();
	const clampCount = (n) => Math.max(1, Math.min(maxMembers, Math.round(n)));
	const members = $derived(entered ?? clampCount(initialMembers));
	// The slider covers small teams in single steps. Typing a larger count extends its range.
	let rangeEnd = $state(30);
	const upper = $derived(Math.max(rangeEnd, initialMembers, members));
	const words = (key, fallback) => has(memberLabels?.[key]) ? memberLabels[key] : fallback;
	const people = (n) => n === 1 ? words('member', 'member') : words('members', 'members');
	const over = (plan) => byMember && plan.memberLimit > 0 && members > plan.memberLimit;
	const limit = (plan) => `${words('over', 'Limit exceeded')} · ${plan.memberLimit} ${people(plan.memberLimit)}`;

	// Parse only unambiguous prices. Copy such as “Custom” stays intact. Carry a full year's amount in
	// cents. A rounded monthly equivalent must never be multiplied back to work out the invoice.
	function rate(amount, yearly = false) {
		if (typeof amount !== 'string') return null;
		const match = /^(\p{Sc}?)(\d+|\d{1,3}(?:,\d{3})+)(?:\.(\d{1,2}))?$/u.exec(amount.trim());
		if (!match) return null;
		const cents = Number(match[2].replaceAll(',', '')) * 100 + Number((match[3] ?? '').padEnd(2, '0'));
		const yearCents = yearly ? cents : cents * 12;
		if (!Number.isSafeInteger(yearCents * maxMembers)) return null;
		return { yearCents, currency: match[1] };
	}
	function total(unit, n, yearly = false) {
		const invoice = unit.yearCents * n;
		const cents = yearly ? invoice : Math.round(invoice / 12);
		const estimate = !yearly && invoice % 12 ? '≈' : '';
		return estimate + unit.currency + (cents / 100).toLocaleString('en-US', { minimumFractionDigits: cents % 100 ? 2 : 0 });
	}
	const prices = $derived(byMember ? plans.map((plan) => {
		const monthly = rate(plan.monthlyPrice);
		const annual = rate(plan.annualPrice, annualInvoice);
		return {
			monthly: has(plan.monthlyPrice) ? monthly : annual,
			annual: has(plan.annualPrice) ? annual : monthly
		};
	}) : []);
	const peak = (period) => Math.max(0, ...prices.map((pair) => pair[period]?.yearCents ?? 0));
	const peaks = $derived({ monthly: peak('monthly'), annual: peak('annual') });
	function announce() {
		const period = billing === 'annual' ? annual : monthly;
		announced = byMember ? [period, `${members} ${people(members)}`, ...plans.map((plan, i) => {
			if (!shown(plan)) return '';
			if (over(plan)) return `${plan.name} · ${limit(plan)}`;
			const unit = prices[i][billing];
			if (!unit) return plan.name;
			const yearly = has(plan.annualPrice) && (billing === 'annual' || !has(plan.monthlyPrice));
			return `${plan.name} ${total(unit, members, yearly)} ${yearly ? words('yearly', 'billed yearly') : words('monthly', '/ mo')}`;
		})].filter(Boolean).join('. ') : period;
	}
	function changeMembers(value) {
		entered = clampCount(value);
		announce();
	}
	function typeCount(event) {
		const input = event.currentTarget;
		if (!Number.isFinite(input.valueAsNumber)) return;
		changeMembers(input.valueAsNumber);
		input.value = String(members);
	}
	function finishCount(event) {
		event.currentTarget.value = String(members);
		rangeEnd = Math.max(30, members);
	}

	/** A plan has two rates when it has an amount for each period; only then does the switch swap its price. */
	const twoRates = (plan) => has(plan.monthlyPrice) && has(plan.annualPrice);
	/** A switch is only offered when choosing a period changes an amount a visitor pays. */
	const changes = (plan) => twoRates(plan) && (plan.annualPrice !== plan.monthlyPrice || (annualInvoice && rate(plan.annualPrice)?.yearCents > 0));
	const differs = $derived(visible.some(changes));
	const monthly = $derived(has(monthlyLabel) ? monthlyLabel : 'Monthly');
	const annual = $derived(has(annualLabel) ? annualLabel : 'Annual');
	function choose(period) {
		selected = period;
		announce();
	}

	/** Each plan's name sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** The first plan with a label is the one recommendation: lifted, with the filled action. Any other label stays a label. */
	const featuredId = $derived(visible.find((plan) => has(plan.badge))?.id);
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#snippet portrait(i)}
	<svg class="billing__face" viewBox="0 0 120 120" aria-hidden="true">
		<g stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
			{#if i === 0}
				<path fill="currentColor" d="M28 84Q6 49 34 31C18 6 63 2 59 24Q99 15 92 65L85 89Z"/>
				<path fill="none" d="M31 31Q11 18 37 19M44 26Q57 4 76 19"/>
			{:else if i === 1}
				<path fill="currentColor" d="M29 67Q11 61 20 47Q8 33 27 28Q27 12 44 17Q53 2 67 15Q81 4 89 22Q108 22 101 40Q114 53 92 66Z"/>
			{:else if i === 2}
				<path fill="currentColor" d="M15 94C28 79 13 14 61 14C109 14 92 75 106 94Z"/>
			{:else if i === 3}
				<path fill="currentColor" d="M29 65Q16 17 62 17T91 65Z"/>
			{:else}
				<path fill="currentColor" d="M26 61Q13 27 54 19Q87 11 94 46L93 69L79 87H37Z"/>
				<circle cx="83" cy="27" r="17" fill="currentColor"/>
				<path fill="none" d="M84 25Q108 21 99 45M76 21Q92 -1 91 26"/>
			{/if}
			<path fill="var(--shirt)" d="M12 126Q14 94 48 91H72Q106 94 108 126Z"/>
			<path fill="var(--skin)" d="M49 75V93Q59 111 72 93V75"/>
			<path fill="currentColor" d="M49 75H72V85L49 94Z"/>
			<g transform={['rotate(-8 60 60)', 'rotate(6 60 60)', '', 'rotate(-5 60 60)', 'rotate(9 60 60)'][i]}>
				<path fill="var(--skin)" d="M34 53C19 43 18 70 35 67C44 95 78 95 85 67C102 70 101 43 86 53C88 12 32 11 34 53Z"/>
				{#if i === 0}
					<path fill="currentColor" d="M30 51Q29 17 62 22Q91 22 90 50Q80 51 71 31Q59 49 30 51Z"/>
					<circle cx="29" cy="69" r="5" fill="var(--paper)"/>
					<circle cx="91" cy="69" r="5" fill="var(--paper)"/>
				{:else if i === 1}
					<path fill="currentColor" d="M29 48V29Q55 8 91 29V49Q78 48 79 37Q69 44 63 35Q55 47 46 37Q41 50 29 48Z"/>
				{:else if i === 2}
					<path fill="currentColor" d="M30 51Q30 17 61 17Q92 18 90 51L83 42H63L60 30L57 42H36Z"/>
				{:else if i === 3}
					<path fill="var(--shirt)" d="M27 40Q28 11 58 11Q91 11 93 40Z"/>
					<rect x="24" y="32" width="72" height="12" rx="5" fill="var(--shirt)"/>
					<path fill="currentColor" d="M34 55Q43 79 60 67Q77 79 86 55C86 100 34 100 34 55Z"/>
				{:else}
					<path fill="currentColor" d="M31 51Q25 19 63 19Q93 20 90 51Q67 42 59 28Q50 44 31 51Z"/>
					<path fill="none" d="M45 34Q23 51 37 72"/>
				{/if}
				<path fill="none" d="M41 49Q45 46 50 48M70 48Q75 46 79 49M60 56L57 64H61"/>
				{#if i === 2}
					<path fill="none" d="M42 57Q46 52 50 57M70 57Q74 52 78 57"/>
				{:else}
					<g fill="currentColor" stroke="none">
						<ellipse cx={i < 2 ? 48 : 44} cy="56" rx="2.5" ry="4"/>
						<ellipse cx={i < 2 ? 76 : 72} cy="56" rx="2.5" ry="4"/>
					</g>
				{/if}
				{#if i === 1 || i === 4}
					<g fill="none" stroke={i === 4 ? 'var(--paper)' : 'currentColor'}>
						<circle cx="46" cy="56" r="12"/><circle cx="74" cy="56" r="12"/><path d="M58 55H62"/>
					</g>
				{/if}
				{#if i === 0 || i === 2}
					<path fill="var(--paper)" d="M50 69Q60 72 70 68Q62 85 50 69Z"/>
				{:else}
					<path fill="none" stroke={i === 3 ? 'var(--paper)' : 'currentColor'} d="M54 72Q61 77 67 71"/>
				{/if}
			</g>
		</g>
	</svg>
{/snippet}

{#snippet price(plan, i, period, amount, note, alone = false)}
	{#if has(amount) || has(note) || over(plan)}
		{@const unit = prices[i]?.[period]}
		<p class={['billing__price-row', `billing__price-row--${period}`, alone && 'billing__price-row--alone', !alone && billing !== period && 'so-choice-off']}>
			{#if byMember}
				<span class="billing__unit">
					{#if !alone}<span class="billing__interval">{period === 'annual' ? annual : monthly} </span>{/if}
					{#if unit?.yearCents !== 0 || !plan.memberLimit || over(plan)}
						<span data-so-text={so_text?.(`plans.${period}Price`, plan.id)} dir="auto">{amount}</span>
						{#if has(note)}<span data-so-text={so_text?.(`plans.${period}Note`, plan.id)}>{note}</span>{/if}
						{#if period === 'annual' && unit?.yearCents > 0 && !annualInvoice}
							<span class="billing__invoice"><bdi>{total(unit, 1, true)}</bdi> {words('eachYear', 'each per year')}</span>
						{/if}
					{/if}
					{#if plan.memberLimit > 0 && !over(plan)}
						{unit?.yearCents ? ' · ' : ''}{words('upTo', 'Up to')} {plan.memberLimit} {people(plan.memberLimit)}
					{/if}
				</span>
				{#if over(plan)}
					<span class="billing__limit">{limit(plan)}</span>
				{:else if unit}
					<span class="billing__track" aria-hidden="true">
						<span class={['billing__bar', unit.yearCents === peaks[period] && 'billing__bar--full']}
							style:inline-size={`${100 * unit.yearCents / (peaks[period] || 1)}%`}
							style:--divisions={members <= 30 ? members : 1}></span>
					</span>
					{@const cost = total(unit, members)}
					<span class={['billing__total', cost.length > 4 && 'billing__total--long']} style:--billing-digits={cost.length}>
						<bdi class={['billing__figure', so_o?.total]}>{cost}</bdi> <span class="billing__suffix">{words('monthly', '/ mo')}</span>
						{#if period === 'annual' && unit.yearCents > 0}
							<span class="billing__invoice"><bdi>{total(unit, members, true)}</bdi> {words('yearly', 'billed yearly')}</span>
						{/if}
					</span>
				{/if}
			{:else}
				{#if !alone}<span class="billing__interval">{period === 'annual' ? annual : monthly}</span>{/if}
				{#if has(amount)}<span data-so-text={so_text?.(`plans.${period}Price`, plan.id)} dir="auto" class={['billing__price', so_o?.price, !/\p{N}/u.test(amount) && 'billing__price--word']}>{amount}</span>{/if}
				{#if has(note)}<span data-so-text={so_text?.(`plans.${period}Note`, plan.id)} class={['billing__price-note', so_o?.priceNote]}>{note}</span>{/if}
			{/if}
		</p>
	{/if}
{/snippet}

<section
	class={['billing', 'so-section', `billing--tone-${variant_tone}`, byMember && 'billing--members', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['billing__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['billing__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['billing__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['billing__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['billing__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if byMember}
			<div class={['billing__team', so_o?.team]}>
				<div class="billing__count" style:--digits={String(members).length}>
					<input id={uid} class="billing__number" type="number" min="1" max={maxMembers} step="1" inputmode="numeric"
						value={members}
						onfocus={(event) => event.currentTarget.select()}
						oninput={typeCount} onblur={finishCount} />
					<span class="billing__static">{members}</span>
					<label class="billing__label" for={uid}>{people(members)}</label>
				</div>
				<div class="billing__people" aria-hidden="true">
					{#each Array(5) as _, i (i)}
						{#if i >= members}
							<span class="billing__face billing__face--empty"></span>
						{:else if i === 4 && members > 5}
							<span class="billing__extra">+{members - i}</span>
						{:else}
							{@render portrait(i)}
						{/if}
					{/each}
				</div>
				<input type="range" class="billing__slider" min="1" max={upper} step="1" value={members}
					aria-label={words('size', 'Team size')} aria-valuetext={`${members} ${people(members)}`}
					style:--progress={`${100 * (members - 1) / (upper - 1)}%`}
					oninput={(event) => changeMembers(event.currentTarget.valueAsNumber)} />
			</div>
		{/if}
		<div class={['billing__period', so_o?.period]} hidden={!differs}>
			<div class={['billing__switch', 'so-choice-group', so_o?.switch]} role="group" aria-label={has(switchLabel) ? switchLabel : 'Billing period'}>
				<SoLink
					data-so-text={so_text?.('monthlyLabel')}
					link={null}
					appearance="secondary"
					so_control
					aria-pressed={billing === 'monthly'}
					onclick={() => choose('monthly')}
					class={['billing__option', so_o?.option]}>{monthly}</SoLink
				>
				<SoLink
					data-so-text={so_text?.('annualLabel')}
					link={null}
					appearance="secondary"
					so_control
					aria-pressed={billing === 'annual'}
					onclick={() => choose('annual')}
					class={['billing__option', so_o?.option]}>{annual}</SoLink
				>
			</div>
			{#if has(switchNote)}<p data-so-text={so_text?.('switchNote')} class={['billing__switch-note', so_o?.switchNote]}>{switchNote}</p>{/if}
		</div>
		<p class="so-visually-hidden" role="status">{announced}</p>
		{#if visible.length}
			<ul class={['billing__list', byMember && 'billing__board', byMember && 'so-surface', !byMember && 'billing__plans', !byMember && `billing__plans--count-${Math.min(visible.length, 6)}`, so_o?.grid, byMember && so_o?.boardRows]}>
				{#each plans as plan, i (plan.id)}
					{#if shown(plan)}
						{@const featured = plan.id === featuredId}
						<li class={['billing__offer', byMember && 'billing__row', !byMember && 'billing__plan', !byMember && featured && 'billing__plan--featured', !byMember && !has(plan.features) && 'billing__plan--lean', so_o?.plan, so_oi?.[plan.id]?.plan]}>
							{#if has(plan.name)}<svelte:element this={itemHeading} data-so-text={so_text?.('plans.name', plan.id)} class={['billing__name', so_o?.name, so_oi?.[plan.id]?.name]}>{plan.name}</svelte:element>{/if}
							{#if has(plan.badge)}<p data-so-text={so_text?.('plans.badge', plan.id)} class={['billing__badge', so_o?.badge, so_oi?.[plan.id]?.badge]}>{plan.badge}</p>{/if}
							{#if has(plan.description)}<div class="billing__description-cell"><p data-so-text={so_text?.('plans.description', plan.id)} class={['billing__description', so_o?.description, so_oi?.[plan.id]?.description]}>{@render prose(plan.description)}</p></div>{/if}
							{#if differs && twoRates(plan) && (!byMember || changes(plan) || plan.monthlyNote !== plan.annualNote)}
								{@render price(plan, i, 'monthly', plan.monthlyPrice, plan.monthlyNote)}
								{@render price(plan, i, 'annual', plan.annualPrice, plan.annualNote)}
							{:else if has(plan.annualPrice) && !has(plan.monthlyPrice)}
								{@render price(plan, i, 'annual', plan.annualPrice, plan.annualNote, true)}
							{:else}
								{@render price(plan, i, 'monthly', plan.monthlyPrice, plan.monthlyNote, true)}
							{/if}
							{#if has(plan.features)}
								<div class={['billing__features', so_o?.features, so_oi?.[plan.id]?.features]}>
									<SoRichText data-so-text={so_text?.('plans.features', plan.id)} value={plan.features} />
								</div>
							{/if}
							{#if linked(plan) && !over(plan)}
								<SoLink data-so-text={so_text?.('plans.actionLabel', plan.id)} link={plan.actionLink} appearance={featured ? 'primary' : byMember ? 'text' : 'secondary'} class={['billing__action', so_o?.action, so_oi?.[plan.id]?.action]}>{plan.actionLabel}</SoLink>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	/* The tone sets the ground and the colours the rest reads: muted text, the panel's ground, its hairlines. */
	:where(.billing--tone-default) {
		--billing-muted: var(--so-color-muted);
		--billing-panel: var(--so-color-surface);
		--billing-line: var(--so-color-border);
		--billing-track: var(--so-color-surface);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.billing--tone-muted) {
		--billing-muted: var(--so-color-muted);
		--billing-panel: var(--so-color-surface);
		--billing-line: color-mix(in srgb, var(--so-color-border) 100%, var(--so-color-text) 8%);
		--billing-track: var(--so-color-surface);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.billing--tone-inverse) {
		--billing-muted: color-mix(in srgb, var(--so-color-on-inverse) 70%, var(--so-color-inverse));
		--billing-panel: color-mix(in srgb, var(--so-color-on-inverse) 4%, var(--so-color-inverse));
		--billing-line: color-mix(in srgb, var(--so-color-on-inverse) 16%, var(--so-color-inverse));
		--billing-track: color-mix(in srgb, var(--so-color-on-inverse) 6%, var(--so-color-inverse));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The plans and each plan, whichever way they are laid out. */
	.billing__list,
	.billing__offer {
		display: grid;
	}
	.billing {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	.billing__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The intro: one start edge, tight groups, a measured lead. */
	.billing__intro {
		display: grid;
		gap: var(--so-space-xs);
		margin-block-end: var(--so-space-lg);
	}
	.billing__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--billing-muted);
	}
	.billing__heading {
		max-width: 20em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	/* Opening a page, the heading is the page's title, at the size every other page's title takes. */
	.billing__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	.billing__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--billing-muted);
	}

	/* The billing period: the switch on the panel's start edge, with what the other period saves beside it. */
	.billing__period {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-xs) var(--so-space-lg);
		margin-block-end: var(--so-space-lg);
	}
	.billing__period:where([hidden]) { display: none; }
	.billing__switch-note {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--billing-muted);
	}

	/*
	 * The billing switch: one segmented control. The theme fills the option that is on; here the track is drawn, and
	 * the options are smaller and squarer than a page button, nested inside it.
	 */
	.billing__switch {
		--so-radius-button: var(--so-radius-sm);
		--so-text-button-size: var(--so-text-small-size);
		display: flex;
		width: fit-content;
		max-inline-size: 100%;
		gap: var(--so-space-2xs);
		padding: var(--so-space-2xs);
		/* The track is the control's one outline, so it takes a control's edge (3:1 on every ground), not a hairline. */
		border: 1px solid var(--so-color-button-secondary-edge, color-mix(in srgb, currentColor 52%, transparent));
		border-radius: var(--so-radius-md);
		background: var(--billing-track);
	}
	:where(.billing__switch) :global(.billing__option) {
		min-width: 0;
		min-height: 2.75rem;
		padding-inline: clamp(var(--so-space-xs), 4vw, var(--so-space-lg));
	}
	/* Without scripts the buttons do nothing and every price shows; nor does a printed page need the switch. */
	:where(:root:not(.so-js)) .billing__switch { display: none; }
	@media print { .billing__switch { display: none; } }

	/* The panel: the same joined columns on shared rows as Pricing, with a row for each billing period's price. */
	.billing__plans {
		--billing-cols: 1;
		display: grid;
		grid-template-columns: repeat(var(--billing-cols), minmax(0, 1fr));
		border: 1px solid var(--billing-line);
		border-radius: var(--so-radius-lg);
		background: var(--billing-panel);
	}
	.billing__plan {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		min-width: 0;
		/* Phones: snug, so the whole offer is a short scroll; wider screens give each plan more air. */
		padding: var(--so-space-lg);
		border-block-start: 1px solid var(--billing-line);
	}
	.billing__plan:where(:first-child) { border-block-start: 0; }

	.billing__badge {
		grid-row: 1;
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.billing__name {
		grid-row: 2;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.billing__description-cell { display: flow-root; grid-row: 3; }
	.billing__description {
		max-width: 28em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--billing-muted);
	}

	/* The price: large and tabular, its interval and billing note beside it, never apart. */
	.billing__price-row {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-xs);
		margin-block-start: var(--so-space-lg);
		font-variant-numeric: tabular-nums;
	}
	/* Whichever amount shows, switched or a plan's one rate, sits on the same row across the panel; without scripts
	   both show, the yearly one on the row below. */
	.billing__price-row { grid-row: 4; }
	:where(:root:not(.so-js)) .billing__price-row--annual:where(:not(.billing__price-row--alone)) { grid-row: 5; }
	/* Both prices showing (no scripts): the second sits close under the first, not a section away. */
	:where(:root:not(.so-js)) .billing__price-row--annual:where(:not(.billing__price-row--alone)) { margin-block-start: var(--so-space-xs); }
	.billing__price {
		max-width: 100%;
		overflow-wrap: anywhere;
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
	}
	.billing__price--word {
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	/* In a narrow card, leave enough room for a rate with cents. On tablets the price itself sizes the column. */
	@media (max-width: 479.98px) {
		.billing__plan { container-type: inline-size; }
		.billing__price:where(:not(.billing__price--word)) {
			font-size: clamp(var(--so-text-lead-size), 11.5cqi, var(--so-text-stat-size));
		}
	}
	@media (min-width: 1024px) {
		:where(.billing__plan) .billing__price-row { container-type: inline-size; }
		.billing__price:where(:not(.billing__price--word)) {
			font-size: clamp(var(--so-text-lead-size), 21cqi, var(--so-text-stat-size));
		}
	}
	/* Beside the amount where it fits (a phone's narrow plan), under it where the plan is a column of its own. */
	.billing__price-note {
		flex: 1 1 9em;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--billing-muted);
	}

	:where(.billing__plan) .billing__features {
		/* The checks are marks, not actions: the plan's ink, not the brand colour (with the secondary button's pair, as
		   every ground that sets its own ink does). */
		--so-surface-ink: currentColor;
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		grid-row: 6;
		margin-block-start: var(--so-space-lg);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	:where(.billing__plan) :global(.billing__action) {
		grid-row: 7;
		align-self: end;
		justify-self: stretch;
		width: auto;
		margin-block-start: var(--so-space-lg);
	}

	/* The recommended plan: the surface colour and the one elevation. */
	.billing__plan--featured {
		position: relative;
		z-index: 1;
		/* Out over the panel's frame and its neighbours' hairlines by their width, so its own edge is the only one. */
		margin: -1px;
		border-block-start-color: transparent;
		border-radius: var(--so-radius-lg);
		/* The product stage in small, as the plan cards have it. */
		--billing-muted: color-mix(in srgb, var(--so-color-on-stage, var(--so-color-on-brand)) 84%, var(--so-color-stage, var(--so-color-brand)));
		--so-surface-ink: var(--so-color-stage-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-stage-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-stage-action, var(--so-color-on-brand)) 88%, var(--so-color-stage, var(--so-color-brand)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
		background: var(--so-color-stage, var(--so-color-brand));
		color: var(--so-color-on-stage, var(--so-color-on-brand));
		box-shadow: var(--so-shadow-sm);
	}
	/* The hairline after it would show at its rounded corners: the card's own edge stands in for it. */
	.billing__plan:where(.billing__plan--featured + *) { border-block-start-color: transparent; }

	/* Phones: each plan opens with its name and what it costs on one row, the billing terms under the amount, then
	   who it is for and the action; the panel reads as a short list of prices. */
	@media (max-width: 767.98px) {
		/* A long plan name wraps in its own column; the amount keeps up to just over half the row. */
		.billing__plan { grid-template-columns: minmax(0, 1fr) fit-content(55%); column-gap: var(--so-space-lg); }
		.billing__badge, .billing__description-cell { grid-column: 1 / -1; }
		.billing__name { grid-column: 1; grid-row: 2; align-self: baseline; }
		.billing__price-row { grid-column: 2; grid-row: 2; align-self: baseline; justify-content: end; margin-block-start: 0; text-align: end; }
		:where(:root:not(.so-js)) .billing__price-row--annual:where(:not(.billing__price-row--alone)) { grid-row: 3; margin-block-start: var(--so-space-xs); }
		.billing__price-note { flex-basis: 100%; }
		.billing__description-cell { grid-row: 4; }
		:where(.billing__plan) .billing__features, :where(.billing__plan) :global(.billing__action) { grid-column: 1 / -1; }
	}

	/*
	 * Tablet: a plan is a row of the panel, its copy at the start and what it includes at the end. A plan with no list
	 * (its detail is in a comparison) puts its price and action at the end instead.
	 */
	@media (min-width: 768px) {
		.billing__plan {
			grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
			column-gap: var(--so-space-2xl);
			padding: var(--so-space-xl);
			align-items: start;
		}
		.billing__price-note { flex-basis: 100%; }
		.billing__badge, .billing__name, .billing__description-cell, .billing__price-row { grid-column: 1; }
		:where(.billing__plan) .billing__features { grid-column: 2; grid-row: 1 / span 6; margin-block-start: 0; align-self: start; }
		:where(.billing__plan) :global(.billing__action) { grid-column: 1; grid-row: 6; align-self: start; justify-self: start; margin-block-start: var(--so-space-lg); }
		.billing__plan:where(.billing__plan--lean) { grid-template-columns: minmax(0, 1fr) fit-content(55%); }
		.billing__price-row:where(.billing__plan--lean *) { grid-column: 2; grid-row: 1 / span 3; margin-block-start: 0; justify-content: end; text-align: end; }
		:where(:root:not(.so-js)) .billing__price-row--annual:where(.billing__plan--lean :not(.billing__price-row--alone)) { grid-row: 4; }
		:where(.billing__plan--lean) :global(.billing__action) { grid-column: 2; grid-row: 5; justify-self: end; }
	}

	/* Desktop: columns on shared rows. */
	@media (min-width: 1024px) {
		.billing__intro { margin-block-end: var(--so-space-xl); }
		.billing__plans { --billing-cols: 3; }
		.billing__plans:where(.billing__plans--count-1) { --billing-cols: 1; }
		.billing__plans:where(.billing__plans--count-2) { --billing-cols: 2; }
		.billing__plans:where(.billing__plans--count-4) { --billing-cols: 4; }
		.billing__plans:where(.billing__plans--count-5) { --billing-cols: 5; }
		.billing__plan {
			grid-row: span 7;
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: subgrid;
			column-gap: 0;
			padding: var(--so-space-xl) var(--so-space-lg);
			border-block-start: 0;
			border-inline-start: 1px solid var(--billing-line);
		}
		.billing__plan:where(:not(.billing__plans--count-6) > :first-child, .billing__plans--count-6 > :nth-child(3n + 1)) { border-inline-start: 0; }
		.billing__plan:where(.billing__plans--count-6 > :nth-child(n + 4)) { border-block-start: 1px solid var(--billing-line); }
		:where(.billing__plan) .billing__features { grid-column: 1; grid-row: 6; margin-block-start: var(--so-space-lg); }
		:where(.billing__plan) :global(.billing__action) { grid-column: 1; grid-row: 7; align-self: end; justify-self: stretch; margin-block-start: var(--so-space-xl); }
		.billing__price-row:where(.billing__plan--lean *) { grid-column: 1; grid-row: 4; justify-content: start; text-align: start; margin-block-start: var(--so-space-lg); }
		:where(:root:not(.so-js)) .billing__price-row--annual:where(.billing__plan--lean :not(.billing__price-row--alone)) { grid-row: 5; }
		/* One or two plans: two thirds of the width on the start edge, the buttons as wide as their words (as pricing.plans). */
		.billing__plans:where(.billing__plans--count-1, .billing__plans--count-2) { max-width: calc(var(--so-container-content) * 2 / 3); }
		.billing__plans:where(.billing__plans--count-1) { max-width: var(--so-container-reading); }
		:where(.billing__plans--count-1, .billing__plans--count-2) :global(.billing__action) { justify-self: start; }
		.billing__plan:where(.billing__plan--featured, .billing__plan--featured + *) { border-inline-start-color: transparent; }
	}

	/* Product stage: the heading and the switch on the stage colour, the plans' panel coming down off its foot onto the
	   page. */
	:where(.billing--tone-stage) {
		--billing-muted: color-mix(in srgb, var(--so-color-on-stage, var(--so-color-on-brand)) 84%, var(--so-color-stage, var(--so-color-brand)));
		--billing-panel: var(--so-color-surface);
		--billing-line: var(--so-color-border);
		--billing-track: transparent;
		position: relative;
		isolation: isolate;
		background-color: var(--so-color-background);
		color: var(--so-color-on-stage, var(--so-color-on-brand));
	}
	.billing:where(.billing--tone-stage)::before {
		content: '';
		position: absolute;
		z-index: -1;
		inset: 0 0 calc(var(--so-space-section) + 9rem);
		background-color: var(--so-color-stage, var(--so-color-brand));
		background-image: repeating-radial-gradient(
			circle at 88% 110%,
			transparent 0 calc(var(--so-space-stage-ring, 72px) - 1.5px),
			var(--so-color-stage-line, transparent) calc(var(--so-space-stage-ring, 72px) - 1px) var(--so-space-stage-ring, 72px)
		);
	}
	.billing__intro:where(.billing--tone-stage *),
	.billing__period:where(.billing--tone-stage *) {
		--so-surface-ink: var(--so-color-stage-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-stage-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-stage-action, var(--so-color-on-brand)) 88%, var(--so-color-stage, var(--so-color-brand)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
	}
	.billing__switch:where(.billing--tone-stage *) {
		border-color: color-mix(in srgb, currentColor 60%, transparent);
	}
	.billing__heading:where(h1):where(.billing--tone-stage *) {
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		letter-spacing: var(--so-text-display-tracking);
	}
	.billing__plans:where(.billing--tone-stage *) {
		--billing-muted: var(--so-color-muted);
		color: var(--so-color-text);
		box-shadow: var(--so-shadow-lg);
	}
	/* Over the stage the recommended plan takes its soft shade: the full colour would run into the ground behind. */
	.billing__plan--featured:where(.billing--tone-stage *) {
		--billing-muted: color-mix(in srgb, var(--so-color-text) 80%, var(--so-color-stage-soft, var(--so-color-surface-alt)));
		--so-surface-link: initial;
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
		background: var(--so-color-stage-soft, var(--so-color-surface-alt));
		color: var(--so-color-text);
		box-shadow: none;
	}

	/* The team fills the stage. The number is editable independently of the slider. */
	.billing--members {
		padding-block-start: var(--so-space-xl);
		--team-ground: var(--so-color-background);
	}
	.billing--members:where(.billing--tone-muted) { --team-ground: var(--so-color-surface-alt); }
	.billing--members:where(.billing--tone-inverse) { --team-ground: var(--so-color-inverse); }
	.billing--members:where(.billing--tone-stage) {
		--team-ground: var(--so-color-stage, var(--so-color-brand));
		padding-block-end: 0;
	}
	.billing--members:where(.billing--tone-stage)::before { inset-block-end: var(--so-space-3xl); }
	:where(.billing--members) .billing__lead { margin-block-start: 0; }
	.billing__team {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 2.2fr);
		align-items: center;
		gap: var(--so-space-xs);
		margin-block-end: var(--so-space-lg);
	}
	.billing__count {
		display: flex;
		flex-direction: column;
		align-items: start;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.billing__label { cursor: text; }
	.billing__number, .billing__static {
		display: block;
		align-content: center;
		block-size: calc(var(--so-text-display-size) * 2.2);
		font-family: var(--so-text-display-family);
		font-size: calc(var(--so-text-display-size) * 2 / max(1, var(--digits) * 0.72));
		font-weight: var(--so-text-display-weight);
		line-height: var(--so-text-stat-line-height);
		letter-spacing: var(--so-text-display-tracking);
		font-variant-numeric: tabular-nums;
	}
	.billing__number {
		appearance: textfield;
		flex: none;
		background: transparent;
		border: 0;
		padding: 0;
		color: inherit;
		min-block-size: 44px;
		min-inline-size: 44px;
		inline-size: calc(var(--digits) * 1ch + var(--so-space-xs));
		max-inline-size: 100%;
	}
	.billing__number::-webkit-inner-spin-button, .billing__number::-webkit-outer-spin-button { appearance: none; margin: 0; }
	.billing__static { display: none; }
	.billing__slider {
		--team-direction: to right;
		--grip: linear-gradient(var(--team-ground), var(--team-ground));
		--thumb: var(--grip) 42% 50% / 2px var(--so-space-md) no-repeat,
			var(--grip) 58% 50% / 2px var(--so-space-md) no-repeat currentColor;
		appearance: none;
		width: 100%;
		min-inline-size: 0;
		block-size: 44px;
		grid-column: 1 / -1;
		color: inherit;
		margin: 0;
		padding: 0;
		cursor: pointer;
		background: linear-gradient(var(--team-direction), currentColor var(--progress), color-mix(in srgb, currentColor 55%, transparent) var(--progress)) center / 100% var(--so-space-2xs) no-repeat;
	}
	.billing__slider:where(:dir(rtl)) { --team-direction: to left; }
	.billing__slider::-webkit-slider-thumb {
		appearance: none;
		border: 0;
		background: var(--thumb);
		border-radius: var(--so-radius-pill);
		inline-size: 44px;
		block-size: 44px;
	}
	.billing__slider::-moz-range-thumb {
		border: 0;
		background: var(--thumb);
		border-radius: var(--so-radius-pill);
		inline-size: 44px;
		block-size: 44px;
	}
	.billing__number:where(:focus-visible), .billing__slider:where(:focus-visible) { outline: 2px solid currentColor; outline-offset: 3px; }
	@media (hover: hover) {
		.billing__number:where(:hover) { background-color: color-mix(in srgb, currentColor 10%, transparent); }
		.billing__slider:where(:hover) { cursor: grab; }
	}
	.billing__slider:where(:active) { cursor: grabbing; }
	:where(:root:not(.so-js)) .billing__slider, :where(:root:not(.so-js)) .billing__number { display: none; }
	:where(:root:not(.so-js)) .billing__static { display: block; }
	@media print {
		.billing__slider, .billing__number { display: none; }
		.billing__static { display: block; }
	}

	/* Five overlapping portraits, as on an assignment. Larger teams keep the fifth place for the rest. */
	.billing__people {
		--paper: var(--so-color-surface);
		--soft: var(--so-color-stage-soft, var(--so-color-surface-alt));
		--mint: var(--so-color-accent);
		--sand: var(--so-color-wait-on-inverse, var(--so-color-surface-alt));
		--blush: color-mix(in srgb, var(--so-color-error-on-inverse, var(--soft)) 60%, var(--paper));
		--skin: color-mix(in srgb, var(--sand) 35%, var(--paper));
		--shirt: var(--so-color-brand);
		display: flex;
		color: var(--so-color-text);
		align-items: center;
		justify-content: end;
		container-type: inline-size;
	}
	.billing__face, .billing__extra {
		flex: none;
		inline-size: 24%;
		aspect-ratio: 1;
		background: var(--blush);
		border-radius: var(--so-radius-pill);
		border: var(--so-space-2xs) solid var(--team-ground);
		overflow: hidden;
	}
	.billing__face:where(:not(:first-child)), .billing__extra { margin-inline-start: -5%; }
	.billing__face:where(:nth-child(2)) {
		background: var(--mint);
		--skin: color-mix(in srgb, var(--sand) 62%, currentColor);
		--shirt: var(--so-color-surface);
	}
	.billing__face:where(:nth-child(3)) { background: var(--soft); --shirt: var(--mint); }
	.billing__face:where(:nth-child(4)) { background: var(--sand); --skin: var(--blush); }
	.billing__face:where(:nth-child(5)) {
		background: var(--paper);
		--skin: color-mix(in srgb, var(--sand) 72%, currentColor);
		--shirt: var(--blush);
	}
	.billing__face--empty {
		background: transparent;
		border: 1px dashed var(--billing-muted);
	}
	.billing__extra {
		display: grid;
		place-items: center;
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		font-size: min(var(--so-text-h2-size), 6cqi);
		font-weight: var(--so-text-h2-weight);
		font-variant-numeric: tabular-nums;
	}
	:where(.billing--members) .billing__switch { max-inline-size: 100%; }
	:where(.billing--members) :global(.billing__option) { min-inline-size: 44px; }
	@media (max-width: 767.98px) {
		:where(.billing--members) .billing__period { column-gap: var(--so-space-xs); }
		:where(.billing--members) .billing__switch-note { flex: 1 1 10em; }
		:where(.billing--members) :global(.billing__option) { padding-inline: var(--so-space-xs); }
	}

	/* The scale is shared by all plans. Each division of a paid bar is one member. */
	.billing__board {
		--billing-muted: var(--so-color-muted);
		display: grid;
		background: var(--so-color-surface);
		color: var(--so-color-text);
		border-radius: var(--so-radius-lg);
		box-shadow: var(--so-shadow-lg);
		padding: var(--so-space-lg);
		gap: var(--so-space-lg);
		grid-template-columns: minmax(0, 1fr);
	}
	.billing__row {
		display: grid;
		min-inline-size: 0;
		min-height: var(--so-space-3xl);
		align-items: center;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		column-gap: var(--so-space-xs);
		font-variant-numeric: tabular-nums;
	}
	:where(.billing__row) .billing__name { grid-column: 1; grid-row: 2; }
	:where(.billing__row) .billing__badge { grid-column: 1; margin: 0; }
	:where(.billing__row) .billing__price-row {
		display: grid;
		grid-column: 2;
		grid-row: 2 / 4;
		grid-template-columns: minmax(0, 1fr);
		align-self: center;
		text-align: end;
		margin: 0;
	}
	:where(:root:not(.so-js) .billing__row) .billing__price-row--annual:where(:not(.billing__price-row--alone)) { grid-row: 5; }
	.billing__interval {
		display: none;
		flex-basis: 100%;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-button-weight);
	}
	:where(:root:not(.so-js)) .billing__interval { display: block; }
	@media print { .billing__interval { display: block; } }
	.billing__unit {
		grid-row: 2;
		color: var(--billing-muted);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.billing__track {
		display: block;
		grid-row: 3;
		block-size: var(--so-space-xs);
		background: var(--so-color-background);
		border-radius: var(--so-radius-md);
		overflow: hidden;
		margin-block-start: var(--so-space-xs);
	}
	.billing__bar {
		display: block;
		block-size: 100%;
		background-color: var(--so-color-stage-soft, var(--so-color-surface-alt));
		background-image: linear-gradient(to right, transparent calc(100% - 1px), var(--so-color-surface) 0);
		background-size: calc(100% / var(--divisions)) 100%;
	}
	.billing__bar--full { background-color: var(--so-color-inverse); }
	.billing__total, .billing__limit {
		min-width: 0;
		container-type: inline-size;
		grid-row: 1;
		text-align: end;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.billing__figure {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
	}
	.billing__suffix { display: inline-block; }
	.billing__invoice { display: block; color: var(--billing-muted); }
	:where(.billing__row) :global(.billing__action) {
		grid-column: 1;
		grid-row: 3;
		min-height: 44px;
		justify-self: start;
		max-inline-size: 100%;
	}
	:where(.billing__row) .billing__description-cell { grid-column: 1 / -1; grid-row: 6; }
	:where(.billing__row) .billing__features {
		grid-column: 1 / -1;
		grid-row: 7;
		margin-block-start: var(--so-space-lg);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:where(:root:not(.so-js) .billing__row) .billing__price-row--annual:where(:not(.billing__price-row--alone)) {
		margin-block-start: var(--so-space-lg);
	}
	@media (max-width: 767.98px) {
		:where(.billing__row) .billing__name { align-self: end; }
		:where(.billing__row) :global(.billing__action) { align-self: start; font-size: var(--so-text-small-size); }
		.billing__bar { margin-inline-start: auto; }
		/* The team's yearly bill is above it: one member's is left to wider screens. */
		.billing__invoice:where(.billing__unit *) { display: none; }
	}

	@media (min-width: 768px) {
		.billing--members { padding-block-start: var(--so-space-2xl); }
		:where(.billing--members) .billing__intro {
			grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
			column-gap: var(--so-space-lg);
			align-items: center;
		}
		:where(.billing--members) .billing__eyebrow { grid-column: 1 / -1; }
		.billing__team {
			grid-template-columns: minmax(0, 4fr) minmax(0, 7fr);
			column-gap: var(--so-space-2xl);
			margin-block-end: var(--so-space-xl);
		}
		.billing__count {
			flex-direction: row;
			align-items: center;
			gap: var(--so-space-xs);
			font-family: var(--so-text-h2-family);
			font-size: var(--so-text-h2-size);
			line-height: var(--so-text-h2-line-height);
			letter-spacing: var(--so-text-h2-tracking);
		}
		.billing__number, .billing__static { font-size: calc(var(--so-text-display-size) * 2.2 / pow(var(--digits, 1), 0.75)); }
		.billing__people { grid-column: 2; grid-row: 1 / span 2; }
		.billing__slider { grid-column: 1; }
		.billing__row {
			min-height: var(--so-text-stat-size);
			grid-template-columns: minmax(0, 1.2fr) minmax(0, 2fr) minmax(0, 1.1fr) minmax(0, 1fr);
			column-gap: var(--so-space-lg);
		}
		:where(.billing__row) .billing__price-row { display: contents; }
		.billing__unit { grid-column: 1; grid-row: 3; text-align: start; }
		.billing__track { grid-column: 2; grid-row: 2 / 4; block-size: var(--so-space-2xl); margin: 0; }
		.billing__total, .billing__limit { grid-column: 3; grid-row: 2 / 4; }
		:where(.billing__row) :global(.billing__action) { grid-column: 4; grid-row: 2 / 4; justify-self: end; }
		:where(:root:not(.so-js) .billing__price-row--annual:not(.billing__price-row--alone)) .billing__unit,
		:where(:root:not(.so-js) .billing__price-row--annual:not(.billing__price-row--alone)) .billing__total,
		:where(:root:not(.so-js) .billing__price-row--annual:not(.billing__price-row--alone)) .billing__limit { grid-row: 5; }
		:where(:root:not(.so-js) .billing__price-row--annual:not(.billing__price-row--alone)) .billing__track { grid-row: 5; }
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.billing__label { font-size: var(--so-text-lead-size); }
		.billing__figure { font-size: var(--so-text-h2-size); }
		.billing__row { column-gap: var(--so-space-xs); }
	}
	:where(.billing__total--long) .billing__figure {
		font-size: clamp(var(--so-text-small-size), 100cqi / (var(--billing-digits, 5) * 0.68), var(--so-text-h2-size));
	}
</style>
