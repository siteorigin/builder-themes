<script module lang="ts">
	/** Surface tone. Info, success and warning carry meaning; accent follows your brand colour. */
	export type InsetPanelTone = 'neutral' | 'info' | 'success' | 'warning' | 'accent';
	/** Internal spacing of 12, 16 or 24 px. The type steps with it. */
	export type InsetPanelPadding = 'sm' | 'md' | 'lg';
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** Body content: paragraphs, lists, links, a figure. */
		children?: Snippet;
		/** Surface tone. Put the meaning in words too, such as "Note:" or "Warning:" in the title. */
		tone?: InsetPanelTone;
		/** Panel title, set above the body. */
		title?: string;
		/** Heading level for the title, or null for a plain paragraph that stays out of the outline. */
		titleLevel?: 2 | 3 | 4 | null;
		/** Decorative icon, hung in the start gutter level with the first line. */
		icon?: Snippet;
		/** Root element. Use aside for tangential content; aside and section are named by the title. */
		as?: 'div' | 'aside' | 'section';
		padding?: InsetPanelPadding;
	}

	let {
		children,
		tone = 'neutral',
		title,
		titleLevel = null,
		icon,
		as = 'div',
		padding = 'md'
	}: Props = $props();

	const uid = $props.id();
	const titleId = `${uid}-title`;

	/* A landmark is named only when it is one and there is a title to name it with. */
	const labelledBy = $derived(title && as !== 'div' ? titleId : undefined);
	const titleTag = $derived(titleLevel ? `h${titleLevel}` : 'p');

	const tones: Record<InsetPanelTone, string> = {
		neutral: 'inset-panel--neutral',
		info: 'inset-panel--info',
		success: 'inset-panel--success',
		warning: 'inset-panel--warning',
		accent: 'inset-panel--accent'
	};
	const paddings: Record<InsetPanelPadding, string> = {
		sm: 'inset-panel--sm p-3',
		md: 'inset-panel--md p-4',
		lg: 'inset-panel--lg p-6'
	};
</script>

<svelte:element
	this={as}
	class={[
		'inset-panel grid min-w-0 grid-cols-[auto_minmax(0,1fr)] rounded-(--_radius) bg-(--_fill) text-start text-(length:--_body-size)/(--_lh) text-(--_muted) forced-colors:outline-1 forced-colors:outline-[CanvasText] forced-colors:outline-solid',
		tones[tone],
		paddings[padding],
		icon ? 'gap-x-3' : 'gap-x-4'
	]}
	aria-labelledby={labelledBy}
