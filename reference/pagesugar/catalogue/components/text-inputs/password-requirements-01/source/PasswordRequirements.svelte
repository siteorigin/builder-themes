<!--
	Password requirements: the rules a new password has to meet, listed up front under the field
	and marked as the password meets them. The optional meter is the checklist counted, one
	segment per rule, so it never claims more than the rules do. Everything is evaluated locally
	from the rules you pass; nothing is sent anywhere, and nothing here enforces a rule. Your
	server must check the same rules.
-->
<script lang="ts" module>
	export interface PasswordRule {
		/** Stable key for the rule. */
		id: string;
		/** What the password needs, worded as a target: 'At least 12 characters'. */
		label: string;
		/** True when the password meets the rule. Runs on every change, so keep it cheap. */
		test: (password: string) => boolean;
	}
	export type PasswordRequirementsLayout = 'list' | 'compact';
	export type PasswordRequirementsNoteTone = 'info' | 'error';
</script>

<script lang="ts">
	interface Props {
		/** The current password. Rules are checked against it on every change. */
		password: string;
		/** The declared rules, in the order to list them. Enforce the same rules on the server. */
		rules: PasswordRule[];
		/** Id of the described block, for the password input's aria-describedby. */
		id?: string;
		/** Line above the rules. */
		heading?: string;
		/** Show the rule-count meter beside the heading. */
		showMeter?: boolean;
		/** Text for each meter level, lowest first. The last is used only when every rule is met. */
		meterLabels?: string[];
		/** Extra information under the rules, such as a check that happens on submit. */
		note?: string;
		/** 'error' sets the note in the danger colour with an alert mark, for a server rejection. */
		noteTone?: PasswordRequirementsNoteTone;
		/** 'compact' sets short rules in two columns once there is room. */
		layout?: PasswordRequirementsLayout;
		/** Read before a met rule by screen readers. */
		metLabel?: string;
		/** Read before a rule not yet met by screen readers. */
		unmetLabel?: string;
		/** Read before an error note by screen readers. */
		errorPrefix?: string;
		/** The sentence announced after typing pauses. */
		summary?: (met: number, total: number) => string;
		/** The meter's short count, shown and used as its aria-valuetext when there are no meterLabels. */
		meterCount?: (met: number, total: number) => string;
		/** Lines to hold under the rules for a note set later, so a server reply moves nothing below. */
		reserveNote?: number;
		/** Milliseconds of quiet before the summary is announced. */
		announceDelay?: number;
		/** Extra classes on the outer wrapper, for placement. */
		class?: string;
	}

	let {
		password,
		rules,
		id,
		heading = 'Your password needs',
		showMeter = false,
		meterLabels,
		note,
		noteTone = 'info',
		layout = 'list',
		metLabel = 'Met:',
		unmetLabel = 'Not yet met:',
		errorPrefix = 'Error:',
		summary = (met: number, total: number) =>
			met === total ? 'All requirements met' : `${met} of ${total} requirements met`,
		meterCount = (met: number, total: number) => `${met} of ${total}`,
		reserveNote = 0,
		announceDelay = 1000,
		class: className
	}: Props = $props();

	const uid = $props.id();
	const blockId = $derived(id ?? `${uid}-requirements`);
	const headingId = `${uid}-heading`;

	/* Before the first character nothing is met, so a rule like 'not your email' starts neutral. */
	const started = $derived(password.length > 0);
	const results = $derived(rules.map((rule) => started && rule.test(password)));
	const total = $derived(rules.length);
	const met = $derived(results.filter(Boolean).length);

	/* The last label means every rule is met; the rest share the partial range. */
	function levelLabel(labels: string[], count: number, of: number) {
		if (count === of) return labels[labels.length - 1];
		return labels[Math.min(labels.length - 2, Math.floor((count / of) * (labels.length - 1)))];
	}

	/* A single label could only mean 'all met', so it needs a partner to replace the count. */
	const labels = $derived(meterLabels && meterLabels.length >= 2 ? meterLabels : null);
	/* A meter needs a range; with no rules there is nothing to count. */
	const meterShown = $derived(showMeter && total > 0);
	const meterText = $derived(labels ? levelLabel(labels, met, total) : meterCount(met, total));
	/* Every text the meter can show, stacked in one cell so the widest holds the width. */
	const meterTexts = $derived([
		...new Set(labels ?? [meterCount(total, total), meterCount(0, total)])
	]);

	/*
	 * The summary is announced once typing pauses, never per keystroke. Each burst of changes
	 * empties the region first, so the same summary is spoken again after the next pause. The
	 * first run only records the starting state, so a page load announces nothing.
	 */
	let announcement = $state('');
	let primed = false;
	$effect(() => {
		void password;
		const text = summary(met, total);
		if (!primed) {
			primed = true;
			return;
		}
		announcement = '';
		const timer = setTimeout(() => (announcement = text), announceDelay);
		return () => clearTimeout(timer);
	});
</script>

