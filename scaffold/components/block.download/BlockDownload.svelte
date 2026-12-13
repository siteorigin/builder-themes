<script>
	/**
	 * Downloads, plain: a heading, then a list of files, each with its name, its format, its size and a line about it.
	 * A file with a document behind it is one link that downloads it under its own file name, through the site's
	 * runtime Link. Its tone is a modifier class for the theme to design, and it has nothing around it for the column,
	 * slot or design it is placed in. It keeps the contract and carries no design: redesign it in the theme's own
	 * language.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'Downloads',
		headingLevel = 'h3',
		files,
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<div class={['download', `download--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(heading)}
		<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['download__heading', so_o?.heading]}>{heading}</svelte:element>
	{/if}
	{#if has(files)}
		<ul class={['download__list', so_o?.list]}>
			{#each files as item (item.id)}
				<li class="download__item">
					<SoLink link={item.file} card="div" class={['download__row', so_o?.fileRow]}>
						{#if has(item.title)}<p data-so-text={so_text?.('files.title', item.id)} class={['download__title', so_o?.title]}>{item.title}</p>{/if}
						{#if has(item.format)}<p data-so-text={so_text?.('files.format', item.id)} class={['download__tile', so_o?.tile]}>{item.format}</p>{/if}
						{#if has(item.size)}<p data-so-text={so_text?.('files.size', item.id)} class="download__size">{item.size}</p>{/if}
						{#if has(item.description)}<p data-so-text={so_text?.('files.description', item.id)} class={['download__description', so_o?.description]}>{@render prose(item.description)}</p>{/if}
					</SoLink>
				</li>
			{/each}
		</ul>
	{/if}
</div>

<style>
	/*
	 * Each tone option paints its ground, from the core tokens and at no specificity. The base stylesheet gives every
	 * tone class the link and button colours of its own ground (the default's is the page's), even inside a darker
	 * section, so the block paints that ground under them. The only styles a plain template has: everything else is
	 * the theme's to design.
	 */
	:where(.download--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.download--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.download--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
</style>
