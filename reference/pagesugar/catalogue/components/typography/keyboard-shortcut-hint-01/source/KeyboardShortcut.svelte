<script lang="ts" module>
	export type KeyboardShortcutSize = 'sm' | 'md';
	export type KeyboardShortcutPlatform = 'mac' | 'other';
</script>

<script lang="ts">
	interface Props {
		/** Keys in the order they are pressed, e.g. ['Mod', 'K']. 'Mod' becomes ⌘ or Ctrl. */
		keys: string[];
		/** Keys pressed one after another rather than together; the separator becomes "then". */
		sequence?: boolean;
		/** Spoken names by key, e.g. { '⌘': 'Command' }. Merged over the built-in names. */
		labels?: Record<string, string>;
		/** Keycap size: sm is 20 px for prose and dense rows, md is 24 px. */
		size?: KeyboardShortcutSize;
		/** Platform the consumer has chosen. Maps Mod and the modifier names; never detected. */
		platform?: KeyboardShortcutPlatform;
		/** The word shown and spoken between the keys of a sequence. */
		thenLabel?: string;
		/** The word spoken (not shown) between the keys of a combination. */
		plusLabel?: string;
		/** Extra classes on the outer kbd, for margins or alignment. */
		class?: string;
	}

	let {
		keys,
		sequence = false,
		labels,
		size = 'md',
		platform = 'other',
		thenLabel = 'then',
		plusLabel = 'plus',
		class: className
	}: Props = $props();

	/*
	 * Modifier names a consumer writes once, shown the way each platform prints them. Keys are
	 * matched without case. Only 'mac' swaps names for glyphs; elsewhere only Mod changes.
	 */
	const MAC: Record<string, string> = {
		mod: '⌘',
		cmd: '⌘',
		command: '⌘',
		ctrl: '⌃',
		control: '⌃',
		alt: '⌥',
		option: '⌥',
		opt: '⌥',
		shift: '⇧',
		enter: '↵',
		return: '↵',
		backspace: '⌫'
	};
	const OTHER: Record<string, string> = { mod: 'Ctrl' };

	/* What a screen reader should say for keys whose printed form it reads badly or not at all. */
	const SPOKEN: Record<string, string> = {
		'⌘': 'Command',
		'⌥': 'Option',
		'⇧': 'Shift',
		'⌃': 'Control',
		'⌫': 'Delete',
		'⌦': 'Forward Delete',
		'⎋': 'Escape',
		'⇥': 'Tab',
		'⇪': 'Caps Lock',
		'←': 'Left Arrow',
		'→': 'Right Arrow',
		'↑': 'Up Arrow',
		'↓': 'Down Arrow',
		'␣': 'Space',
		Ctrl: 'Control',
		Esc: 'Escape',
		Del: 'Delete',
		PgUp: 'Page Up',
		PgDn: 'Page Down'
	};

	/*
	 * Modifier glyphs are drawn smaller than capital letters in most text faces, so they are
	 * scaled an eighth larger to sit at the letters' optical size. A scale, not a font size, so
	 * the glyph's metrics never move its cap off the shared baseline. Arrows already match.
	 */
	const GLYPHS = new Set(['⌘', '⌥', '⇧', '⌃', '⌫', '⌦', '⎋', '⇥', '⇪', '↵', '⏎']);

	/*
	 * One height and a square minimum width per size, so a lone "K" is a key, not a sliver. The
	 * caption line box is the cap's full height: the cap centres its label and shares that
	 * label's baseline with the text around the hint.
	 */
	const SIZES: Record<KeyboardShortcutSize, { root: string; cap: string }> = {
		sm: { root: 'text-xs', cap: 'h-5 min-w-5 rounded-sm px-1 leading-5' },
		md: { root: 'text-[0.8125rem]', cap: 'h-6 min-w-6 rounded-md px-1.5 leading-6' }
	};

	/** A map lookup that ignores inherited names, so a key called "constructor" stays text. */
	const own = (map: Record<string, string> | undefined, key: string) =>
		map && Object.hasOwn(map, key) ? map[key] : undefined;

	const step = $derived(Object.hasOwn(SIZES, size) ? SIZES[size] : SIZES.md);
	const mac = $derived(platform === 'mac');

	const caps = $derived(
		(keys ?? [])
			.map((key) => String(key).trim())
			.filter(Boolean)
			.map((key) => {
				const text = own(mac ? MAC : OTHER, key.toLowerCase()) ?? key;
				const enter = text === '↵' || text === '⏎' ? (mac ? 'Return' : 'Enter') : undefined;
				const spoken = own(labels, key) ?? own(labels, text) ?? own(SPOKEN, text) ?? enter;
				return {
					text,
					spoken: spoken && spoken !== text ? spoken : undefined,
					glyph: GLYPHS.has(text)
				};
			})
	);
</script>

<!--
	The shortcut is notation, so it keeps Latin key order on a right-to-left page (dir="ltr").
	Each separator travels with the key after it: the group wraps between steps, never leaving
	a "+" or "then" stranded at the end of a line.
-->
{#if caps.length}
	<kbd
		dir="ltr"
		class={[
			'keyboard-shortcut-hint inline-flex max-w-full flex-wrap items-baseline gap-1 align-baseline font-sans font-medium tracking-normal normal-case',
			step.root,
			className
		]}
	>
		{#each caps as cap, index (index)}
			<span class="inline-flex items-baseline gap-1 whitespace-nowrap">
				{#if index > 0}
					{#if sequence}
						<span class="font-normal text-(--_muted)" aria-hidden="true">{thenLabel}</span>
					{:else if !mac}
						<span class="font-normal text-(--_muted)" aria-hidden="true">+</span>
					{/if}
					<!-- Spaces inside the spoken word: flex gaps are not word boundaries to a screen reader. -->
					<span class="sr-only">{` ${sequence ? thenLabel : plusLabel} `}</span>
				{/if}
				<kbd
					class={[
						'keyboard-shortcut-hint__key inline-flex shrink-0 items-center justify-center bg-(--_surface) font-[inherit] whitespace-nowrap text-(--_ink) tabular-nums shadow-(--_cap) forced-colors:outline-1 forced-colors:-outline-offset-1 forced-colors:outline-solid',
						step.cap
					]}
				>
					{#if cap.spoken}
						<span class={cap.glyph ? 'inline-block scale-[1.125]' : undefined} aria-hidden="true"
							>{cap.text}</span
						><span class="sr-only">{cap.spoken}</span>
					{:else}
						{cap.text}
					{/if}
				</kbd>
			</span>
		{/each}
	</kbd>
{/if}

<style>
	/*
	 * Public tokens: set --keyboard-shortcut-hint-* on the hint or any ancestor to retone it. A
	 * hint paints no accent, so it has no accent tokens: surface is the keycap fill, ink its
	 * label, muted the separators, and hairline the cap edge.
	 */
	.keyboard-shortcut-hint {
		--_surface: var(--keyboard-shortcut-hint-surface, #ffffff);
		--_ink: var(--keyboard-shortcut-hint-ink, #52525b);
		--_muted: var(--keyboard-shortcut-hint-muted, #71717a);
		--_hairline: var(--keyboard-shortcut-hint-hairline, rgb(0 0 0 / 0.12));

		/*
		 * Formula: a hairline all round plus one more along the bottom, inset so the cap keeps
		 * its box. Light from above, one pixel of lip; never a bevel.
		 */
		--_cap: inset 0 0 0 1px var(--_hairline), inset 0 -1px 0 var(--_hairline);
	}
</style>
