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
</script>

<div class={['download', `download--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(heading)}
		<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['download__heading', so_o?.heading]}>{heading}</svelte:element>
	{/if}
	{#if has(files)}
		<ul class={['download__list', so_o?.list]}>
			{#each files as item (item.id)}
				<li class="download__item">
					<SoLink link={item.file} card="div" class="download__row">
						{#if has(item.title)}<p data-so-text={so_text?.('files.title', item.id)} class={['download__title', so_o?.title]}>{item.title}</p>{/if}
						{#if has(item.format)}<p data-so-text={so_text?.('files.format', item.id)} class={['download__tile', so_o?.tile]}>{item.format}</p>{/if}
						{#if has(item.size)}<p data-so-text={so_text?.('files.size', item.id)} class="download__size">{item.size}</p>{/if}
						{#if has(item.description)}<p data-so-text={so_text?.('files.description', item.id)} class="download__description">{item.description}</p>{/if}
					</SoLink>
				</li>
			{/each}
		</ul>
	{/if}
</div>
