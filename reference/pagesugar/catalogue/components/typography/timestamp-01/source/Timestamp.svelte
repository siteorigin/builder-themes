<script lang="ts" module>
	export type TimestampMode = 'absolute' | 'relative' | 'auto';
	export type TimestampDateStyle = 'short' | 'medium' | 'long' | 'full';
	export type TimestampTimeStyle = 'short' | 'medium' | 'long';

	const SECOND = 1000;
	const MINUTE = 60 * SECOND;
	const HOUR = 60 * MINUTE;
	const DAY = 24 * HOUR;

	/*
	 * ISO 8601: a date alone (read as midnight UTC), or a date and time with Z or an offset. A time
	 * without an offset is rejected, because the server and the browser would read it in their
	 * own zones and disagree about the instant.
	 */
	const ISO =
		/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:[.,]\d+)?)?(?:Z|[+-]\d{2}(?::?\d{2})?))?$/i;

	/** A Date or an ISO 8601 string as a valid Date, or null. Never throws. */
	export function toInstant(value: string | Date | null | undefined): Date | null {
		/* A copy, so a caller mutating their Date cannot split the text from the datetime. */
		if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : new Date(value);
		if (typeof value !== 'string') return null;
		const match = ISO.exec(value.trim());
		if (!match) return null;
		const [year, month, day, hour, minute, second] = match
			.slice(1, 7)
			.map((part) => Number(part ?? 0));
		/* Date would roll 30 February into March; check the calendar fields survive. */
		const calendar = new Date(Date.UTC(year, month - 1, day));
		if (calendar.getUTCMonth() !== month - 1 || calendar.getUTCDate() !== day) return null;
		if (hour > 23 || minute > 59 || second > 59) return null;
		const date = new Date(value.trim().replace(' ', 'T'));
		return Number.isNaN(date.getTime()) ? null : date;
	}

	/**
	 * The largest unit that reads naturally, rounded to the nearest whole one, the same way in
	 * both directions. Under 45 seconds is zero seconds, which Intl.RelativeTimeFormat with
	 * numeric 'auto' words as "now".
	 */
	export function relativeParts(
		instant: number,
		now: number
	): [number, Intl.RelativeTimeFormatUnit] {
		const delta = instant - now;
		const span = Math.abs(delta);
		const round = (unit: number) => Math.sign(delta) * Math.round(span / unit);
		if (span < 45 * SECOND) return [0, 'second'];
		if (span < 45 * MINUTE) return [round(MINUTE), 'minute'];
		if (span < 22 * HOUR) return [round(HOUR), 'hour'];
		if (span < 26 * DAY) return [round(DAY), 'day'];
		if (span < 320 * DAY) return [round(30.44 * DAY), 'month'];
		return [round(365.25 * DAY), 'year'];
	}

	/**
	 * A locale both formatters support, or 'en'. A well-formed but unknown tag would otherwise
	 * fall back to each runtime's own default, so the server and the browser could disagree.
	 */
	function supportedLocale(locale: string): string {
		try {
			const [tag] = Intl.getCanonicalLocales(locale);
			const known =
				Intl.DateTimeFormat.supportedLocalesOf(tag).length > 0 &&
				Intl.RelativeTimeFormat.supportedLocalesOf(tag).length > 0;
			return tag && known ? tag : 'en';
		} catch {
			return 'en';
		}
	}

	/** An IANA zone the runtime knows, or 'UTC'. */
	function supportedZone(timeZone: string): string {
		try {
			new Intl.DateTimeFormat('en', { timeZone });
			return timeZone;
		} catch {
			return 'UTC';
		}
	}
</script>

