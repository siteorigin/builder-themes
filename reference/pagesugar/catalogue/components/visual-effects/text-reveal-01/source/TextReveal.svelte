<script module lang="ts">
	export type TextRevealEffect = 'words' | 'lines' | 'typewriter';
	export type TextRevealElement = 'h1' | 'h2' | 'h3' | 'p' | 'span';

	interface Token {
		text: string;
		/** Breaking whitespace between words: a plain text node, so wrapping matches the static text. */
		space: boolean;
		/** Position among the non-space tokens. */
		index: number;
		/** The whole text as one token: the fallback when words cannot be split safely. */
		whole?: boolean;
	}

	/** Longest a single word or line takes to arrive, before the stagger is added. */
	const TOKEN_MS = 480;
	/** Gaps between arrivals when the text is short enough not to need compressing. */
	const WORD_STAGGER_MS = 50;
	const LINE_STAGGER_MS = 110;
	/** Bounds for the duration prop; the upper one keeps any reveal far inside five seconds. */
	const MIN_MS = 200;
	const MAX_MS = 3000;
	/** Typewriter frame. Progress comes from elapsed time, so clamped timers never stretch the cap. */
	const TICK_MS = 16;
	/**
	 * When the server-rendered text has already been on screen this long, taking it away to replay
	 * an intro would delay reading it, so a hydrating instance in view stays static instead.
	 */
	const STALE_AFTER_MS = 1000;

	/** Whitespace a line may break at. No-break spaces stay inside the token they join. */
	const BREAKING_SPACE = /^[^\S\u00a0\u2007\u202f]+$/;
	const NO_BREAK = /[\u00a0\u2007\u202f]$/;
	/** Opening brackets and quotes belong to the word after them. */
	const OPENING = /^[\p{Ps}\p{Pi}]+$/u;
	const RTL = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc]/;
	const LTR = /[A-Za-z\u00c0-\u024f\u0370-\u03ff\u0400-\u04ff]/;

	function segmenter(granularity: 'word' | 'grapheme') {
		return typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function'
			? new Intl.Segmenter(undefined, { granularity })
			: null;
	}

	/**
	 * Splits text into word tokens, keeping closing punctuation with the word before it and opening
	 * punctuation with the word after it, so no line starts with a comma or ends with a bracket.
	 * The whole text is one token, and simply fades in, without Intl.Segmenter or when right-to-left
	 * and left-to-right words are mixed: separate inline blocks would lose their bidi order.
	 */
	function splitWords(text: string): Token[] {
		const words = segmenter('word');
		if (!words || (RTL.test(text) && LTR.test(text)))
			return [{ text, space: false, index: 0, whole: true }];

		const tokens: Token[] = [];
		let current: Token | null = null;
		let hasWord = false;
		let glued = false;
		let index = 0;
		for (const { segment, isWordLike } of words.segment(text)) {
			if (BREAKING_SPACE.test(segment)) {
				current = null;
				tokens.push({ text: segment, space: true, index: -1 });
				continue;
			}
			// CJK has no spaces, so each word-like segment starts its own token, unless a no-break
			// space ties it to the one before.
			const startsToken = !glued && hasWord && (isWordLike || OPENING.test(segment));
			if (current && !startsToken) {
				current.text += segment;
				hasWord ||= !!isWordLike;
			} else {
				current = { text: segment, space: false, index: index++ };
				hasWord = !!isWordLike;
				tokens.push(current);
			}
			glued = NO_BREAK.test(segment);
		}
		return tokens;
	}

	function splitGraphemes(text: string): string[] {
		return Array.from(segmenter('grapheme')!.segment(text), (s) => s.segment);
	}
</script>

