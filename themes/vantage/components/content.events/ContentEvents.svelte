<script>
	/** Events, plain. Filter a list of dated activities and booking links. */
	import { filterCategories, filterKey, has } from '../runtime/util.js';
	import { rememberSearch } from '../runtime/search-history.js';
	import { fill, visitorText } from '../runtime/visitor-text.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Events',
		headingLevel = 'h2',
		lead = '',
		events,
		showFilters = true,
		showImages = true,
		imageShape = 'square',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing = false,
		so_o = undefined,
		so_oi,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const text = visitorText();
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	const entries = $derived((events ?? []).filter((item) => has(item.title) || so_editing));
	const categories = $derived(showFilters ? filterCategories(entries, 'group') : []);

	let chosen = $state(null);
	const active = $derived(categories.length > 1 && categories.some((c) => c.key === chosen) ? chosen : null);
	const shown = $derived(active === null ? entries.length : entries.filter((item) => filterKey(item.group) === active).length);
	let ready = $state(false);
	$effect(() => {
		ready = true;
	});

	// Restore the filter on Back, including after a trip to a separate booking page.
	function remember(bar) {
		return rememberSearch(bar, {
			capture: () => ({ category: chosen }),
			restore: (saved) => {
				chosen = typeof saved.category === 'string' ? saved.category : null;
			}
		});
	}
</script>

<section
	class={['events', 'so-section', `events--tone-${variant_tone}`, `events--layout-${variant_layout}`, `events--shape-${imageShape}`, so_editing && 'events--editing', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['events__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['events__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="events__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['events__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['events__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if entries.length}
			{#if ready && categories.length > 1}
				<div class={['events__filter', 'so-filter', so_o?.filters]} role="group" aria-label={text().filterLabel} {@attach remember}>
					<button type="button" class="so-filter__pill" aria-pressed={active === null} disabled={!ready} onclick={() => (chosen = null)}>{text().filterAll}</button>
					{#each categories as category (category.key)}
						<button type="button" class="so-filter__pill" aria-pressed={active === category.key} disabled={!ready} onclick={() => (chosen = category.key)}>{category.label}</button>
					{/each}
					<p class="so-visually-hidden" role="status">{fill(shown === 1 ? text().filterOne : text().filterMany, { count: shown })}</p>
				</div>
			{/if}
			<ul class={['events__list', so_o?.list]}>
				{#each events as item (item.id)}
					{#if has(item.title) || so_editing}
						<li class={['events__event', active !== null && filterKey(item.group) !== active && 'so-state-off', so_o?.event, so_oi?.[item.id]?.event]}>
							{#if has(item.date) || has(item.time)}
								<div class="events__when">
									{#if has(item.date)}<p class={['events__date', so_o?.date, so_oi?.[item.id]?.date]} data-so-text={so_text?.('events.date', item.id)}>{item.date}</p>{/if}
									{#if has(item.time)}<p class={['events__time', so_o?.time, so_oi?.[item.id]?.time]} data-so-text={so_text?.('events.time', item.id)}>{item.time}</p>{/if}
								</div>
							{/if}
							{#if showImages && has(item.image)}
								<div class={['events__frame', so_o?.frame, so_oi?.[item.id]?.frame]}>
									<SoImage image={item.image} eager={so_eager} sizes="auto, (min-width: 768px) 50vw, 100vw" class={['events__image', so_o?.image, so_oi?.[item.id]?.image]} />
								</div>
							{/if}
							<div class="events__description">
								{#if has(item.group)}<p class={['events__group', so_o?.group, so_oi?.[item.id]?.group]} data-so-text={so_text?.('events.group', item.id)}>{item.group}</p>{/if}
								{#if has(item.title)}
									<svelte:element this={itemHeading} class={['events__title', so_o?.title, so_oi?.[item.id]?.title]} data-so-text={so_text?.('events.title', item.id)}>{item.title}</svelte:element>
								{/if}
								{#if has(item.summary)}<p class={['events__summary', so_o?.summary, so_oi?.[item.id]?.summary]} data-so-text={so_text?.('events.summary', item.id)}>{item.summary}</p>{/if}
							</div>
							{#if has(item.place) || has(item.cost) || (has(item.actionLabel) && (has(item.actionLink) || so_editing))}
								<div class="events__booking">
									{#if has(item.place)}<p class={['events__place', so_o?.place, so_oi?.[item.id]?.place]} data-so-text={so_text?.('events.place', item.id)}>{item.place}</p>{/if}
									{#if has(item.cost)}<p class={['events__cost', so_o?.cost, so_oi?.[item.id]?.cost]} data-so-text={so_text?.('events.cost', item.id)}>{item.cost}</p>{/if}
									{#if has(item.actionLabel) && (has(item.actionLink) || so_editing)}
										<SoLink link={item.actionLink} appearance="text" class={['events__action', so_o?.action, so_oi?.[item.id]?.action]} data-so-text={so_text?.('events.actionLabel', item.id)}>{item.actionLabel}</SoLink>
									{/if}
								</div>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	:where(.events--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.events--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.events--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
</style>
