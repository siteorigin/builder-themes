<script>
	/** A portrait shelf becomes a single profile when there is just one person. */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Behind the counter',
		headingLevel = 'h2',
		lead = 'Who works on the floor, at the bench and in the stockroom.',
		people = [],
		variant_tone = 'default',
		initials = true,
		variant_layout = 'shelf',
		variant_crop = 'portrait',
		so_eager = false,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasProfile = (person) => has(person.link) && has(person.linkLabel);
	const visible = (person) => has(person.name) || has(person.role) || has(person.bio) || hasProfile(person);
	const count = $derived(people.filter(visible).length);
	const fill = $derived(initials && variant_crop !== 'none' && people.some((person) => visible(person) && has(person.portrait)));

	function letters(name) {
		const words = name.trim().split(/\s+/);
		const ends = words.length === 1 ? words : [words[0], words.at(-1)];
		return ends.map((word) => word.match(/\p{Letter}\p{Mark}*/u)?.[0] ?? '').join('');
	}

	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
</script>

<section
	class={['team', 'so-section', `team--tone-${variant_tone}`, `team--layout-${variant_layout}`, `team--crop-${variant_crop}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['team__inner', so_o?.container]}>
		{#if has(heading) || has(eyebrow) || has(lead)}
			<div class={['team__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p class={['team__eyebrow', so_o?.eyebrow]} data-so-text={so_text?.('eyebrow')}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} class={['team__heading', so_o?.heading]} data-so-text={so_text?.('heading')}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p class={['team__lead', so_o?.lead]} data-so-text={so_text?.('lead')}>{lead}</p>{/if}
			</div>
		{/if}
		{#if count}
			<ul class={['team__grid', count === 1 && 'team__grid--single', count === 2 && 'team__grid--pair', so_o?.grid]}>
				{#each people as person (person.id)}
					{#if visible(person)}
						{@const pictured = variant_crop !== 'none' && has(person.portrait)}
						{@const monogram = !pictured && fill && has(person.name) && letters(person.name)}
						<li class={['team__member', !pictured && !monogram && 'team__member--bare', so_o?.card, so_oi?.[person.id]?.card]}>
							{#if pictured || monogram}
								<div class={['team__frame', so_o?.frame, so_oi?.[person.id]?.frame]}>
									{#if pictured}
										<SoImage
											image={person.portrait} eager={so_eager}
											sizes={variant_layout === 'directory' ? '224px' : '(min-width: 768px) 50vw, 100vw'}
											class={['team__portrait', so_o?.portrait, so_oi?.[person.id]?.portrait]}
										/>
									{:else}
										<span aria-hidden="true" class="team__initials">{monogram}</span>
									{/if}
								</div>
							{/if}
							<div class="team__copy">
								{#if has(person.name)}
									<svelte:element this={itemHeading} class={['team__name', so_o?.name, so_oi?.[person.id]?.name]}>
										{#if has(person.link) && !hasProfile(person)}
											<SoLink data-so-text={so_text?.('people.name', person.id)} link={person.link} appearance="plain" class="team__link">{person.name}</SoLink>
										{:else}
											<span data-so-text={so_text?.('people.name', person.id)}>{person.name}</span>
										{/if}
									</svelte:element>
								{/if}
								{#if has(person.role)}
									<p data-so-text={so_text?.('people.role', person.id)} class={['team__role', so_o?.role, so_oi?.[person.id]?.role]}>{person.role}</p>
								{/if}
								{#if has(person.bio)}
									<p data-so-text={so_text?.('people.bio', person.id)} class={['team__bio', so_o?.bio, so_oi?.[person.id]?.bio]}>{person.bio}</p>
								{/if}
								{#if hasProfile(person)}
									<SoLink link={person.link} appearance="text" data-so-text={so_text?.('people.linkLabel', person.id)} class={['team__profile', so_o?.profile, so_oi?.[person.id]?.profile]}>{person.linkLabel}</SoLink>
								{/if}
							</div>
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.team {
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		color: var(--so-color-text);
		background: var(--so-color-background);
	}
	.team:where(.team--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.team:where(.team--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(:where(html:not([data-so-editing]))) .team:where(:not(:has(.team__inner > *))) {
		display: none;
	}
	.team__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		container: shop-team / inline-size;
	}
	.team__intro {
		display: grid;
		gap: var(--so-space-xs);
		max-width: 48rem;
	}
	.team__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.team--tone-inverse) .team__eyebrow {
		color: var(--so-color-accent);
	}
	.team__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.team__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.team--tone-inverse) .team__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.84;
	}

	.team__grid {
		--team-thumb: 8;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl) var(--so-space-md);
	}
	.team__member {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
		grid-template-rows: auto 1fr;
	}
	.team__copy {
		display: flex;
		flex-direction: column;
		align-items: start;
		min-width: 0;
		gap: inherit;
	}
	.team__member--bare {
		grid-template-rows: 1fr;
		border-block-start: 1px solid color-mix(in srgb, currentColor 26%, transparent);
		padding-block-start: var(--so-space-md);
	}
	.team__frame {
		container-type: inline-size;
		aspect-ratio: 4 / 5;
		overflow: hidden;
		margin-block-end: var(--so-space-xs);
		background: var(--so-color-picture-mat, var(--so-color-surface-alt));
	}
	:where(.team--crop-square) .team__frame {
		aspect-ratio: 1;
	}
	:where(.team__frame) :global(.team__portrait) {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 32%;
	}
	.team__initials {
		display: grid;
		place-items: center;
		height: 100%;
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		font-family: var(--so-text-display-family);
		font-size: min(24cqi, calc(1.5 * var(--so-text-display-size)));
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		line-height: 1;
		text-transform: uppercase;
	}
	:where(.team--tone-inverse) .team__initials {
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.team__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	:where(.team__name) :global(.team__link) {
		display: inline-block;
		min-width: 44px;
		min-height: 44px;
		max-width: 100%;
		align-content: center;
		font: inherit;
		color: inherit;
		letter-spacing: inherit;
		text-decoration: underline;
		text-decoration-color: color-mix(in srgb, currentColor 45%, transparent);
		text-underline-offset: 0.2em;
	}
	@media (hover: hover) {
		:where(.team__name) :global(a:where(.team__link:hover)) {
			text-decoration-color: currentColor;
		}
	}
	.team__role {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	.team__bio {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		max-width: 40rem;
		color: var(--so-color-muted);
	}
	:where(.team__member) :global(.team__profile) {
		margin-block-start: auto;
	}
	:where(.team--tone-inverse) .team__role,
	:where(.team--tone-inverse) :global(.team__profile) {
		color: var(--so-color-on-inverse);
	}
	:where(.team--tone-inverse) .team__bio {
		color: var(--so-color-on-inverse);
		opacity: 0.84;
	}

	/* Directory entries share a rule even when there is no photograph. */
	:where(.team--layout-directory) .team__grid {
		row-gap: 0;
	}
	:where(.team--layout-directory) .team__member {
		grid-template-rows: auto;
		align-content: start;
		padding-block: var(--so-space-md);
		border-block-start: 1px solid color-mix(in srgb, currentColor 26%, transparent);
	}
	:where(.team--layout-directory) .team__frame {
		margin: 0;
		align-self: start;
	}
	:where(.team--layout-directory) .team__member:where(:not(.team__member--bare)) {
		grid-template-columns: min(28%, calc(var(--team-thumb) * 1rem)) minmax(0, 1fr);
		column-gap: var(--so-space-md);
	}

	@container shop-team (min-width: 36rem) {
		:where(.team:not(.team--layout-directory)) .team__grid:where(:not(.team__grid--single)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.team:not(.team--layout-directory) .team__grid--single) .team__member:where(:not(.team__member--bare)) {
			grid-template-columns: 40% minmax(0, 1fr);
			column-gap: var(--so-space-xl);
			grid-template-rows: auto;
			align-items: center;
		}
		:where(.team:not(.team--layout-directory) .team__grid--single) .team__frame {
			margin: 0;
		}
	}
	@container shop-team (min-width: 54rem) {
		:where(.team--layout-shelf) .team__grid:where(:not(.team__grid--pair, .team__grid--single)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.team--layout-directory) .team__grid:where(:not(.team__grid--single)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-xl);
		}
	}
</style>
