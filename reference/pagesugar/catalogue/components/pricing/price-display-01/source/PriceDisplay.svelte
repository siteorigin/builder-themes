<script lang="ts" module>
	export type PriceDisplaySize = 'sm' | 'md' | 'lg';
	export type PriceDisplayFractionDigits = 0 | 2 | 'auto';
</script>

<script lang="ts">
	interface Props {
		/** Amount in major units, e.g. 12.5. Display only; never parsed back or charged. */
		amount: number;
		/** ISO 4217 currency code, e.g. 'USD', 'EUR' or 'JPY'. */
		currency: string;
		/** BCP 47 locale for Intl.NumberFormat, e.g. 'en-GB'. Explicit so server and browser agree. */
		locale: string;
		/** Billing unit after the amount, e.g. 'per seat per month'. */
		unit?: string;
		/** Qualifier before the amount, e.g. 'From'. */
		prefix?: string;
		/** Qualifier after the unit, e.g. 'excl. VAT'. */
		qualifier?: string;
		/** Label shown in place of a zero amount, e.g. 'Free'. Omitted, zero is formatted. */
		freeLabel?: string;
		/** 'auto' drops .00 from whole amounts; 2 always shows the currency's minor units; 0 rounds. */
		fractionDigits?: PriceDisplayFractionDigits;
		/** Visual scale of the amount. */
		size?: PriceDisplaySize;
		/** Extra classes on the root, for margins or alignment. */
		class?: string;
	}

	let {
		amount,
		currency,
		locale,
		unit,
		prefix,
		qualifier,
		freeLabel,
		fractionDigits = 'auto',
		size = 'md',
		class: className
	}: Props = $props();

	/*
	 * One entry per size, as complete class strings. From md up the currency symbol is set at
	 * half size and raised so its top meets the digits' cap height (0.72 of its own em), which
	 * keeps the number as the one thing the eye lands on. At sm the price sits in a line of text,
	 * so the symbol stays at full size on the baseline.
	 */
	const SIZES: Record<
		PriceDisplaySize,
		{ root: string; amount: string; symbol: string; note: string }
	> = {
		sm: {
			root: 'gap-x-1',
			amount: 'text-lg/7 tracking-[-0.011em]',
			symbol: '',
			note: 'text-sm/5'
		},
		md: {
			root: 'gap-x-2 gap-y-1',
			amount: 'text-4xl/none tracking-[-0.02em]',
			symbol: 'text-[0.5em] align-[0.72em]',
			note: 'text-sm/5'
		},
		lg: {
			root: 'gap-x-2 gap-y-2',
			amount: 'text-5xl/none tracking-[-0.03em] sm:text-6xl/none',
			symbol: 'text-[0.5em] align-[0.72em]',
			note: 'text-base/6'
		}
	};

	type Part = { type: string; value: string };

	/** Locale used when the one passed is not supported, so the host's default never leaks in. */
	const FALLBACK_LOCALE = 'en';

	/*
	 * 'auto' decides from the amount rounded to the currency's minor units, rather than relying
	 * on trailingZeroDisplay, so every engine drops .00 the same way (JPY has none to drop).
	 */
	const digitOptions = (
		tag: string,
		digits: PriceDisplayFractionDigits
	): Intl.NumberFormatOptions => {
		if (digits === 0) return { minimumFractionDigits: 0, maximumFractionDigits: 0 };
		if (digits === 2) return {};
		const minor =
			new Intl.NumberFormat(tag, { style: 'currency', currency }).resolvedOptions()
				.maximumFractionDigits ?? 2;
		const whole = Number.isInteger(Math.round(amount * 10 ** minor) / 10 ** minor);
		return whole ? { minimumFractionDigits: 0, maximumFractionDigits: 0 } : {};
	};

	/*
	 * ICU versions disagree about which space goes where (U+0020, U+00A0, U+2009, U+202F), the
	 * commonest reason a server and a browser print different bytes for one price. Every space in
	 * a literal is pinned to a no-break space and every space group separator to a narrow one.
	 */
	const NBSP = String.fromCharCode(0x00a0);
	const NARROW_NBSP = String.fromCharCode(0x202f);
	const SPACES = new RegExp(`[ ${NBSP}${String.fromCharCode(0x2009)}${NARROW_NBSP}]`, 'g');
	const normalise = (part: Part): Part => {
		if (part.type === 'group') return { ...part, value: part.value.replace(SPACES, NARROW_NBSP) };
		if (part.type === 'literal') return { ...part, value: part.value.replace(SPACES, NBSP) };
		return part;
	};

	/** The locale actually used: the one passed when the engine supports it, otherwise 'en'. */
	const resolvedLocale = $derived.by(() => {
		try {
			return Intl.NumberFormat.supportedLocalesOf(locale).length ? locale : FALLBACK_LOCALE;
		} catch {
			return FALLBACK_LOCALE;
		}
	});

	const format = (display: 'symbol' | 'name'): Part[] => {
		// A missing amount or a failed calculation shows a dash, never "$NaN" or "$∞".
		if (!Number.isFinite(amount)) return [{ type: 'literal', value: String.fromCharCode(0x2014) }];
		try {
			const tag = resolvedLocale;
			return new Intl.NumberFormat(tag, {
				style: 'currency',
				currency,
				currencyDisplay: display,
				...digitOptions(tag, fractionDigits)
			})
				.formatToParts(amount)
				.map(normalise);
		} catch {
			// A malformed locale or currency code: show the plain number and the code, never throw.
			return [
				{ type: 'integer', value: String(amount) },
				{ type: 'literal', value: NBSP },
				{ type: 'currency', value: currency }
			];
		}
	};

	const label = $derived(freeLabel?.trim());
	const free = $derived(amount === 0 && Boolean(label));
	const parts = $derived(free ? [] : format('symbol'));
	const spoken = $derived(
		free
			? label
			: format('name')
					.map((part) => part.value)
					.join('')
	);
	/** The whole price as one phrase for screen readers, e.g. "From 12 US dollars per month excl. VAT". */
	const phrase = $derived([prefix, spoken, unit, qualifier].filter(Boolean).join(' '));

	const step = $derived(SIZES[size] ?? SIZES.md);
	const raised = $derived(size !== 'sm');
	/** A space touching the symbol is set at the symbol's size, so a raised € keeps a tight gap. */
	const besideSymbol = (index: number) =>
		parts[index - 1]?.type === 'currency' || parts[index + 1]?.type === 'currency';