>
	<!--
		Forced colours drop the fill, so the root gains a system outline there.
		The start gutter: the icon sits in a box one line tall, level with the first line, and the
		rail runs on from it to the last line. Both are logical, so they move to the right in RTL.
		The rail stays inside the padding on purpose: an inset rule, not a strip on the panel's edge.
		It is positioned rather than stacked, so it never adds height: a one-line panel stays centred.
	-->
	<div
		class={['inset-panel__gutter relative flex flex-col items-center', !icon && 'w-px']}
		aria-hidden="true"
	>
		{#if icon}
			<span
				class="inset-panel__icon flex h-(--_lh) w-(--_icon) shrink-0 items-center justify-center text-(--_tone)"
			>
				{@render icon()}
			</span>
		{/if}
		<span
			class={[
				'inset-panel__rail absolute bottom-(--_rail-inset) w-px rounded-full bg-(--_rail) forced-colors:bg-[CanvasText] forced-colors:forced-color-adjust-none',
				icon
					? 'top-(--_rail-icon-inset)'
					: title
						? 'top-(--_rail-title-inset)'
						: 'top-(--_rail-inset)'
			]}
		></span>
	</div>

	<div class="inset-panel__content min-w-0 break-words">
		{#if title}
			<svelte:element
				this={titleTag}
				id={titleId}
				class="inset-panel__title text-(length:--_title-size)/(--_lh) font-semibold tracking-[-0.011em] text-balance text-(--_ink)"
			>
				{title}
			</svelte:element>
		{/if}
		{#if children}
			<div class={['inset-panel__body text-pretty *:not-first:mt-3', title && 'mt-2']}>
				{@render children()}
			</div>
		{/if}
	</div>
</svelte:element>

<style>
	/* Public tokens: set --inset-panel-* on the panel or any ancestor to retone it. */
	.inset-panel {
		--_accent: var(--inset-panel-accent, #18181b);
		--_ink: var(--inset-panel-ink, #18181b);
		--_muted: var(--inset-panel-muted, #52525b);
		--_surface: var(--inset-panel-surface, #ffffff);
		--_info: var(--inset-panel-info, #0369a1);
		--_success: var(--inset-panel-success, #15803d);
		--_warning: var(--inset-panel-warning, #b45309);
		--_radius: var(--inset-panel-radius, 12px);

		/* Formulas, read by utilities in the markup. Each tone sets --_tone and --_fill below. */
		--_rail: color-mix(in oklab, var(--_tone) 45%, transparent);
		/*
		 * The rail starts at the first line's cap height and ends on the last baseline. 1cap is the
		 * body's; beside a title it is scaled up to the title's size.
		 */
		--_rail-inset: calc((var(--_lh) - 1cap) / 2);
		--_rail-title-inset: calc((var(--_lh) - 1cap * var(--_title-scale)) / 2);
		/* Under an icon it starts 4 px below the icon's line box; with no second line it has no length. */
		--_rail-icon-inset: calc(var(--_lh) + 0.25rem);
	}

	/*
	 * Tones. Neutral and accent keep the neutral fill: the accent marks the rail and icon, never the
	 * surface (DESIGN §3.2). Meaning tones mix a few percent of their colour into the page surface.
	 */
	.inset-panel--neutral {
		--_tone: var(--_muted);
		--_fill: color-mix(in oklab, var(--_ink) 4%, var(--_surface));
	}
	.inset-panel--accent {
		--_tone: var(--_accent);
		--_fill: color-mix(in oklab, var(--_ink) 4%, var(--_surface));
	}
	.inset-panel--info {
		--_tone: var(--_info);
		--_fill: color-mix(in oklab, var(--_info) 6%, var(--_surface));
	}
	.inset-panel--success {
		--_tone: var(--_success);
		--_fill: color-mix(in oklab, var(--_success) 6%, var(--_surface));
	}
	.inset-panel--warning {
		--_tone: var(--_warning);
		--_fill: color-mix(in oklab, var(--_warning) 7%, var(--_surface));
	}

	/* Padding presets step the type and the one-line box the icon and rail measure from. */
	.inset-panel--sm {
		--_title-scale: 1;
		--_title-size: 0.875rem;
		--_body-size: 0.875rem;
		--_lh: 1.25rem;
		--_icon: 1rem;
	}
	.inset-panel--md {
		--_title-scale: 1.142857;
		--_title-size: 1rem;
		--_body-size: 0.875rem;
		--_lh: 1.375rem;
		--_icon: 1rem;
	}
	.inset-panel--lg {
		--_title-scale: 1.125;
		--_title-size: 1.125rem;
		--_body-size: 1rem;
		--_lh: 1.5rem;
		--_icon: 1.25rem;
	}

	/* Whatever the icon snippet renders fills the box at the preset size: content the panel does not render. */
	.inset-panel__icon > :global(svg) {
		width: var(--_icon);
		height: var(--_icon);
	}
	/*
	 * A 16-unit icon drawn at 20 px would thicken its 1.75 stroke to 2.2 px. At lg it is set back to
	 * 1.5 px (DESIGN §3.7); a stroke-width you put on the paths themselves still wins.
	 */
	.inset-panel--lg .inset-panel__icon > :global(svg) {
		stroke-width: 1.2;
	}

	/*
	 * Defaults for the body markup you pass in. They sit in the components layer, so any Tailwind
	 * utility you put on your own markup wins over them.
	 */
	@layer components {
		.inset-panel__body :global(:where(p, ul, ol, figure, blockquote)) {
			margin-block: 0;
		}
		.inset-panel__body :global(:where(ul, ol)) {
			padding-inline-start: 1.25em;
		}
		.inset-panel__body :global(:where(ul)) {
			list-style-type: disc;
		}
		.inset-panel__body :global(:where(ol)) {
			list-style-type: decimal;
		}
		.inset-panel__body :global(:where(li + li)) {
			margin-block-start: 0.25rem;
		}
		.inset-panel__body :global(:where(li)::marker) {
			color: var(--_tone);
		}
		.inset-panel__body :global(:where(ol > li)::marker) {
			font-variant-numeric: tabular-nums;
		}
		.inset-panel__body :global(:where(strong, b)) {
			font-weight: 600;
			color: var(--_ink);
		}
		/* Links inside the panel are prose, so they keep an underline at rest. */
		.inset-panel__body :global(:where(a)) {
			color: var(--_ink);
			text-decoration-line: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 3px;
			text-decoration-color: color-mix(in oklab, var(--_ink) 35%, transparent);
			transition: text-decoration-color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
		@media (hover: hover) {
			.inset-panel__body :global(:where(a):hover) {
				text-decoration-color: var(--_ink);
			}
		}
		.inset-panel__body :global(:where(a):focus-visible) {
			outline: 2px solid var(--_accent);
			outline-offset: 2px;
			border-radius: 2px;
		}
		.inset-panel__body :global(:where(code)) {
			font-family: var(--font-mono, ui-monospace, monospace);
			font-size: 0.875em;
			color: var(--_ink);
		}
		@media (prefers-reduced-motion: reduce) {
			.inset-panel__body :global(:where(a)) {
				transition: none;
			}
		}
	}

	/*
	 * Other scripts, in one place: the title's tracking resets for right-to-left text, and Japanese
	 * and Chinese break at phrases, not mid-word.
	 */
	.inset-panel__title:dir(rtl) {
		letter-spacing: 0;
	}
	.inset-panel:lang(ja) :is(.inset-panel__title, .inset-panel__body) {
		word-break: auto-phrase;
	}
	.inset-panel:lang(zh) .inset-panel__title {
		word-break: keep-all;
	}
</style>
