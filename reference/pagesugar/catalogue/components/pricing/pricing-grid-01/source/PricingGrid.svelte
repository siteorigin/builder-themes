<script module lang="ts">
	export interface PricingPlan {
		/** Plan name shown as the card heading. */
		label: string;
		/** Display-only price string, e.g. "$12" or "Custom". Never parsed or charged. */
		price: string;
		/** Billing period shown after the price, e.g. "per seat per month". */
		period?: string;
		/** One line on who the plan is for. */
		description?: string;
		/** Included features; an empty list renders no list. */
		features: string[];
		cta: { label: string; href: string };
		/** Lift this plan with the accent hairline, the featured shadow and a filled button. */
		recommended?: boolean;
	}
</script>

<script lang="ts">
	interface Props {
		plans: PricingPlan[];
		title: string;
		description?: string;
		/** Short label set small and uppercase above the title, e.g. "Pricing". */
		eyebrow?: string;
		headingLevel?: 2 | 3 | 4 | 5;
		recommendedLabel?: string;
	}

	let {
		plans,
		title,
		description,
		eyebrow,
		headingLevel = 2,
		recommendedLabel = 'Recommended'
	}: Props = $props();

	const uid = $props.id();
	const sectionHeading = $derived(`h${headingLevel}`);
	const planHeading = $derived(`h${headingLevel + 1}`);

	/*
	 * At most three plans per row. Two or four plans sit in two columns so no row is left with a
	 * single orphan; one plan keeps a single card's width. Three plans stack below lg rather than
	 * leave one card alone on a tablet row; five or more pair up from sm, then run three a row.
	 */
	const columns = $derived(
		plans.length === 1
			? 'max-w-md'
			: plans.length === 2 || plans.length === 4
				? 'max-w-md sm:max-w-4xl sm:grid-cols-2'
				: plans.length === 3
					? 'max-w-md lg:max-w-none lg:grid-cols-3'
					: 'max-w-md sm:max-w-4xl sm:grid-cols-2 lg:max-w-none lg:grid-cols-3'
	);
</script>

<section
	class="pricing-grid px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-32"
	aria-labelledby="{uid}-title"