<script lang="ts">
	import { onMount, tick, untrack } from 'svelte';

	interface Props {
		text: string;
		as?: TextRevealElement;
		effect?: TextRevealEffect;
		duration?: number;
		startOnView?: boolean;
		animate?: boolean;
		id?: string;
		class?: string;
	}

	let {
		text,
		as = 'h2',
		// Named `effect` would shadow the $effect rune, so the prop is read as `reveal`.
		effect: reveal = 'words',
		duration = 900,
		startOnView = false,
		animate = true,
		id,
		class: className
	}: Props = $props();

	const uid = $props.id();
	// Server markup carrying this instance's id already exists only when the component is hydrating.
	const hydrating =
		typeof document !== 'undefined' &&
		document.querySelector(`[data-text-reveal="${uid}"]`) !== null;

	/** static: plain text (SSR, no JS, reduced motion, finished). parked: split and waiting. */
	let phase = $state<'static' | 'parked' | 'revealing'>('static');
	let root = $state<HTMLElement>();
	let lineOf = $state<number[]>([]);
	let typed = $state(0);

	const cap = $derived(
		Math.min(MAX_MS, Math.max(MIN_MS, Number.isFinite(duration) ? duration : 900))
	);
	// Without a grapheme segmenter, typing could show half an emoji or accent, so it fades instead.
	const typing = $derived(reveal === 'typewriter' && segmenter('grapheme') !== null);
	const tokens = $derived(typing ? [] : splitWords(text));
	const graphemes = $derived(typing ? splitGraphemes(text) : []);
	// Words that touch with no space between them (CJK) must stay inline: an inline block would add
	// a break opportunity, so the split text would wrap differently from the plain text it reverts to.
	// The whole-text fallback, as an inline block, would wrap as a box, so it fades inline too.
	const inline = $derived(
		tokens.some((t, i) => i > 0 && !t.space && !tokens[i - 1].space) || tokens.some((t) => t.whole)
	);
	const steps = $derived(
		reveal === 'lines'
			? Math.max(1, ...lineOf.map((line) => line + 1))
			: tokens.filter((t) => !t.space).length
	);
	const tokenMs = $derived(Math.min(TOKEN_MS, cap * 0.6));
	const staggerMs = $derived(
		steps > 1
			? Math.min(
					reveal === 'lines' ? LINE_STAGGER_MS : WORD_STAGGER_MS,
					(cap - tokenMs) / (steps - 1)
				)
			: 0
	);

	let timeout: ReturnType<typeof setTimeout> | undefined;
	let interval: ReturnType<typeof setInterval> | undefined;
	let observer: IntersectionObserver | undefined;
	let destroyed = false;

	function inViewport(el: Element) {
		const rect = el.getBoundingClientRect();
		return rect.bottom > 0 && rect.top < window.innerHeight;
	}

	function cancel() {
		clearTimeout(timeout);
		clearInterval(interval);
		timeout = interval = undefined;
		observer?.disconnect();
		observer = undefined;
	}

	function finish() {
		cancel();
		phase = 'static';
	}

	/** Groups the inline-block words into the rows they occupy right now. */
	function measureLines() {
		const tops = Array.from(
			root!.querySelectorAll<HTMLElement>('[data-token]'),
			(word) => word.offsetTop
		);
		const rows = [...new Set(tops)].sort((a, b) => a - b);
		lineOf = tops.map((top) => rows.indexOf(top));
	}

	function start() {
		if (destroyed || phase !== 'parked' || !root) return;
		cancel();
		if (reveal === 'lines' && !typing) measureLines();
		phase = 'revealing';
		if (typing) {
			const began = performance.now();
			const count = graphemes.length;
			interval = setInterval(() => {
				const progress = (performance.now() - began) / cap;
				typed = Math.min(count, Math.ceil(progress * count));
				if (progress >= 1) finish();
			}, TICK_MS);
		} else {
			timeout = setTimeout(finish, (steps - 1) * staggerMs + tokenMs);
		}
	}

	async function begin(reducedMotion: boolean) {
		if (!animate || !text.trim() || !root || reducedMotion) return;
		if (hydrating && performance.now() > STALE_AFTER_MS && inViewport(root)) return;
		typed = 0;
		phase = 'parked';
		await tick();
		if (destroyed || phase !== 'parked' || !root) return;
		if (!startOnView || typeof IntersectionObserver === 'undefined' || inViewport(root)) {
			start();
			return;
		}
		observer = new IntersectionObserver(
			(entries) => {
				if (entries.some((entry) => entry.isIntersecting)) start();
			},
			{ rootMargin: '0px 0px -10% 0px' }
		);
		observer.observe(root);
	}

	// The reveal runs once per mount. Changing what it reveals, or turning motion off, cancels it and
	// shows the current text at once rather than mixing new content with the old schedule.
	$effect(() => {
		void [text, as, reveal, cap, animate, startOnView];
		untrack(() => {
			if (phase !== 'static') finish();
		});
	});

	onMount(() => {
		const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
		const onMotion = () => {
			if (motion.matches && phase !== 'static') finish();
		};
		motion.addEventListener?.('change', onMotion);
		begin(motion.matches);
		return () => {
			destroyed = true;
			motion.removeEventListener?.('change', onMotion);
			cancel();
		};
	});
