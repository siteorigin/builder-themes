<script module lang="ts">
	import type { Snippet } from 'svelte';

	export interface ProcessStep {
		/** Short step name, best led by a verb: "Import your roadmap". */
		title: string;
		/** One or two sentences on what happens in this step. */
		description?: string;
		/** A 16 px inline SVG drawn with currentColor, shown in the marker when numbering is "icons". */
		icon?: Snippet;
	}

	export interface ProcessStepsAction {
		label: string;
		href: string;
	}
</script>

<script lang="ts">
	interface Props {
		/** Steps in order. More than five are always laid out as a vertical list. */
		steps: ProcessStep[];
		/** Short label set small and uppercase above the title, e.g. "How it works". */
		eyebrow?: string;
		/** Section heading. */
		title?: string;
		/** One or two sentences under the title. */
		description?: string;
		/** "auto" runs the steps in a row from 1024 px; "vertical" keeps them in a column. */
		orientation?: 'auto' | 'vertical';
		/** What the markers show: the step's number, or its icon (falling back to the number). */
		numbering?: 'numbers' | 'icons';
		/** Level of the section heading; step titles use the next level down. */
		headingLevel?: 2 | 3;
		/** Optional closing link after the steps, styled as the section's one primary button. */
		action?: ProcessStepsAction;
	}

	let {
		steps,
		eyebrow,
		title,
		description,
		orientation = 'auto',
		numbering = 'numbers',
		headingLevel = 2,
		action
	}: Props = $props();

	const uid = $props.id();
	const sectionHeading = $derived(`h${headingLevel}`);
	const stepHeading = $derived(`h${headingLevel + 1}`);
	const hasIntro = $derived(Boolean(eyebrow || title || description));

	/*
	 * A row holds two to five steps. One step, six or more, or orientation "vertical" keep the
	 * column at every width; below 1024 px every layout is the column.
	 */
	const row = $derived(orientation === 'auto' && steps.length >= 2 && steps.length <= 5);
	const rowClass = $derived(
		steps.length === 2
			? 'lg:grid-cols-2'
			: steps.length === 3
				? 'lg:grid-cols-3'
				: steps.length === 4
					? 'lg:grid-cols-4'
					: 'lg:grid-cols-5'
	);
	/* A column with an introduction sits beside it from 1024 px, so the list never strands on the left. */
	const split = $derived(!row && hasIntro && steps.length > 0);
</script>

<section
	class="process-steps px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-32"
	aria-labelledby={title ? `${uid}-title` : undefined}