>
	<div class="mx-auto max-w-6xl">
		<div class="mx-auto max-w-2xl text-center">
			{#if eyebrow}
				<p
					class="pricing-grid__tracked mb-2 text-xs/none font-semibold tracking-[0.06em] text-balance text-(--_muted) uppercase"
				>
					{eyebrow}
				</p>
			{/if}
			<svelte:element
				this={sectionHeading}
				id="{uid}-title"
				class="pricing-grid__tight text-3xl/tight font-semibold tracking-[-0.02em] text-balance break-words text-(--_ink) sm:text-4xl/tight"
			>
				{title}
			</svelte:element>
			{#if description}
				<p
					class="mx-auto mt-4 max-w-xl text-base/relaxed text-pretty text-(--_muted) sm:text-lg/relaxed"
				>
					{description}
				</p>
			{/if}
		</div>

		{#if plans.length > 0}
			<ul class={['mx-auto mt-12 grid grid-cols-1 gap-6 sm:mt-16', columns]} role="list">
				{#each plans as plan, index (index)}
					<!-- Four subgrid rows (header, price, features, action) so prices and buttons line up across a row of cards. -->
					<li
						class={[
							'pricing-grid__plan row-span-4 grid min-w-0 grid-rows-subgrid gap-y-0 rounded-2xl bg-(--_surface) p-6 text-start sm:p-8',
							plan.recommended
								? 'pricing-grid__plan--featured shadow-(--_shadow-featured)'
								: 'ring-1 ring-(--_hairline)'
						]}
					>
						<div class="min-w-0">
							<div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
								<svelte:element
									this={planHeading}
									id="{uid}-plan-{index}"
									class="pricing-grid__tight min-w-0 text-lg/snug font-semibold tracking-[-0.015em] break-words text-(--_ink)"
								>
									{plan.label}
								</svelte:element>
								{#if plan.recommended}
									<p
										class="rounded-full px-2 py-1 text-xs/4 font-medium break-words text-(--_ink) ring-1 ring-(--_hairline) ring-inset"
									>
										{recommendedLabel}
									</p>
								{/if}
							</div>
							{#if plan.description}
								<p class="mt-2 text-sm/relaxed text-pretty break-words text-(--_muted)">
									{plan.description}
								</p>
							{/if}
						</div>

						<p class="mt-6 flex min-w-0 flex-wrap content-start items-baseline gap-x-2 gap-y-1">
							<span
								class="pricing-grid__tight text-5xl/none font-semibold tracking-[-0.03em] break-words text-(--_ink) tabular-nums"
								>{plan.price}</span
							>
							{#if plan.period}
								<span class="min-w-0 text-sm/snug text-pretty break-words text-(--_muted)"
									>{plan.period}</span
								>
							{/if}
						</p>

						<div class="min-w-0">
							{#if plan.features.length > 0}
								<ul class="mt-8 space-y-3 text-sm/relaxed text-(--_muted)" role="list">
									{#each plan.features as feature, featureIndex (featureIndex)}
										<li class="flex gap-3">
											<svg
												class="h-lh w-4 shrink-0 text-(--_accent)"
												viewBox="0 0 16 16"
												fill="none"
												aria-hidden="true"
											>
												<path
													d="M3.5 8.5l3 3 6-7"
													stroke="currentColor"
													stroke-width="1.75"
													stroke-linecap="round"
													stroke-linejoin="round"
												/>
											</svg>
											<span class="min-w-0 break-words">{feature}</span>
										</li>
									{/each}
								</ul>
							{/if}
						</div>

						<a
							href={plan.cta.href}
							aria-describedby="{uid}-plan-{index}"
							class={[
								'pricing-grid__cta mt-8 flex min-h-11 items-center justify-center self-end rounded-lg px-4 py-2 text-center text-sm/5 font-medium break-words focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent)',
								'transition-[color,background-color,box-shadow,translate] duration-150 ease-[cubic-bezier(0.2,0,0,1)] active:translate-y-px active:duration-80 motion-reduce:transition-[color,background-color,box-shadow] motion-reduce:active:translate-y-0',
								plan.recommended
									? 'pricing-grid__cta--primary bg-(--_accent) text-(--_on-accent) hover:bg-(--_primary-hover)'
									: 'pricing-grid__cta--secondary text-(--_ink) ring-1 ring-(--_control-border) ring-inset hover:bg-(--_secondary-hover)'
							]}
						>
							{plan.cta.label}
						</a>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.pricing-grid {
		--_accent: var(--pricing-grid-accent, #18181b);
		--_on-accent: var(--pricing-grid-on-accent, #ffffff);
		--_ink: var(--pricing-grid-ink, #18181b);
		--_muted: var(--pricing-grid-muted, #52525b);
		--_hairline: var(--pricing-grid-hairline, #e4e4e7);
		--_control-border: var(--pricing-grid-control-border, #d4d4d8);
		--_surface: var(--pricing-grid-surface, #ffffff);

		/*
		 * Formulas, read by utilities in the markup. The one elevation: the recommended plan, lit
		 * from above. Its 1px accent hairline is the first layer of the same shadow, so the
		 * elevation never paints over the boundary. Button hover shifts the tone one step towards
		 * the text colour instead of fading the button.
		 */
		--_shadow-featured:
			0 0 0 1px var(--_accent), 0 1px 2px rgb(0 0 0 / 0.05), 0 12px 40px rgb(0 0 0 / 0.08);
		--_primary-hover: color-mix(in oklab, var(--_accent) 86%, var(--_on-accent));
		--_secondary-hover: color-mix(in oklab, var(--_ink) 5%, transparent);
	}

	/*
	 * :lang() has no utility. Arabic-script text is cursive; negative tracking pulls its joins
	 * apart, so it sets at 0.
	 */
	.pricing-grid:is(:lang(ar), :lang(fa), :lang(ur))
		:is(.pricing-grid__tight, .pricing-grid__tracked) {
		letter-spacing: 0;
	}
</style>
