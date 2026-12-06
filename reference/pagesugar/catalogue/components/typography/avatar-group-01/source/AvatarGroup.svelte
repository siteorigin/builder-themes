<script lang="ts" module>
	export type AvatarGroupSize = 'xs' | 'sm' | 'md';

	export interface AvatarGroupPerson {
		/** Full name: the image's alternative text and the source of the initials fallback. */
		name: string;
		/** Image URL. Omitted, or failing to load, the avatar shows the name's initials. */
		src?: string;
		/** Profile URL. Given, the avatar is a link. */
		href?: string;
	}
</script>

<script lang="ts">
	interface Props {
		/** People in display order; the first sits on top of the stack. */
		people: AvatarGroupPerson[];
		/** How many avatars show before the +N bubble. */
		max?: number;
		/** The real total when people is a sample; drives the +N count. Never an estimate. */
		total?: number;
		/** Avatar diameter: xs 24 px, sm 32 px, md 40 px. */
		size?: AvatarGroupSize;
		/** Stack the avatars with a ring in the surface colour, or space them apart. */
		overlap?: boolean;
		/** Accessible name for the list, such as "Project members". */
		label?: string;
		/** Accessible text for the +N bubble. Receives the hidden count. */
		overflowLabel?: (hidden: number) => string;
		/** Optional text beside the group, such as "6 members". */
		caption?: string;
		/** Locale for the +N count. Fixed by default so server and browser agree. */
		locale?: string;
		/** Extra classes on the root, for margins or alignment. */
		class?: string;
	}

	let {
		people,
		max = 4,
		total,
		size = 'sm',
		overlap = true,
		label,
		overflowLabel,
		caption,
		locale = 'en',
		class: className
	}: Props = $props();

	/*
	 * Each size is one box, shared by the avatars and the +N bubble so the row reads as one
	 * object. Overlap is a quarter of the diameter. `touch` grows linked md faces to 44 px on a
	 * coarse pointer. Complete class names, never interpolated.
	 */
	const SIZES: Record<
		AvatarGroupSize,
		{
			box: string;
			bubble: string;
			text: string;
			overlap: string;
			caption: string;
			touch?: { box: string; bubble: string };
		}
	> = {
		xs: {
			box: 'size-6',
			bubble: 'h-6 min-w-6',
			text: 'text-[0.625rem]',
			overlap: '[--_overlap:0.375rem]',
			caption: 'text-xs leading-4'
		},
		sm: {
			box: 'size-8',
			bubble: 'h-8 min-w-8',
			text: 'text-xs',
			overlap: '[--_overlap:0.5rem]',
			caption: 'text-sm leading-5'
		},
		md: {
			box: 'size-10',
			bubble: 'h-10 min-w-10',
			text: 'text-sm',
			overlap: '[--_overlap:0.625rem]',
			caption: 'text-sm leading-5',
			touch: {
				box: 'pointer-coarse:size-11',
				bubble: 'pointer-coarse:h-11 pointer-coarse:min-w-11'
			}
		}
	};

	const step = $derived(SIZES[size] ?? SIZES.sm);
	const touch = $derived(people.some((person) => person.href) ? step.touch : undefined);
	const limit = $derived(Math.max(1, Math.floor(Number.isFinite(max) ? max : 4)));
	const shown = $derived(people.slice(0, limit));
	const count = $derived(
		Math.max(people.length, Number.isFinite(total) ? Math.floor(total as number) : 0)
	);
	const hidden = $derived(count - shown.length);
	const format = $derived(new Intl.NumberFormat(locale));
	const hiddenText = $derived(format.format(hidden));
	const hiddenLabel = $derived(overflowLabel ? overflowLabel(hidden) : `${hiddenText} more`);

	/* Images that failed to load fall back to initials; this is the only client-side work. */
	let failed = $state<string[]>([]);
	const markFailed = (src: string) => {
		if (!failed.includes(src)) failed = [...failed, src];
	};

	/** First letter of the first and last word, read as whole characters, not code units. */
	const initials = (name: string) => {
		const words = name.trim().split(/\s+/).filter(Boolean);
		const first = Array.from(words[0] ?? '')[0] ?? '';
		const last = words.length > 1 ? (Array.from(words[words.length - 1])[0] ?? '') : '';
		return (first + last).toLocaleUpperCase(locale);
	};

	const face = $derived([
		'avatar-group__face relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-(--_fill) font-medium text-(--_muted) select-none',
		step.box,
		touch?.box,
		step.text,
		overlap && 'shadow-(--_cut)'
	]);
</script>