>
	<div
		class={[
			'mx-auto max-w-6xl',
			split &&
				'lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:grid-rows-[auto_1fr] lg:gap-x-16'
		]}
	>
		{#if hasIntro}
			<div class="max-w-2xl text-start">
				{#if eyebrow}
					<p
						class="text-xs leading-none font-medium tracking-[0.06em] text-balance text-(--_subtle) uppercase rtl:tracking-normal"
					>
						{eyebrow}
					</p>
				{/if}
				{#if title}
					<svelte:element
						this={sectionHeading}
						id="{uid}-title"
						class={[
							'text-3xl leading-[1.15] font-semibold tracking-tight text-balance break-words text-(--_ink) sm:text-4xl rtl:tracking-normal',
							eyebrow && 'mt-2'
						]}
					>
						{title}
					</svelte:element>
				{/if}
				{#if description}
					<p
						class={[
							'max-w-xl text-base leading-6 text-pretty break-words text-(--_muted) sm:text-lg sm:leading-7',
							(eyebrow || title) && 'mt-4'
						]}
					>
						{description}
					</p>
				{/if}
			</div>
		{/if}

		{#if steps.length > 0}
			<!-- role="list" keeps list semantics in Safari, which drops them from a list with no markers. -->
			<ol
				role="list"
				class={[
					'grid grid-cols-1',
					row && ['process-steps__row', rowClass],
					split && 'lg:row-span-2',
					hasIntro && (split ? 'mt-12 sm:mt-16 lg:mt-0' : 'mt-12 sm:mt-16')
				]}
			>
				{#each steps as step, index (index)}
					<li
						class={[
							'process-steps__step relative grid min-w-0 grid-cols-[2rem_minmax(0,1fr)] gap-x-4 pb-8 last:pb-0',
							// Three shared rows from 1024 px (marker, title, description), so descriptions start on one line
							// however many lines each title takes.
							row && 'lg:row-span-3 lg:grid-cols-1 lg:grid-rows-subgrid lg:gap-x-0 lg:pe-8 lg:pb-0'
						]}
					>
						<!-- The marker repeats the list's own numbering, so it is hidden from assistive technology. -->
						<span
							class="process-steps__marker flex size-8 items-center justify-center rounded-full text-sm leading-none font-medium text-(--_accent) tabular-nums ring-1 ring-(--_hairline) ring-inset"
							aria-hidden="true"
						>
							{#if numbering === 'icons' && step.icon}
								{@render step.icon()}
							{:else}
								{index + 1}
							{/if}
						</span>
						<div class={['min-w-0', row && 'lg:row-span-2 lg:grid lg:grid-rows-subgrid']}>
							<svelte:element
								this={stepHeading}
								class={[
									'mt-1 text-lg leading-6 font-semibold tracking-[-0.015em] text-balance break-words text-(--_ink) rtl:tracking-normal',
									row && 'lg:mt-6'
								]}
							>
								{step.title}
							</svelte:element>
							{#if step.description}
								<p
									class="mt-2 max-w-[30em] text-base leading-6 text-pretty break-words text-(--_muted)"
								>
									{step.description}
								</p>
							{/if}
						</div>
					</li>
				{/each}
			</ol>
		{/if}

		{#if action}
			<a
				href={action.href}
				class={[
					'process-steps__action inline-flex min-h-11 max-w-full items-center rounded-lg bg-(--_accent) px-4 py-2 text-sm leading-5 font-medium break-words text-(--_on-accent) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent)',
					steps.length > 0 ? 'mt-12 sm:mt-16' : hasIntro && 'mt-8',
					split && 'lg:mt-8 lg:self-start lg:justify-self-start'
				]}
			>
				<span class="min-w-0 [overflow-wrap:anywhere]"
					>{action.label}&#8288;<svg
						class="process-steps__arrow ms-2 inline-block size-4 align-[-0.1875rem] rtl:-scale-x-100"
						viewBox="0 0 16 16"
						fill="none"
						aria-hidden="true"
						><path
							d="M3 8h9.5M8.5 4l4 4-4 4"
							stroke="currentColor"
							stroke-width="1.75"
							stroke-linecap="round"
							stroke-linejoin="round"
						/></svg
					></span
				>
			</a>
		{/if}
	</div>
</section>

<style>
	/* Public tokens: set --process-steps-* on this section or any ancestor to retone it. */
	.process-steps {
		--_accent: var(--process-steps-accent, #18181b);
		--_on-accent: var(--process-steps-on-accent, #ffffff);
		--_ink: var(--process-steps-ink, #18181b);
		--_muted: var(--process-steps-muted, #52525b);
		/* The third text tone, for the eyebrow only: context set quieter than the copy it introduces. */
		--_subtle: var(--process-steps-subtle, #71717a);
		--_hairline: var(--process-steps-hairline, rgb(0 0 0 / 0.12));
	}

	.process-steps__marker :global(svg) {
		width: 1rem;
		height: 1rem;
	}

	/*
	 * The rule that runs through the steps: a one-pixel line from each marker to the next, stopping
	 * 12 px short of both. In the column it runs down the markers' centre line; in the row it runs
	 * along it. Logical insets, so it follows the reading direction under dir="rtl".
	 */
	.process-steps__step:not(:last-child)::after {
		content: '';
		position: absolute;
		inset-inline-start: calc(1rem - 0.5px);
		inset-block: 2.75rem 0.75rem;
		width: 1px;
		background: var(--_hairline);
		pointer-events: none;
	}
	@media (min-width: 64rem) {
		.process-steps__row > .process-steps__step:not(:last-child)::after {
			inset-inline: 2.75rem 0.75rem;
			inset-block: calc(1rem - 0.5px) auto;
			width: auto;
			height: 1px;
		}
	}

	/*
	 * The action keeps its transition, hover, press and reduced-motion values together here: the
	 * hover fill is a color-mix() formula and the arrow moves with the link's hover.
	 */
	.process-steps__action {
		transition-property: background-color, transform;
		transition-duration: 150ms;
		transition-timing-function: cubic-bezier(0.2, 0, 0, 1);
	}
	.process-steps__arrow {
		transition: translate 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	@media (hover: hover) {
		/* Hover shifts the fill one step towards the label colour instead of fading the button. */
		.process-steps__action:hover {
			background-color: color-mix(in oklab, var(--_accent) 86%, var(--_on-accent));
		}
		.process-steps__action:hover .process-steps__arrow {
			translate: 2px 0;
		}
		.process-steps__action:hover .process-steps__arrow:dir(rtl) {
			translate: -2px 0;
		}
	}
	.process-steps__action:active {
		transform: translateY(1px);
		transition-duration: 80ms;
	}

	@media (prefers-reduced-motion: reduce) {
		.process-steps__action:active {
			transform: none;
		}
	}
	@media (hover: hover) and (prefers-reduced-motion: reduce) {
		.process-steps__action:hover .process-steps__arrow,
		.process-steps__action:hover .process-steps__arrow:dir(rtl) {
			translate: none;
		}
	}
</style>
