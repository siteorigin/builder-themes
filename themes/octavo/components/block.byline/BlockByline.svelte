<script>
	/**
	 * The credits under a story. A portrait and its printed name share one link.
	 * A date and issue may stand alone, as may a note about a correction.
	 */
	import { has, isDate } from '../runtime/util.js';
	import { visitorLanguage } from '../runtime/visitor-text.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		people,
		published = '',
		edition = '',
		note = '',
		showPortraits = true,
		showRule = true,
		variant_tone = 'default',
		variant_layout = 'line',
		so_editing,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const language = visitorLanguage();
	const credits = $derived(Array.isArray(people) && people.some((item) => has(item.name)));
	const day = $derived(typeof published === 'string' ? published.slice(0, 10) : '');
	const dated = $derived(isDate(day));

	function dateLine(date) {
		const stamp = new Date(date + 'T00:00:00Z');
		const options = { dateStyle: 'long', timeZone: 'UTC', calendar: 'gregory' };
		try {
			return new Intl.DateTimeFormat(language(), options).format(stamp);
		} catch {
			return new Intl.DateTimeFormat('en', options).format(stamp);
		}
	}
</script>

{#if credits || dated || has(edition) || has(note) || so_editing}
	<div
		class={['byline', `byline--tone-${variant_tone}`, `byline--layout-${variant_layout}`, showRule && 'byline--ruled', so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		{#if credits}
			<ul role="list" class={['byline__people', so_o?.people]}>
				{#each people as item (item.id)}
					{#if has(item.name)}
						<li class={['byline__person', so_o?.person, so_oi?.[item.id]?.person]}>
							<SoLink link={item.link} card="div" class="byline__credit">
								{#if showPortraits && has(item.portrait)}
									<span class="byline__frame" aria-hidden="true">
										<SoImage image={item.portrait} sizes="88px" class={['byline__portrait', so_o?.portrait, so_oi?.[item.id]?.portrait]} />
									</span>
								{/if}
								<span class="byline__words">
									{#if has(item.role)}
										<span data-so-text={so_text?.('people.role', item.id)} class={['byline__role', so_o?.role, so_oi?.[item.id]?.role]}>{item.role}</span>
									{/if}
									<span data-so-text={so_text?.('people.name', item.id)} class={['byline__name', so_o?.name, so_oi?.[item.id]?.name]}>{item.name}</span>
								</span>
							</SoLink>
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
		{#if dated || has(edition)}
			<div class={['byline__details', so_o?.details]}>
				{#if has(edition)}
					<p data-so-text={so_text?.('edition')} class={['byline__edition', so_o?.edition]}>{edition}</p>
				{/if}
				{#if dated}
					<time class={['byline__date', so_o?.date]} datetime={day}>{dateLine(day)}</time>
				{/if}
			</div>
		{/if}
		{#if has(note)}
			<p data-so-text={so_text?.('note')} class={['byline__note', so_o?.note]}>{note}</p>
		{/if}
	</div>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.byline {
		container-type: inline-size;
		--byline-secondary: var(--so-color-muted);
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: var(--so-space-md) var(--so-space-xl);
		padding-block: var(--so-space-md);
		overflow-wrap: anywhere;
	}
	:where(.byline--tone-default) {
		color: var(--so-color-text);
		background-color: var(--so-color-background);
	}
	.byline:where(.byline--ruled) {
		border-block-start: 1px solid currentColor;
	}
	.byline:where(.byline--tone-muted, .byline--tone-inverse) {
		padding: var(--so-space-md);
	}
	:where(.byline--tone-muted) {
		color: var(--so-color-text);
		background-color: var(--so-color-surface-alt);
	}
	.byline:where(.byline--tone-inverse) {
		--byline-secondary: var(--so-color-on-inverse);
		color: var(--so-color-on-inverse);
		background-color: var(--so-color-inverse);
	}
	.byline__people {
		--byline-size: 48;
		display: flex;
		flex-wrap: wrap;
		flex: 1 1 auto;
		margin: 0;
		padding: 0;
		list-style: none;
		gap: var(--so-space-sm) var(--so-space-lg);
		min-inline-size: 0;
	}
	.byline__person {
		display: flex;
		min-inline-size: 0;
		gap: var(--so-space-sm);
	}
	:where(.byline__person) :global(.byline__credit) {
		display: flex;
		min-inline-size: 2.75rem;
		min-block-size: 2.75rem;
		align-items: center;
		gap: inherit;
		color: inherit;
	}
	.byline__frame {
		flex: none;
		inline-size: calc(1px * var(--byline-size));
		max-inline-size: 40cqi;
	}
	:where(.byline__frame) :global(.byline__portrait) {
		display: block;
		inline-size: 100%;
		block-size: auto;
		aspect-ratio: 1;
		border-radius: var(--so-radius-sm);
		object-fit: cover;
	}
	.byline__words,
	.byline__details {
		display: grid;
		min-inline-size: 0;
		align-content: center;
	}
	.byline__name {
		font-size: var(--so-text-body-size);
		letter-spacing: var(--so-text-body-tracking);
		font-family: var(--so-text-h3-family);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
	}
	:where(:global(a.byline__credit)) .byline__name {
		text-decoration: underline;
		text-decoration-thickness: max(1px, 0.05em);
		text-underline-offset: 0.18em;
	}
	@media (hover: hover) {
		:where(:global(a.byline__credit:hover)) .byline__name {
			text-decoration-thickness: 0.1em;
		}
	}
	.byline__role,
	.byline__note,
	.byline__date {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.byline__role,
	.byline__note {
		color: var(--byline-secondary);
	}
	.byline__date {
		font-variant-numeric: tabular-nums;
	}
	.byline__edition {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.byline__note {
		flex-basis: 100%;
		max-inline-size: 64ch;
	}

	.byline:where(.byline--layout-column),
	:where(.byline--layout-column) .byline__people {
		flex-direction: column;
		align-items: start;
	}
	:where(.byline--layout-column) .byline__person,
	:where(.byline--layout-column) .byline__people {
		max-inline-size: 100%;
	}
	:where(.byline--layout-column) .byline__note {
		flex-basis: auto;
	}
	:where(.byline--layout-masthead) .byline__people {
		flex-basis: 100%;
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
	}
	:where(.byline--layout-masthead) .byline__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
</style>
