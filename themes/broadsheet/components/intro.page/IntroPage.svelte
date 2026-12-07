<script>
	/**
	 * Broadsheet's section front: with Breadcrumbs on, the trail from Home in the label face; then the kicker naming the
	 * section in red, the page title and an italic standfirst, all on one start edge inside the page's measure, closed
	 * by space rather than a rule.
	 */
	import { getContext } from 'svelte';
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';

	let {
		eyebrow = 'About',
		heading = 'A quarterly for readers with an afternoon',
		headingLevel = 'h1',
		lead = 'Who we are, how we choose what we publish and how a reader becomes a writer here.',
		showBreadcrumbs = false,
		variant_tone = 'muted',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// The trail the page hands down, from Home to the page itself ({ name, route }), as its structured data gives it to
	// search engines. Nothing on Home, or where no page hands one down.
	const trail = getContext('siteorigin:breadcrumb');
	const steps = $derived(showBreadcrumbs === true && Array.isArray(trail) && trail.length > 1 ? trail : []);
	// The breadcrumb's name and Home's, in the language of the page.
	const text = visitorText();
	const textLang = visitorTextLang();
	const uid = $props.id();
	const nameId = `so-crumbs:${uid}`;
</script>

<section class={['intro', 'so-section', `intro--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if steps.length}
		<!-- Named by a hidden element rather than aria-label, so the name can be marked as English when it is. -->
		<nav class="intro__breadcrumb" aria-labelledby={nameId}>
			<span id={nameId} hidden lang={textLang('breadcrumb')}>{text().breadcrumb}</span>
			<ol class="intro__crumbs">
				{#each steps as step, i (i)}
					<li class="intro__crumb">
						{#if i < steps.length - 1}
							<a class="intro__crumb-link" href={resolve(step.route)} lang={step.name ? undefined : textLang('home')}>{step.name || text().home}</a>
						{:else}
							<span aria-current="page">{step.name}</span>
						{/if}
					</li>
				{/each}
			</ol>
		</nav>
	{/if}
	{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['intro__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
	{#if has(heading)}
		<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['intro__heading', so_o?.heading]}>{heading}</svelte:element>
	{/if}
	{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['intro__lead', so_o?.lead]}>{lead}</p>{/if}
</section>

<style>
	/* A section front, closed by space rather than a rule. On a phone and tablet everything shares one start edge; from
	 * desktop the section's name stands in a start rail, level with the title's first line, and the trail, title and
	 * standfirst take the wide column. With no section name the column is the whole measure. */
	.intro {
		display: flex;
		flex-direction: column;
		align-items: start;
		padding-block: var(--so-space-section) calc(var(--so-space-section) * 0.75);
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.intro:where(.intro--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.intro:where(.intro--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The trail: the label face, small and quiet, each step parted by a slash. */
	.intro__breadcrumb {
		margin-block-end: var(--so-space-lg);
	}
	.intro__crumbs {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		margin: 0;
		padding: 0;
		list-style: none;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.intro--tone-inverse) .intro__crumbs {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	.intro__crumb {
		display: inline-flex;
		align-items: center;
	}
	/* The page itself, in the section's full ink, apart from the quiet trail above it. */
	.intro__crumb:where(:last-child) {
		color: var(--so-surface-ink, currentColor);
	}
	.intro__crumb:where(:not(:last-child))::after {
		content: '/' / '';
		margin-inline: var(--so-space-xs);
		opacity: 0.6;
	}
	.intro__crumb-link {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
		min-inline-size: 44px;
		color: inherit;
		text-decoration: none;
		text-underline-offset: 0.2em;
	}
	.intro__crumb-link:where(:focus-visible) {
		text-decoration: underline;
	}
	@media (hover: hover) {
		.intro__crumb-link:where(:hover) {
			color: var(--so-surface-ink, var(--so-color-brand));
			text-decoration: underline;
		}
	}

	/* The kicker names the section, in the masthead red. */
	.intro__eyebrow {
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.intro--tone-inverse) .intro__eyebrow {
		color: var(--so-color-accent);
	}

	.intro__heading {
		max-width: 16em;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		text-wrap: balance;
	}

	/* The standfirst, italic on a reading measure. */
	.intro__lead {
		max-width: min(var(--so-container-reading), 48ch);
		margin-block-start: var(--so-space-lg);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		font-style: italic;
		color: var(--so-color-muted);
		text-wrap: pretty;
	}
	:where(.intro--tone-inverse) .intro__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}

	@media (min-width: 1024px) {
		.intro {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, 5fr);
			justify-items: start;
			column-gap: var(--so-space-2xl);
		}
		.intro:where(:not(:has(> .intro__eyebrow))) {
			grid-template-columns: minmax(0, 1fr);
		}
		.intro__breadcrumb {
			grid-row: 1;
			grid-column: -2;
		}
		.intro__eyebrow {
			grid-row: 2;
			grid-column: 1;
			align-self: first baseline;
			margin-block-end: 0;
		}
		.intro__heading {
			grid-row: 2;
			grid-column: -2;
			align-self: first baseline;
		}
		.intro__lead {
			grid-row: 3;
			grid-column: -2;
		}
	}
	.intro__crumb-link:where(:active) {
		text-decoration: underline;
		background: color-mix(in srgb, currentColor 12%, transparent);
	}
</style>