<div class={['password-requirements @container min-w-0', className]} data-layout={layout}>
	<div id={blockId}>
		<div class="flex items-baseline gap-4">
			<p id={headingId} class="min-w-0 flex-1 text-[13px] leading-5 font-medium text-(--_ink)">
				{heading}
			</p>
			{#if meterShown}
				<span class="grid shrink-0 text-end text-[13px] leading-5 text-(--_muted) tabular-nums">
					{#each meterTexts as text, i (i)}
						<span class={['col-start-1 row-start-1', text !== meterText && 'invisible']}
							>{text}</span
						>
					{/each}
					{#if !meterTexts.includes(meterText)}
						<span class="col-start-1 row-start-1">{meterText}</span>
					{/if}
				</span>
			{/if}
		</div>

		{#if meterShown}
			<div
				class="mt-2 flex gap-1"
				role="meter"
				aria-labelledby={headingId}
				aria-valuemin={0}
				aria-valuemax={total}
				aria-valuenow={met}
				aria-valuetext={meterText}
			>
				{#each { length: total }, i}
					<span
						class={[
							'h-1 flex-1 rounded-full transition-[background-color] duration-150 ease-(--_ease) motion-reduce:transition-none',
							'forced-colors:forced-color-adjust-none',
							i < met
								? 'bg-(--_accent) forced-colors:bg-[Highlight]'
								: 'bg-(--_track) forced-colors:bg-[GrayText]'
						]}
					></span>
				{/each}
			</div>
		{/if}

		<!-- role="list" keeps list semantics in Safari, which drops them once markers are removed. -->
		<ul
			role="list"
			class={[
				'mt-3 grid gap-y-2',
				layout === 'compact' && '@xs:grid-cols-2 @xs:gap-x-4 @xs:gap-y-1'
			]}
		>
			{#each rules as rule, i (rule.id)}
				{@const ok = results[i]}
				<li
					class={[
						'group flex min-w-0 items-start gap-2 text-[13px] leading-5 transition-[color] duration-150 ease-(--_ease) motion-reduce:transition-none',
						/* Before typing every rule reads as an instruction; after, what is left stays in ink and
						   what is done steps back, so the next thing to do is the darkest line. */
						ok ? 'text-(--_muted)' : 'text-(--_ink)'
					]}
					data-met={ok ? '' : undefined}
				>
					<span class="grid h-lh shrink-0 place-items-center" aria-hidden="true">
						<svg class="size-4" viewBox="0 0 16 16" fill="none">
							<!-- At rest a quiet ring; once met, a filled dot with a check. -->
							<circle
								class="stroke-(--_ring) transition-opacity duration-150 ease-(--_ease) group-data-met:opacity-0 motion-reduce:transition-none forced-colors:stroke-[CanvasText]"
								cx="8"
								cy="8"
								r="6.25"
								stroke-width="1.5"
							/>
							<circle
								class="fill-(--_accent) opacity-0 transition-opacity duration-150 ease-(--_ease) group-data-met:opacity-100 motion-reduce:transition-none forced-colors:fill-[Highlight]"
								cx="8"
								cy="8"
								r="7"
							/>
							<path
								class="stroke-(--_on-accent) opacity-0 transition-opacity duration-150 ease-(--_ease) group-data-met:opacity-100 motion-reduce:transition-none forced-colors:stroke-[HighlightText]"
								d="M5.25 8.25 7.1 10l3.65-4"
								stroke-width="1.75"
								stroke-linecap="round"
								stroke-linejoin="round"
							/>
						</svg>
					</span>
					<span class="min-w-0 text-pretty break-words"
						><span class="sr-only">{`${ok ? metLabel : unmetLabel} `}</span>{rule.label}</span
					>
				</li>
			{/each}
		</ul>

		{#if note}
			<p
				style:--_note-lines={reserveNote || undefined}
				class={[
					'mt-3 flex min-h-[calc(var(--_note-lines,0)*1.25rem)] items-start gap-2 text-[13px] leading-5',
					noteTone === 'error' ? 'text-(--_danger)' : 'text-(--_muted)'
				]}
			>
				<span class="grid h-lh shrink-0 place-items-center" aria-hidden="true">
					{#if noteTone === 'error'}
						<svg class="size-4" viewBox="0 0 16 16" fill="none">
							<path
								d="M8 1.75 14.75 13.5H1.25L8 1.75Z"
								stroke="currentColor"
								stroke-width="1.5"
								stroke-linejoin="round"
							/>
							<path d="M8 6.25v3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
							<circle cx="8" cy="11.25" r="0.875" fill="currentColor" />
						</svg>
					{:else}
						<svg class="size-4" viewBox="0 0 16 16" fill="none">
							<circle cx="8" cy="8" r="6.25" stroke="currentColor" stroke-width="1.5" />
							<path
								d="M8 7.25v3.5"
								stroke="currentColor"
								stroke-width="1.5"
								stroke-linecap="round"
							/>
							<circle cx="8" cy="5" r="0.875" fill="currentColor" />
						</svg>
					{/if}
				</span>
				<span class="min-w-0 text-pretty break-words"
					>{#if noteTone === 'error'}<span class="sr-only">{`${errorPrefix} `}</span
						>{/if}{note}</span
				>
			</p>
		{:else if reserveNote > 0}
			<div
				style:--_note-lines={reserveNote}
				class="mt-3 min-h-[calc(var(--_note-lines,0)*1.25rem)]"
				aria-hidden="true"
			></div>
		{/if}
	</div>

	<!-- Outside the described block, so the input's description never repeats the summary. -->
	<div class="sr-only" role="status" aria-live="polite" aria-atomic="true">{announcement}</div>
</div>

<style>
	/* Public tokens: set --password-requirements-* on the block or any ancestor to retone it. */
	.password-requirements {
		--_accent: var(--password-requirements-accent, #18181b);
		--_on-accent: var(--password-requirements-on-accent, #ffffff);
		--_ink: var(--password-requirements-ink, #18181b);
		--_muted: var(--password-requirements-muted, #52525b);
		--_hairline: var(--password-requirements-hairline, rgb(0 0 0 / 0.12));
		--_danger: var(--password-requirements-danger, #b91c1c);

		--_ease: cubic-bezier(0.2, 0, 0, 1);
		/* Formulas: an unlit meter segment and an unmet ring, both read from the tokens. */
		--_track: var(--_hairline);
		/* 70% of muted keeps the unmet ring above 3:1 on white, since it carries state. */
		--_ring: color-mix(in oklab, var(--_muted) 70%, transparent);
	}
</style>