{#snippet avatar(person: AvatarGroupPerson)}
	<span class={face}>
		{#if person.src && !failed.includes(person.src)}
			<img
				class="size-full object-cover"
				src={person.src}
				alt={person.name}
				loading="lazy"
				decoding="async"
				onerror={() => markFailed(person.src!)}
			/>
		{:else}
			<span class="ps-(--_shift)" role="img" aria-label={person.name}>
				<span aria-hidden="true">{initials(person.name)}</span>
			</span>
		{/if}
		<!-- A hairline drawn over the face, so a pale photo keeps its edge on a pale page; it
			darkens on hover when the face is a link. -->
		<span
			class="pointer-events-none absolute inset-0 rounded-full inset-ring inset-ring-(--_hairline) transition-[box-shadow] duration-150 ease-(--_ease) group-hover/avatar:inset-ring-(--_edge) motion-reduce:transition-none"
			aria-hidden="true"
		></span>
	</span>
{/snippet}

{#if shown.length > 0}
	<div
		class={[
			'avatar-group inline-flex max-w-full flex-wrap items-center gap-x-3 gap-y-2',
			className
		]}
		style:--_top={shown.length + 2}
	>
		<!-- role="list" keeps list semantics in Safari, which drops them from a ul with no markers. -->
		<ul
			role="list"
			class={[
				'isolate flex items-center',
				overlap ? ['shrink-0', step.overlap] : 'min-w-0 flex-wrap gap-1'
			]}
			aria-label={label}
		>
			{#each shown as person, index (index)}
				<li
					class={[
						'avatar-group__item relative z-(--_z) flex',
						overlap && 'not-first:-ms-(--_overlap) not-first:[--_shift:var(--_overlap)]'
					]}
					style:--_z={shown.length - index + 1}
				>
					{#if person.href}
						<a
							class="avatar-group__link group/avatar flex rounded-full outline-offset-2 outline-(--_accent) transition-[scale] duration-[80ms] ease-(--_ease) focus-visible:outline-2 active:scale-[.96] motion-reduce:transition-none motion-reduce:active:scale-100"
							href={person.href}
						>
							{@render avatar(person)}
						</a>
					{:else}
						{@render avatar(person)}
					{/if}
				</li>
			{/each}
			{#if hidden > 0}
				<li
					class={[
						'avatar-group__item relative z-(--_z) flex',
						overlap && 'not-first:-ms-(--_overlap) not-first:[--_shift:var(--_overlap)]'
					]}
					style:--_z={1}
				>
					<span
						class={[
							'avatar-group__count inline-flex shrink-0 items-center justify-center rounded-full bg-(--_ring) px-2 font-medium text-(--_ink) tabular-nums inset-ring inset-ring-(--_rule)',
							step.bubble,
							touch?.bubble,
							step.text,
							overlap && 'shadow-(--_cut)'
						]}
					>
						<span class="ps-(--_shift)" aria-hidden="true"
							><span dir="ltr">+{hiddenText}</span></span
						>
						<span class="sr-only">{hiddenLabel}</span>
					</span>
				</li>
			{/if}
		</ul>
		{#if caption}
			<p class={['min-w-0 text-pretty text-(--_muted) tabular-nums', step.caption]}>{caption}</p>
		{/if}
	</div>
{/if}

<style>
	/*
	 * Public tokens: set --avatar-group-* on the group or any ancestor. --avatar-group-ring must
	 * match the surface behind the group, because the ring is what cuts each face from the one
	 * beneath it. On a dark or tinted surface, set it to that surface.
	 */
	.avatar-group {
		--_accent: var(--avatar-group-accent, #18181b);
		--_ink: var(--avatar-group-ink, #18181b);
		--_muted: var(--avatar-group-muted, #52525b);
		--_hairline: var(--avatar-group-hairline, rgb(0 0 0 / 0.08));
		--_fill: var(--avatar-group-fill, #f4f4f5);
		--_ring: var(--avatar-group-ring, #ffffff);

		/*
		 * Formulas: the two-pixel cut in the surface colour, a linked face's hover edge, the +N
		 * pill's outline (it sits on the surface, so it reads as a count, not a face), and the
		 * state-change curve. --_shift moves a covered face's letters toward its visible part.
		 */
		--_cut: 0 0 0 2px var(--_ring);
		--_edge: color-mix(in srgb, var(--_ink) 40%, transparent);
		--_rule: color-mix(in srgb, var(--_ink) 16%, transparent);
		--_shift: 0px;
		--_ease: cubic-bezier(0.2, 0, 0, 1);
	}

	/*
	 * Relations between items: each face's z-index comes from --_z (first on top), and a hovered
	 * or focused face rises above every neighbour so the whole face and its focus ring show.
	 */
	@media (hover: hover) {
		.avatar-group__item:has(> .avatar-group__link:hover) {
			z-index: var(--_top);
			--_shift: 0px;
		}
	}

	.avatar-group__item:has(> .avatar-group__link:focus-visible) {
		z-index: calc(var(--_top) + 1);
		--_shift: 0px;
	}
</style>