<script lang="ts">
	interface Props {
		/** The instant: an ISO 8601 string with an offset, or a Date. */
		value: string | Date;
		/** BCP 47 locale for every piece of text, e.g. 'en-GB'. */
		locale: string;
		/** IANA zone for the absolute text, e.g. 'Europe/London'. Never guessed from the visitor. */
		timeZone: string;
		/** auto shows relative text for recent instants and absolute text past the threshold. */
		mode?: TimestampMode;
		/** Date style of the absolute text. */
		dateStyle?: TimestampDateStyle;
		/** Time style of the absolute text; omit for the date alone. */
		timeStyle?: TimestampTimeStyle;
		/** Show the zone's short name ("BST", "GMT+9") after the absolute text. */
		showTimeZone?: boolean;
		/** In auto mode, instants further away than this many days show absolute text. */
		relativeThresholdDays?: number;
		/** Seconds between updates of relative text; 0 keeps the first reading. */
		refreshSeconds?: number;
		/** A fixed "now" for previews and tests. Set, the text never refreshes. */
		now?: string | Date;
		/** Shown when value is not a valid instant. */
		fallback?: string;
		/** Extra classes on the time element, for size, weight or colour. */
		class?: string;
	}

	let {
		value,
		locale,
		timeZone,
		mode = 'auto',
		dateStyle = 'medium',
		timeStyle,
		showTimeZone = false,
		relativeThresholdDays = 7,
		refreshSeconds = 60,
		now,
		fallback = 'Date unavailable',
		class: className
	}: Props = $props();

	const instant = $derived(toInstant(value));
	const lang = $derived(supportedLocale(locale));
	const zone = $derived(supportedZone(timeZone));

	/*
	 * The clock is null on the server and through hydration, so the first render anywhere is
	 * the absolute text and never depends on when the request ran. The effect below reads the
	 * clock after mount, which is when relative text can appear.
	 */
	let clock = $state<number | null>(null);

	const absolute = $derived(
		instant
			? new Intl.DateTimeFormat(lang, { dateStyle, timeStyle, timeZone: zone }).format(instant)
			: ''
	);

	/** The unambiguous reading: weekday, full date, time and zone, for the title and screen readers. */
	const full = $derived(
		instant
			? new Intl.DateTimeFormat(lang, {
					weekday: 'long',
					day: 'numeric',
					month: 'long',
					year: 'numeric',
					hour: 'numeric',
					minute: '2-digit',
					timeZone: zone,
					timeZoneName: 'short'
				}).format(instant)
			: ''
	);

	/*
	 * dateStyle and timeStyle cannot be combined with timeZoneName, so the label is its own part.
	 * The long time style already ends in the zone, so it gets no second label.
	 */
	const zoneLabel = $derived(
		instant && showTimeZone && timeStyle !== 'long'
			? (new Intl.DateTimeFormat(lang, { timeZone: zone, timeZoneName: 'short' })
					.formatToParts(instant)
					.find((part) => part.type === 'timeZoneName')?.value ?? '')
			: ''
	);

	const relative = $derived.by(() => {
		if (!instant || clock === null || mode === 'absolute') return '';
		if (mode === 'auto' && Math.abs(instant.getTime() - clock) > relativeThresholdDays * DAY) {
			return '';
		}
		const [amount, unit] = relativeParts(instant.getTime(), clock);
		return new Intl.RelativeTimeFormat(lang, { numeric: 'auto' }).format(amount, unit);
	});

	$effect(() => {
		const fixed = toInstant(now);
		if (fixed) {
			clock = fixed.getTime();
			return;
		}
		clock = Date.now();
		if (!instant || mode === 'absolute' || !(refreshSeconds > 0)) return;

		/*
		 * Updates are silent (no live region) and stop while the tab is hidden. The period is
		 * capped at the largest delay timers accept (about 24.8 days); past it they fire at once.
		 */
		const period = Math.min(Math.max(1, refreshSeconds) * SECOND, 2_147_483_647);
		let timer: ReturnType<typeof setInterval> | undefined;
		const stop = () => clearInterval(timer);
		const start = () => {
			stop();
			timer = setInterval(() => (clock = Date.now()), period);
		};
		const onVisibility = () => {
			if (document.hidden) return stop();
			clock = Date.now();
			start();
		};

		if (!document.hidden) start();
		document.addEventListener('visibilitychange', onVisibility);
		return () => {
			stop();
			document.removeEventListener('visibilitychange', onVisibility);
		};
	});
</script>

{#if instant}
	<!--
		Relative text never wraps; absolute text may break between its words, but the zone label
		stays joined to the time before it by a no-break space. The full reading follows in
		visually hidden text, so it does not depend on the title tooltip.
	-->
	<time
		class={['timestamp text-(--_ink) tabular-nums', relative && 'whitespace-nowrap', className]}
		datetime={instant.toISOString()}
		title={full}
		{lang}
		data-display={relative ? 'relative' : 'absolute'}
	>
		{#if relative}{relative}{:else}{absolute}{#if zoneLabel}&nbsp;<span
					class="timestamp__zone whitespace-nowrap text-(--_muted)">{zoneLabel}</span
				>{/if}{/if}<span class="sr-only">, {full}</span>
	</time>
{:else}
	<span class={['timestamp text-(--_muted)', className]} data-display="invalid">{fallback}</span>
{/if}

<style>
	/*
	 * Public tokens. The text inherits its colour by default, so the timestamp takes the tone of
	 * the line it sits in, light or dark. Muted colours the zone label and the fallback text.
	 */
	.timestamp {
		--_ink: var(--timestamp-ink, currentColor);
		--_muted: var(--timestamp-muted, #71717a);
	}
</style>