</script>

<span
	class={[
		'price-display inline-flex max-w-full flex-wrap items-baseline text-(--_ink)',
		step.root,
		className
	]}
	data-size={size}
>
	<span class="sr-only">{phrase}</span>
	{#if prefix}
		<span class={['price-display__note min-w-0 text-(--_muted)', step.note]} aria-hidden="true"
			>{prefix}</span
		>
	{/if}
	<span
		class={[
			'price-display__amount font-semibold whitespace-nowrap text-(--_accent) tabular-nums [unicode-bidi:isolate] rtl:tracking-normal',
			step.amount
		]}
		lang={free ? undefined : resolvedLocale}
		aria-hidden="true"
		>{#if free}{label}{:else}{#each parts as part, index (index)}{#if part.type === 'currency' && raised}<span
						class={['price-display__symbol', step.symbol]}>{part.value}</span
					>{:else if part.type === 'literal' && raised && besideSymbol(index)}<span
						class="text-[0.5em]">{part.value}</span
					>{:else}{part.value}{/if}{/each}{/if}</span
	>
	{#if unit}
		<span
			class={['price-display__note min-w-0 text-pretty break-words text-(--_muted)', step.note]}
			aria-hidden="true">{unit}</span
		>
	{/if}
	{#if qualifier}
		<span
			class={['price-display__note min-w-0 text-pretty break-words text-(--_muted)', step.note]}
			aria-hidden="true">{qualifier}</span
		>
	{/if}
</span>

<style>
	/*
	 * Public tokens: set them on the component or any ancestor. Ink is the price's text colour
	 * and defaults to the surrounding one; the amount takes the accent, else the ink, and the
	 * notes a 72% mix of the ink. So the price sits in a white card, on a dark band or on a
	 * tinted page without a change.
	 */
	.price-display {
		--_ink: var(--price-display-ink, currentColor);
		--_accent: var(--price-display-accent, currentColor);
		--_muted: var(--price-display-muted, color-mix(in srgb, currentColor 72%, transparent));
	}

	/*
	 * Arabic currency abbreviations such as ر.س. sit low in their em box, so the cap-height raise
	 * leaves them hanging below the digits' tops; they take a higher raise to share that line.
	 */
	.price-display__symbol:lang(ar) {
		vertical-align: 0.95em;
	}

	/* CJK notes break at phrases rather than mid-word where the browser supports it. */
	.price-display__note:lang(ko) {
		word-break: keep-all;
	}

	@supports (word-break: auto-phrase) {
		.price-display__note:lang(ja) {
			word-break: auto-phrase;
		}
	}
</style>
