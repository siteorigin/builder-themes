<script>
	/**
	 * Team in focus: one picture of people at work, held at the top of the screen while their names and words pass under it,
	 * and the focus moves to each person as their words arrive. Every person brings the same picture with themselves sharp.
	 * Before the page's script runs, on a very short screen, with reduced motion and in the editor, nothing is held: each
	 * person's words simply follow their own picture.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		heading = 'The crew',
		headingLevel = 'h2',
		lead = '',
		people = [],
		variant_tone = 'default',
		variant_layout = 'focus',
		so_text,
		so_oi,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const hasPicture = (person) => has(person.image) || has(person.phoneImage);
	const hasWords = (person) => has(person.name) || has(person.role) || has(person.bio);
	const rows = $derived(people.filter((person) => hasPicture(person) || hasWords(person) || so_editing === true));
	// A portrait must always belong to the person being read. In a mixed list each stays with their own words.
	const canHold = $derived(variant_layout === 'focus' && rows.length > 1 && rows.every((person) => hasPicture(person) && hasWords(person)));
	const level = $derived(/^h[1-6]$/.test(headingLevel) ? Number(headingLevel[1]) : 2);
	const personHeading = $derived(`h${Math.min(6, level + (has(heading) ? 1 : 0))}`);

	let list = $state();
	let stage = $state();
	let held = $state(false);
	let current = $state(0);
	$effect(() => {
		if (so_editing === true || !canHold) {
			held = false;
			return;
		}
		const room = window.matchMedia('screen and (min-height: 34rem) and (prefers-reduced-motion: no-preference)');
		const settle = () => (held = room.matches);
		settle();
		room.addEventListener('change', settle);
		return () => room.removeEventListener('change', settle);
	});

	$effect(() => {
		if (!held || !stage || !list) return;
		let frame = 0;
		// A person is current once their words have come into the upper half of the room left under the picture.
		const measure = () => {
			frame = 0;
			const foot = stage.getBoundingClientRect().bottom;
			const line = foot + (window.innerHeight - foot) * 0.6;
			let next = people.indexOf(rows[0]);
			[...list.children].forEach((item, i) => {
				if (!item.hidden && item.getBoundingClientRect().top <= line) next = i;
			});
			current = next;
		};
		const queue = () => (frame ||= requestAnimationFrame(measure));
		measure();
		window.addEventListener('scroll', queue, { passive: true });
		window.addEventListener('resize', queue);
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener('scroll', queue);
			window.removeEventListener('resize', queue);
		};
	});

	/** When tabbing to a linked name, move it clear of the held picture. */
	function reveal(event) {
		if (!held || !stage || !event.currentTarget.matches(':focus-visible')) return;
		const foot = stage.getBoundingClientRect().bottom;
		const name = event.currentTarget;
		const top = name.getBoundingClientRect().top;
		if (top < foot || top > foot + (window.innerHeight - foot) * 0.6) {
			name.scrollIntoView({ block: 'start', behavior: 'instant' });
		}
	}
</script>

