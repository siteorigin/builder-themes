<script>
	/** Visit, plain. Location and a slot for the entrance, then hours, exceptions and a link. */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Visit us',
		headingLevel = 'h2',
		lead = '',
		address = 'Your street address',
		directionsLabel = '',
		directionsLink = null,
		access = '',
		hoursHeading = 'Opening hours',
		hours,
		notice = '',
		actionLabel = '',
		actionLink = null,
		density = 'regular',
		variant_tone = 'default',
		variant_layout = 'default',
		slot_location = undefined,
		so_editing = false,
		so_text,
		so_o = undefined,
		so_oi,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const directions = $derived(has(directionsLabel) && (has(directionsLink) || so_editing));
	const booking = $derived(has(actionLabel) && (has(actionLink) || so_editing));
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
</script>

<section
	class={['visit', 'so-section', `visit--tone-${variant_tone}`, `visit--layout-${variant_layout}`, `visit--density-${density}`, so_editing && 'visit--editing', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['visit__inner', so_o?.container]}>
		{#if hasIntro || has(address) || has(access) || directions || slot_location || so_editing}
			<div class={['visit__place', so_o?.place]}>
				{#if hasIntro}
					<div class={['visit__intro', so_o?.intro]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="visit__eyebrow">{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['visit__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['visit__lead', so_o?.lead]}>{lead}</p>{/if}
					</div>
				{/if}
				{#if has(address) || directions}
					<div class="visit__where">
						{#if has(address)}<p class={['visit__address', so_o?.address]} data-so-text={so_text?.('address')}>{address}</p>{/if}
						{#if directions}
							<SoLink link={directionsLink} appearance="text" class={['visit__directions', so_o?.directions]} data-so-text={so_text?.('directionsLabel')}>{directionsLabel}</SoLink>
						{/if}
					</div>
				{/if}
				{#if has(access)}<p class={['visit__access', so_o?.access]} data-so-text={so_text?.('access')}>{access}</p>{/if}
				{#if slot_location || so_editing}
					<div class="visit__location">
						{@render slot_location?.()}
					</div>
				{/if}
			</div>
		{/if}
		{#if has(hours) || has(notice) || booking}
			<div class={['visit__schedule', so_o?.schedule]}>
				{#if has(hours)}
					<div class="visit__hours">
						{#if has(hoursHeading)}
							{#if has(heading)}
								<svelte:element this={itemHeading} class={['visit__title', so_o?.hoursHeading]} data-so-text={so_text?.('hoursHeading')}>{hoursHeading}</svelte:element>
							{:else}
								<svelte:element this={headingLevel} class={['visit__title', so_o?.hoursHeading]} data-so-text={so_text?.('hoursHeading')}>{hoursHeading}</svelte:element>
							{/if}
						{/if}
						<ul class="visit__ledger">
							{#each hours as item (item.id)}
								{#if has(item.day) || has(item.time) || has(item.note)}
									<li class={['visit__row', so_o?.row, so_oi?.[item.id]?.row]}>
										{#if has(item.day)}<p class={['visit__day', so_o?.day, so_oi?.[item.id]?.day]} data-so-text={so_text?.('hours.day', item.id)}>{item.day}</p>{/if}
										{#if has(item.time)}<p class={['visit__time', so_o?.time, so_oi?.[item.id]?.time]} data-so-text={so_text?.('hours.time', item.id)}>{item.time}</p>{/if}
										{#if has(item.note)}<p class={['visit__note', so_o?.note, so_oi?.[item.id]?.note]} data-so-text={so_text?.('hours.note', item.id)}>{item.note}</p>{/if}
									</li>
								{/if}
							{/each}
						</ul>
					</div>
				{/if}
				{#if has(notice)}<p class={['visit__notice', so_o?.notice]} data-so-text={so_text?.('notice')}>{notice}</p>{/if}
				{#if booking}
					<SoLink link={actionLink} appearance="primary" class={['visit__action', so_o?.action]} data-so-text={so_text?.('actionLabel')}>{actionLabel}</SoLink>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	:where(.visit--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.visit--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.visit--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	:where(.visit__inner) {
		--visit-split: 6;
	}
	@media (min-width: 768px) {
		:where(.visit--layout-default .visit__inner, .visit--layout-hours-first .visit__inner) {
			display: flex;
		}
		:where(.visit__inner > .visit__place) {
			flex: var(--visit-split) 1 0;
			min-width: 0;
		}
		:where(.visit__inner > .visit__schedule) {
			flex: calc(12 - var(--visit-split)) 1 0;
			min-width: 0;
		}
		:where(.visit--layout-hours-first .visit__place) {
			order: 1;
		}
	}
</style>
