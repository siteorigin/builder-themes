<script lang="ts" module>
	export type BadgeTone = 'neutral' | 'accent' | 'info' | 'success' | 'warning' | 'danger';
	export type BadgeVariant = 'soft' | 'solid' | 'outline';
	export type BadgeSize = 'sm' | 'md';
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** Colour role. Neutral by default; the text, not the colour, carries the meaning. */
		tone?: BadgeTone;
		/** Fill style: a tint, a solid fill, or a hairline outline. */
		variant?: BadgeVariant;
		/** Height and text size: sm is 20 px for tables and dense rows, md is 24 px. */
		size?: BadgeSize;
		/** Show a small dot before the label, in the tone's colour. Ignored when icon is set. */
		dot?: boolean;
		/** Leading decorative icon, sized by the badge; hidden from assistive technology. */
		icon?: Snippet;
		/** Extra classes on the badge, for margins or a tighter max-width. */
		class?: string;
		/** The label: one or two words. Long labels truncate rather than wrap. */
		children: Snippet;
	}

	let {
		tone = 'neutral',
		variant = 'soft',
		size = 'md',
		dot = false,
		icon,
		class: className,
		children
	}: Props = $props();

	/*
	 * Each tone is one ink. The tint, the hairline ring and the solid fill are all mixed from it
	 * in the style block, so soft, solid and outline agree on the colour and never change the
	 * box. Complete class names, never interpolated.
	 */
	const TONES: Record<BadgeTone, string> = {
		neutral: 'badge--neutral [--_tone:var(--_ink)] [--_mark:var(--_muted)] [--_on-tone:#ffffff]',
		accent: '[--_tone:var(--_accent)] [--_mark:var(--_accent)] [--_on-tone:var(--_on-accent)]',
		info: '[--_tone:var(--_info)] [--_mark:var(--_info)] [--_on-tone:#ffffff]',
		success: '[--_tone:var(--_success)] [--_mark:var(--_success)] [--_on-tone:#ffffff]',
		warning: '[--_tone:var(--_warning)] [--_mark:var(--_warning)] [--_on-tone:#ffffff]',
		danger: '[--_tone:var(--_danger)] [--_mark:var(--_danger)] [--_on-tone:#ffffff]'
	};

	const VARIANTS: Record<BadgeVariant, { root: string; mark: string }> = {
		soft: {
			root: 'bg-(--_tint) text-(--_tone) inset-ring inset-ring-(--_ring)',
			mark: 'text-(--_mark)'
		},
		solid: { root: 'bg-(--_tone) text-(--_on-tone)', mark: 'text-(--_on-tone)' },
		outline: { root: 'text-(--_tone) inset-ring inset-ring-(--_outline)', mark: 'text-(--_mark)' }
	};

	/*
	 * The label's line box is the badge's full height, so it sits centred and is the one item
	 * aligned by baseline: the badge then shares the label's baseline with the text around it,
	 * whether or not an icon or dot leads. The side with an icon or dot sits closer to the
	 * edge, so the mark does not look indented.
	 */
	const SIZES: Record<BadgeSize, { root: string; bare: string; marked: string; mark: string }> = {
		sm: {
			root: 'h-5 gap-1 rounded-sm text-xs leading-5',
			bare: 'px-1.5',
			marked: 'ps-1 pe-1.5',
			mark: 'size-3'
		},
		md: {
			root: 'h-6 gap-1.5 rounded-md text-[0.8125rem] leading-6',
			bare: 'px-2',
			marked: 'ps-1.5 pe-2',
			mark: 'size-3.5'
		}
	};

	const step = $derived(SIZES[size] ?? SIZES.md);
	const look = $derived(VARIANTS[variant] ?? VARIANTS.soft);
	const marked = $derived(Boolean(icon) || dot);
</script>

<span
	class={[
		'badge inline-flex max-w-full min-w-0 items-center font-medium tracking-normal whitespace-nowrap tabular-nums',
		TONES[tone] ?? TONES.neutral,
		look.root,
		step.root,
		marked ? step.marked : step.bare,
		className
	]}
>
	{#if icon}
		<span
			class={['badge__icon inline-flex shrink-0 items-center justify-center', look.mark, step.mark]}
			aria-hidden="true"
		>
			{@render icon()}
		</span>
	{:else if dot}
		<span
			class={['inline-flex shrink-0 items-center justify-center', look.mark, step.mark]}
			aria-hidden="true"
		>
			<span class="size-1.5 rounded-full bg-current"></span>
		</span>
	{/if}
	<span class="badge__label min-w-0 self-baseline truncate">{@render children()}</span>
</span>

<style>
	/*
	 * Public tokens: set --badge-* on the badge or any ancestor to retone it. Each tone is one
	 * colour; its tint and rings are mixed from it below, so one variable retones all three
	 * variants. The defaults clear 4.5:1 for the label on white, zinc-50 and zinc-100 pages.
	 */
	.badge {
		--_accent: var(--badge-accent, #18181b);
		--_on-accent: var(--badge-on-accent, #ffffff);
		--_ink: var(--badge-ink, #18181b);
		--_muted: var(--badge-muted, #52525b);
		--_hairline: var(--badge-hairline, rgb(0 0 0 / 0.1));
		--_info: var(--badge-info, #0369a1);
		--_success: var(--badge-success, #046c4e);
		--_warning: var(--badge-warning, #9a4a00);
		--_danger: var(--badge-danger, #b91c1c);

		/* Formulas: the soft tint, its ring, and the outline's stronger ring, from one ink. */
		--_tint: color-mix(in srgb, var(--_tone) 8%, transparent);
		--_ring: color-mix(in srgb, var(--_tone) 14%, transparent);
		--_outline: color-mix(in srgb, var(--_tone) 24%, transparent);
	}

	/* The neutral tint is already close to black at 8%, so its ring is the hairline token. */
	.badge--neutral {
		--_ring: var(--_hairline);
	}

	/* Icons passed in as a snippet fill the mark box and follow its colour. */
	.badge__icon :global(:where(svg)) {
		width: 100%;
		height: 100%;
	}
</style>