<section class={['focus', 'so-section', `focus--tone-${variant_tone}`, 'focus--spacing-none', held && 'focus--held', so_o?.root, className]}
	hidden={!has(heading) && !has(lead) && !rows.length && so_editing !== true} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(heading) || has(lead)}
		<div class={['focus__intro', so_o?.intro]}>
			{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['focus__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
			{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['focus__lead', so_o?.lead]}>{lead}</p>{/if}
		</div>
	{/if}
	<div class={['focus__container', so_o?.container]}>
		{#if held}
			<div class="focus__stage" bind:this={stage}>
				{#each people as person, i (person.id)}
					<div class={['focus__layer', current === i && 'focus__layer--shown']} aria-hidden={current === i ? undefined : 'true'}>
						{#if has(person.image)}<SoImage image={person.image} eager={so_eager && i === 0} sizes="100vw" class={['focus__picture', has(person.phoneImage) && 'focus__picture--wide', so_o?.picture, so_oi?.[person.id]?.picture]} />{/if}
						{#if has(person.phoneImage)}<SoImage image={person.phoneImage} eager={so_eager && i === 0} sizes="100vw" class={['focus__picture', has(person.image) && 'focus__picture--tall', so_o?.picture, so_oi?.[person.id]?.picture]} />{/if}
					</div>
				{/each}
			</div>
		{/if}
		<ul class={['focus__people', so_o?.people]} role="list" bind:this={list}>
			{#each people as person, i (person.id)}
				<li hidden={!rows.includes(person)} class={['focus__person', held && i === current && 'focus__person--current', so_o?.person, so_oi?.[person.id]?.person]}>
					{#if !held && hasPicture(person)}
						<div class="focus__still">
							{#if has(person.image)}<SoImage image={person.image} eager={so_eager && i === 0} sizes="100vw" class={['focus__picture', has(person.phoneImage) && 'focus__picture--wide', so_o?.picture, so_oi?.[person.id]?.picture]} />{/if}
							{#if has(person.phoneImage)}<SoImage image={person.phoneImage} eager={so_eager && i === 0} sizes="100vw" class={['focus__picture', has(person.image) && 'focus__picture--tall', so_o?.picture, so_oi?.[person.id]?.picture]} />{/if}
						</div>
					{/if}
					<div class="focus__words" hidden={!hasWords(person) && so_editing !== true}>
						{#if has(person.name) || so_editing === true}
							<svelte:element this={personHeading} class={['focus__name', so_o?.name, so_oi?.[person.id]?.name]}>
								<SoLink link={person.link} appearance="plain" onfocus={reveal} class="focus__link">
									<span class="focus__label" data-so-text={so_text?.('people.name', person.id)}>{person.name}</span>
								</SoLink>
							</svelte:element>
						{/if}
						{#if has(person.role) || has(person.bio)}
							<div class="focus__about">
								{#if has(person.role)}<p data-so-text={so_text?.('people.role', person.id)} class={['focus__role', so_o?.role, so_oi?.[person.id]?.role]}>{person.role}</p>{/if}
								{#if has(person.bio)}<p data-so-text={so_text?.('people.bio', person.id)} class={['focus__bio', so_o?.bio, so_oi?.[person.id]?.bio]}>{person.bio}</p>{/if}
							</div>
						{/if}
					</div>
				</li>
			{/each}
		</ul>
	</div>
</section>

<style>
	.focus {
		--focus-ground: var(--so-color-background);
		--focus-edge: max(var(--so-container-gutter), (100% - var(--so-container-content)) / 2);
		padding-block: 0;
		overflow-wrap: anywhere;
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		background: var(--focus-ground);
		color: var(--so-color-text);
	}
	.focus:where(.focus--tone-muted) {
		--focus-ground: var(--so-color-surface-alt);
	}
	.focus:where(.focus--tone-inverse) {
		--focus-ground: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.focus__intro {
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-sm);
		padding-block: var(--so-space-lg);
		padding-inline: var(--focus-edge);
	}
	.focus__heading {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		text-wrap: balance;
		overflow-wrap: break-word;
	}
	.focus__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}

	.focus__container {
		--focus-height: 56;
		--focus-name-split: 6;
		--focus-top: var(--so-header-offset, 0px);
		--focus-picture: min(var(--focus-height) * 1svh, 112vw);
	}
	.focus__people {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.focus__person {
		display: flex;
		flex-direction: column;
		row-gap: 0;
	}
	.focus__still,
	.focus__stage {
		position: relative;
		block-size: var(--focus-picture);
		overflow: hidden;
		background: var(--focus-ground);
	}
	.focus__stage {
		position: sticky;
		inset-block-start: var(--focus-top);
		z-index: 1;
	}
	.focus__layer {
		position: absolute;
		inset: 0;
		opacity: 0;
		pointer-events: none;
	}
	@media (prefers-reduced-motion: no-preference) {
		.focus__layer {
			transition: opacity 420ms ease-in-out;
		}
	}
	/* The first picture stays solid under the others, so a change of focus never dips to the ground behind it. */
	.focus__layer:where(:first-child, .focus__layer--shown) {
		opacity: 1;
	}
	:where(.focus__container) :global(.focus__picture) {
		display: block;
		inline-size: 100%;
		block-size: 100%;
		object-fit: cover;
	}

	.focus__words {
		display: grid;
		align-content: start;
		gap: var(--so-space-xs) var(--so-grid-gutter);
		padding-block: var(--so-space-lg) var(--so-space-xl);
		padding-inline: var(--focus-edge);
	}
	/* Held, each person has the room under the picture to themselves, and long enough to be read. */
	.focus__words:where(.focus--held *) {
		box-sizing: border-box;
		min-block-size: max(calc(100svh - var(--focus-top) - var(--focus-picture)), 40svh);
	}
	.focus__name {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.focus__about {
		display: grid;
		gap: var(--so-space-2xs);
		align-content: start;
	}
	.focus__role {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-h3-weight);
	}
	.focus__bio {
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}

	@media (max-width: 767.98px) {
		:where(.focus) :global(.focus__picture--wide) {
			display: none;
		}
	}
	@media (min-width: 768px) {
		:where(.focus) :global(.focus__picture--tall) {
			display: none;
		}
		.focus__container {
			--focus-picture: min(var(--focus-height) * 1svh, 60vw);
		}
		.focus__words {
			grid-template-columns: calc((100% - var(--so-grid-gutter)) * var(--focus-name-split) / 12) minmax(0, 1fr);
		}
	}
	:where(.focus--held) .focus__container {
		--focus-picture: min(var(--focus-height) * 1svh, max(12rem, 100svh - var(--focus-top) - 14rem), 112vw);
	}
	@media (min-width: 768px) {
		:where(.focus--held) .focus__container {
			--focus-picture: min(var(--focus-height) * 1svh, max(12rem, 100svh - var(--focus-top) - 14rem), 60vw);
		}
		.focus__name:where(:only-child),
		.focus__about:where(:only-child) {
			grid-column: 1 / -1;
		}
	}
	:where(.focus__name) :global(.focus__link:where(a)) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		min-width: min(44px, 100%);
		max-width: 100%;
		color: inherit;
		scroll-margin-block-start: calc(var(--focus-top) + var(--so-space-lg));
	}
	:where(.focus--held .focus__name) :global(.focus__link) {
		scroll-margin-block-start: calc(var(--focus-top) + var(--focus-picture) + var(--so-space-lg));
	}
	:where(:global(a.focus__link)) .focus__label {
		text-decoration: underline;
		text-decoration-thickness: 0.055em;
		text-underline-offset: 0.1em;
	}
	.focus:where([hidden]),
	.focus__person:where([hidden]),
	.focus__words:where([hidden]) {
		display: none;
	}
</style>
