<script>
	/**
	 * A whole place to stay, introduced by its one house rule. The name heads the page. The rule is usually the largest thing on
	 * it, beside a picture cut out on nothing that hangs from the section's top edge, so a stair or a branch can run up out
	 * of sight. The facts follow in one quiet line. With no rule the name takes its size, and with no drawing the place's
	 * own photograph stands there instead. On a phone the picture comes first and the words follow.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		heading = 'The cottage',
		headingLevel = 'h1',
		line = 'Dogs downstairs, please.',
		lead = '',
		facts = [],
		image = { src: null, alt: '' },
		photo = { src: null, alt: '' },
		preferPhoto = false,
		fitPhoto = false,
		variant_emphasis = 'rule',
		actionLabel = '',
		actionLink = null,
		variant_tone = 'muted',
		so_text,
		so_editing,
		so_oi,
		so_eager = false,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const known = $derived((Array.isArray(facts) ? facts : []).filter((fact) => has(fact?.label) && has(fact?.value)));
	const drawn = $derived(has(image) && !(preferPhoto && has(photo)));
	const pictured = $derived(drawn || has(photo));
	const action = $derived(has(actionLabel) && (has(actionLink) || so_editing));
	const worded = $derived(action || has(heading) || has(line) || has(lead) || known.length > 0);
</script>

{#if worded || pictured || so_editing}
	<section class={['welcome', `welcome--tone-${variant_tone}`, 'so-section', drawn ? 'welcome--drawn' : 'welcome--photo', fitPhoto && 'welcome--fit', has(heading) && (!has(line) || variant_emphasis === 'name') && 'welcome--named', so_o?.root, className]} id={so_id}>
		<div class={['welcome__inner', worded && pictured && 'welcome__inner--both', so_o?.container]}>
			{#if worded}
				<div class={['welcome__words', so_o?.words]}>
					{#if has(heading)}
						<svelte:element this={headingLevel} class={['welcome__name', so_o?.heading]} data-so-text={so_text?.('heading')}>{heading}</svelte:element>
					{/if}
					{#if has(line)}<p class={['welcome__line', so_o?.line]} data-so-text={so_text?.('line')}>{line}</p>{/if}
					{#if has(lead)}<p class={['welcome__lead', so_o?.lead]} data-so-text={so_text?.('lead')}>{lead}</p>{/if}
					{#if known.length > 0}
						<dl class={['welcome__facts', so_o?.facts]}>
							{#each facts ?? [] as fact (fact.id)}
								{#if known.includes(fact)}
									<div class={['welcome__fact', so_o?.fact, so_oi?.[fact.id]?.fact]}>
										<dt class="welcome__label" data-so-text={so_text?.('facts.label', fact.id)}>{fact.label}</dt>
										<dd class="welcome__value" data-so-text={so_text?.('facts.value', fact.id)}>{fact.value}</dd>
									</div>
								{/if}
							{/each}
						</dl>
					{/if}
					{#if action}
						<SoLink link={actionLink} appearance="primary" class={['welcome__action', so_o?.action]} data-so-text={so_text?.('actionLabel')}>{actionLabel}</SoLink>
					{/if}
				</div>
			{/if}
			{#if pictured}
				<div class={['welcome__side', so_o?.side]}>
					<SoImage image={drawn ? image : photo} eager={so_eager} sizes="(min-width: 768px) 46vw, 100vw" class={['welcome__picture', so_o?.picture]} />
				</div>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.welcome {
		padding-block: 0 var(--so-space-xl);
		background: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
	}
	.welcome:where(.welcome--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.welcome:where(.welcome--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:where(.welcome) :global(.welcome__action) {
		align-self: flex-start;
		max-inline-size: 100%;
	}
	.welcome__inner {
		--welcome-split: 6;
		--welcome-gap: var(--so-space-xl);
		display: flex;
		flex-direction: column-reverse;
		row-gap: var(--so-space-lg);
		inline-size: calc(100% - 2 * var(--so-container-gutter));
		max-inline-size: var(--so-container-content);
		margin-inline: auto;
	}
	.welcome__words {
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-md);
		min-inline-size: 0;
	}
	.welcome__words:where(.welcome__inner:not(.welcome__inner--both) > *) {
		padding-block-start: var(--so-space-xl);
	}
	:is(.welcome__name, .welcome__line:where(.welcome--named *)) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.welcome__name {
		color: var(--so-color-brand);
	}
	.welcome__name:where(.welcome--tone-inverse *) {
		color: var(--so-color-accent);
	}
	:is(.welcome__line:where(:not(.welcome--named *)), .welcome__name:where(.welcome--named *)) {
		font-family: var(--so-text-display-family);
		font-size: calc(var(--so-text-display-size) * 1.15);
		font-weight: var(--so-text-display-weight);
		line-height: var(--so-text-display-line-height);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	.welcome__lead {
		max-inline-size: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		text-wrap: pretty;
	}
	.welcome__facts {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs) var(--so-space-md);
		margin: 0;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	.welcome__fact {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-xs);
		max-inline-size: 100%;
		min-inline-size: 0;
	}
	.welcome__label {
		color: var(--so-color-muted);
	}
	.welcome__label:where(.welcome--tone-inverse *) {
		color: var(--so-color-on-inverse);
	}
	.welcome__value {
		margin: 0;
		font-weight: var(--so-text-button-weight);
	}
	.welcome__side {
		min-inline-size: 0;
	}
	.welcome__side:where(.welcome--photo *) {
		padding-block-start: var(--so-space-md);
	}
	.welcome__side:where(.welcome--drawn *) {
		margin-inline-end: calc(-1 * var(--so-container-gutter));
	}
	:where(.welcome) :global(.welcome__picture) {
		display: block;
		inline-size: 100%;
		block-size: auto;
	}
	:where(.welcome--drawn) :global(.welcome__picture) {
		max-block-size: 42rem;
		object-fit: contain;
		object-position: center top;
	}
	:where(.welcome--photo) :global(.welcome__picture) {
		aspect-ratio: 4 / 3;
		object-fit: cover;
	}
	:where(.welcome--photo.welcome--fit) :global(.welcome__picture) {
		object-fit: contain;
	}
	@media (min-width: 768px) {
		.welcome__inner:where(.welcome__inner--both) {
			display: grid;
			grid-template-columns: minmax(0, calc((100% - var(--welcome-gap)) * var(--welcome-split) / 12)) minmax(0, 1fr);
			column-gap: var(--welcome-gap);
			align-items: start;
		}
		.welcome__words:where(.welcome__inner--both > *) {
			padding-block-start: var(--so-space-lg);
		}
		/* A drawing hangs from the section's top, running into the gap and the window's margin for its size. */
		.welcome__side:where(.welcome--drawn .welcome__inner--both > *) {
			margin-inline: calc(-1 * var(--welcome-gap)) calc(-1 * var(--so-container-gutter));
		}
		.welcome__side:where(.welcome--photo *) {
			padding-block-start: var(--so-space-xl);
		}
	}
</style>
