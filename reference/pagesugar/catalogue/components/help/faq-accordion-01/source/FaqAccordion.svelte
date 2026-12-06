<script module lang="ts">
	export interface FaqItem {
		question: string;
		/** Plain text answer. Line breaks are preserved. */
		answer: string;
	}
</script>

<script lang="ts">
	interface Props {
		items: FaqItem[];
		title: string;
		/** Short uppercase label above the title. */
		eyebrow?: string;
		description?: string;
		headingLevel?: 2 | 3 | 4 | 5;
		multiple?: boolean;
		defaultOpen?: number[];
	}

	let {
		items,
		title,
		eyebrow,
		description,
		headingLevel = 2,
		multiple = false,
		defaultOpen = []
	}: Props = $props();

	const uid = $props.id();
	const sectionHeading = $derived(`h${headingLevel}`);
	const itemHeading = $derived(`h${headingLevel + 1}`);

	/*
	 * Find-in-page can reveal a closed answer before this component hydrates, when no
	 * beforematch handler exists yet: the browser removes hidden and that event is gone.
	 * Hydration would hide the panel again, so read the server markup first. On the server
	 * and on a fresh mount there is nothing to read, and this returns nothing.
	 */
	function revealedBeforeHydration(): number[] {
		if (typeof document === 'undefined') return [];
		return items.flatMap((_, index) => {
			const panel = document.getElementById(`${uid}-panel-${index}`);
			return panel && !panel.hasAttribute('hidden') && !defaultOpen.includes(index) ? [index] : [];
		});
	}

	/** Valid, unique indexes only; single mode keeps one, preferring a revealed answer. */
	function initialOpen(): number[] {
		const valid = defaultOpen.filter((i) => Number.isInteger(i) && i >= 0 && i < items.length);
		const revealed = revealedBeforeHydration();
		return multiple ? [...new Set([...valid, ...revealed])] : [...revealed, ...valid].slice(0, 1);
	}

	let open = $state<number[]>(initialOpen());
	const triggers: HTMLButtonElement[] = [];

	function setOpen(index: number, expanded: boolean) {
		if (expanded === open.includes(index)) return;
		if (!expanded) open = open.filter((i) => i !== index);
		else open = multiple ? [...open, index] : [index];
	}

	/** Up, Down, Home and End move between questions, per the APG accordion pattern. */
	function onTriggerKeydown(event: KeyboardEvent, index: number) {
		if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
			return;
		const last = items.length - 1;
		let next: number;
		if (event.key === 'ArrowDown') next = index === last ? 0 : index + 1;
		else if (event.key === 'ArrowUp') next = index === 0 ? last : index - 1;
		else if (event.key === 'Home') next = 0;
		else if (event.key === 'End') next = last;
		else return;
		event.preventDefault();
		triggers[next]?.focus();
	}
</script>

<section
	class="faq-accordion px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-32"
	aria-labelledby="{uid}-title"
>
	<div
		class="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16"
	>
		<!-- With no questions the introduction is the whole section, so it spans both columns. -->
		<div class={items.length === 0 ? 'lg:col-span-2' : undefined}>
			{#if eyebrow}
				<p
					class="mb-2 text-xs leading-none font-medium tracking-[0.06em] text-balance wrap-anywhere text-(--_muted) uppercase rtl:tracking-normal"
				>
					{eyebrow}
				</p>
			{/if}
			<svelte:element
				this={sectionHeading}
				id="{uid}-title"
				class="text-3xl leading-[1.15] font-semibold tracking-[-0.02em] text-balance wrap-anywhere text-(--_ink) rtl:tracking-normal"
			>
				{title}
			</svelte:element>
			{#if description}
				<p class="mt-4 max-w-md text-base leading-[1.6] text-pretty wrap-anywhere text-(--_muted)">
					{description}
				</p>
			{/if}
		</div>

		{#if items.length > 0}
			<div class="divide-y divide-(--_hairline) border-y border-(--_hairline)">
				{#each items as item, index (index)}
					{@const expanded = open.includes(index)}
					<div>
						<svelte:element this={itemHeading} class="m-0">
							<button
								bind:this={triggers[index]}
								type="button"
								id="{uid}-trigger-{index}"
								aria-expanded={expanded}
								aria-controls="{uid}-panel-{index}"
								onclick={() => setOpen(index, !expanded)}
								onkeydown={(event) => onTriggerKeydown(event, index)}
								class={[
									'faq-accordion__trigger group flex w-full items-start justify-between gap-6 rounded pt-5 text-start text-lg leading-[1.3] font-medium tracking-[-0.015em] text-(--_ink) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) rtl:tracking-normal',
									expanded ? 'pb-2' : 'pb-5'
								]}
							>
								<span class="min-w-0 wrap-anywhere">{item.question}</span>
								<span
									class="faq-accordion__glyph flex h-[1.3em] shrink-0 items-center transition-[translate] duration-80 ease-(--_ease) group-active:translate-y-px motion-reduce:transition-none motion-reduce:group-active:translate-y-0"
									aria-hidden="true"
								>
									<svg
										class="faq-accordion__chevron size-5 text-(--_muted)"
										viewBox="0 0 20 20"
										fill="none"
									>
										<path
											d="M5 7.5l5 5 5-5"
											stroke="currentColor"
											stroke-width="1.5"
											stroke-linecap="round"
											stroke-linejoin="round"
										/>
									</svg>
								</span>
							</button>
						</svelte:element>
						<!-- until-found keeps closed answers searchable with find-in-page; browsers
						     without it treat the value as plain hidden. -->
						<div
							id="{uid}-panel-{index}"
							hidden={expanded ? undefined : 'until-found'}
							onbeforematch={() => setOpen(index, true)}
						>
							<div class="pe-11 pb-5">
								<p
									class="max-w-md text-base leading-[1.6] text-pretty wrap-anywhere whitespace-pre-line text-(--_muted) rtl:max-w-sm"
								>
									{item.answer}
								</p>
							</div>
						</div>
					</div>
				{/each}
			</div>
		{/if}
	</div>
</section>

<style>
	.faq-accordion {
		--_accent: var(--faq-accordion-accent, #09090b);
		--_ink: var(--faq-accordion-ink, #09090b);
		--_muted: var(--faq-accordion-muted, #52525b);
		--_hairline: var(--faq-accordion-hairline, rgb(0 0 0 / 0.1));
		/* The state-change curve, read by the glyph's press utilities and the chevron below. */
		--_ease: cubic-bezier(0.2, 0, 0, 1);
	}

	/*
	 * The chevron's states are CSS because each transitions on its own clock: closing uses the
	 * exit curve at 160 ms, opening the enter curve at 220 ms, colour 150 ms either way. Its hover
	 * and open colours live here with those transitions; open wins over hover.
	 */
	.faq-accordion__chevron {
		transition:
			transform 160ms cubic-bezier(0.4, 0, 1, 1),
			color 150ms var(--_ease);
	}
	@media (hover: hover) {
		.faq-accordion__trigger:hover .faq-accordion__chevron {
			color: var(--_ink);
		}
	}
	.faq-accordion__trigger[aria-expanded='true'] .faq-accordion__chevron {
		color: var(--_accent);
		transform: rotate(180deg);
		transition:
			transform 220ms cubic-bezier(0.16, 1, 0.3, 1),
			color 150ms var(--_ease);
	}

	@media (prefers-reduced-motion: reduce) {
		.faq-accordion__chevron,
		.faq-accordion__trigger[aria-expanded='true'] .faq-accordion__chevron {
			transition: color 150ms var(--_ease);
		}
	}
</style>
