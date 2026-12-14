<script>
	/** Picture notes, plain. Numbered tabs show the name and location of each point. */
	import { activeItem, has, itemKey, tabKey } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Picture guide',
		headingLevel = 'h2',
		lead = '',
		image = { src: null, alt: '' },
		caption = '',
		notes,
		controlsLabel = 'Picture details',
		placement = 'auto',
		startNote = 1,
		variant_tone = 'default',
		variant_layout = 'default',
		so_editing = false,
		so_text,
		so_o = undefined,
		so_oi,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	const points = $derived((notes ?? []).filter((item) => has(item.title)));
	const interactive = $derived(has(image) && points.length > 1);
	const tabId = (item) => `${uid}-point-${itemKey(item.id)}`;
	const panelId = (item) => `${uid}-note-${itemKey(item.id)}`;
	let chosen = $state(null);
	const open = $derived(activeItem(points, chosen, Math.max(0, startNote - 1)));
</script>

<section
	class={['guide', 'so-section', `guide--tone-${variant_tone}`, `guide--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['guide__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['guide__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="guide__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['guide__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['guide__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(image) || points.length || so_editing}
			<div class={['guide__spread', so_o?.spread]}>
				{#if has(image) || so_editing}
					<div class={['guide__picture', so_o?.picture]}>
						<div class={['guide__frame', so_o?.frame]}>
							<SoImage {image} eager={so_eager} sizes="auto, 100vw" class="guide__image" />
						</div>
						{#if interactive}
							<div class={['guide__numbers', 'so-tablist', `guide__numbers--${placement}`]} role="tablist" aria-label={has(controlsLabel) ? controlsLabel : points[0].title}>
								{#each points as item, i (item.id)}
									<button
										type="button"
										role="tab"
										class="guide__pin"
										id={tabId(item)}
										aria-selected={open === item.id}
										aria-controls={panelId(item)}
										tabindex={open === item.id ? 0 : -1}
										onclick={() => (chosen = item.id)}
										onkeydown={tabKey}
									>{i + 1}. {item.title} ({item.x}%, {item.y}%)</button>
								{/each}
							</div>
						{/if}
						{#if has(caption)}<p class={['guide__caption', so_o?.caption]} data-so-text={so_text?.('caption')}>{caption}</p>{/if}
					</div>
				{/if}
				{#if points.length}
					<div class={['guide__notebook', so_o?.notebook]}>
						{#each points as item, i (item.id)}
							<!-- svelte-ignore a11y_no_noninteractive_tabindex (Only a tabpanel is a focus stop, and only when it has a tab.) -->
							<div
								class={['guide__note', interactive && open !== item.id && 'so-state-off', so_o?.note, so_oi?.[item.id]?.note]}
								id={panelId(item)}
								role={interactive ? 'tabpanel' : undefined}
								aria-labelledby={interactive ? tabId(item) : undefined}
								tabindex={interactive ? 0 : undefined}
							>
								<span class="guide__number" aria-hidden="true" dir="ltr">{i + 1} / {points.length}</span>
								<svelte:element this={itemHeading} class={['guide__title', so_o?.title, so_oi?.[item.id]?.title]} data-so-text={so_text?.('notes.title', item.id)}>{item.title}</svelte:element>
								{#if has(item.description)}<p class={['guide__description', so_o?.description, so_oi?.[item.id]?.description]} data-so-text={so_text?.('notes.description', item.id)}>{item.description}</p>{/if}
								{#if has(item.actionLabel) && (has(item.actionLink) || so_editing)}
									<SoLink link={item.actionLink} appearance="text" class={['guide__action', so_o?.action, so_oi?.[item.id]?.action]} data-so-text={so_text?.('notes.actionLabel', item.id)}>{item.actionLabel}</SoLink>
								{/if}
							</div>
						{/each}
					</div>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	:where(.guide--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.guide--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.guide--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	:where(.guide__spread) {
		--guide-split: 7;
	}
	@media (min-width: 768px) {
		:where(.guide--layout-default .guide__spread, .guide--layout-end .guide__spread) {
			display: flex;
		}
		:where(.guide__spread > .guide__picture) {
			flex: var(--guide-split) 1 0;
			min-width: 0;
		}
		:where(.guide__spread > .guide__notebook) {
			flex: calc(12 - var(--guide-split)) 1 0;
			min-width: 0;
		}
		:where(.guide--layout-end .guide__picture) {
			order: 1;
		}
	}
</style>