</script>

<svelte:element
	this={as}
	bind:this={root}
	{id}
	class={['text-reveal', className]}
	data-text-reveal={uid}
	data-phase={phase}
	data-flow={inline ? 'inline' : undefined}
	style:--_token-ms="{tokenMs}ms"
	style:--_stagger-ms="{staggerMs}ms"
>
	{#if phase === 'static'}
		{text}
	{:else}
		<span class="sr-only">{text}</span>
		{#if typing}
			<!-- Untyped text keeps its place in the layout, so nothing reflows as the caret moves. -->
			<!-- prettier-ignore -->
			<span aria-hidden="true" class="select-none">{graphemes.slice(0, typed).join('')}<span class="text-reveal__caret relative"></span><span class="text-reveal__rest invisible motion-reduce:visible">{graphemes.slice(typed).join('')}</span></span>
		{:else}
			<!-- prettier-ignore -->
			<span aria-hidden="true" class="select-none">{#each tokens as token, i (i)}{#if token.space}{token.text}{:else}<span data-token class={['text-reveal__token', inline ? 'inline' : 'inline-block']} style:--_index={reveal === 'lines' ? (lineOf[token.index] ?? 0) : token.index}>{token.text}</span>{/if}{/each}</span>
		{/if}
	{/if}
</svelte:element>

<style>
	/* Public token: set --text-reveal-caret on the element or an ancestor to recolour the caret. */
	.text-reveal {
		--_caret: var(--text-reveal-caret, currentColor);
	}

	/*
	 * The rise and its reduced-motion override live here: the per-word delay is a calc over the
	 * index and stagger the script sets inline, and the keyframes have no utility spelling.
	 */
	[data-phase='parked'] .text-reveal__token {
		opacity: 0;
		transform: translateY(0.25em);
	}

	[data-phase='revealing'] .text-reveal__token {
		animation: text-reveal-rise var(--_token-ms) cubic-bezier(0.16, 1, 0.3, 1)
			calc(var(--_index) * var(--_stagger-ms)) both;
	}

	/* Inline words cannot move, so they fade in place and wrap exactly as the plain text does. */
	[data-flow='inline'][data-phase='revealing'] .text-reveal__token {
		animation-name: text-reveal-fade;
	}

	/* The caret is a pseudo-element box hung from a zero-width anchor, so it pushes no glyph along. */
	.text-reveal__caret::after {
		content: '';
		position: absolute;
		inset-inline-start: 0;
		bottom: 0.08em;
		width: max(2px, 0.06em);
		height: 1em;
		background: var(--_caret);
	}

	[data-phase='parked'] .text-reveal__caret::after {
		opacity: 0;
	}

	@keyframes text-reveal-fade {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}

	@keyframes text-reveal-rise {
		from {
			opacity: 0;
			transform: translateY(0.25em);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		[data-phase] .text-reveal__token {
			animation: none;
			opacity: 1;
			transform: none;
		}

		.text-reveal__caret::after {
			display: none;
		}
	}
</style>
