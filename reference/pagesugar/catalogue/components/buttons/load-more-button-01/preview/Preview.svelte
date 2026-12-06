<script lang="ts">
	import { onMount, type Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: LoadMore, fixture }: Props = $props();

	type Row = { meta: string; title: string; tag: string };
	type LoadMoreResult =
		{ ok: true; added: number; hasMore: boolean } | { ok: false; message: string };

	/* Halcyon's changelog, newest first. Fixed dates; the demonstration pages through it. */
	const RELEASES: [string, string, string][] = [
		['4.18', '14 Oct 2026', 'Guests can comment on timeline cards'],
		['4.17', '7 Oct 2026', 'Board filters remember the last view per person'],
		['4.16', '30 Sep 2026', 'CSV export includes custom fields'],
		['4.15', '23 Sep 2026', 'Milestones show on the quarter view'],
		['4.14', '16 Sep 2026', 'Faster board loads for 2,000 cards and up'],
		['4.13', '9 Sep 2026', 'Drag cards between boards in the same team'],
		['4.12', '2 Sep 2026', 'Keyboard shortcuts for moving cards across lanes'],
		['4.11', '26 Aug 2026', 'Read-only links for stakeholders without a seat'],
		['4.10', '19 Aug 2026', 'Timeline dependencies draw around weekends'],
		['4.9', '12 Aug 2026', 'Owners can transfer a board to another team'],
		['4.8', '5 Aug 2026', 'Card templates for bugs, requests and research'],
		['4.7', '29 Jul 2026', 'Weekly digest email lists cards that slipped'],
		['4.6', '22 Jul 2026', 'Per-seat billing shows prorated charges'],
		['4.5', '15 Jul 2026', 'Swimlanes group by owner or label'],
		['4.4', '8 Jul 2026', 'Archive a lane without deleting its cards'],
		['4.3', '1 Jul 2026', 'Guest access expires on a date you set'],
		['4.2', '24 Jun 2026', 'Timeline zooms from week to year'],
		['4.1', '17 Jun 2026', 'Comments support code blocks'],
		['4.0', '10 Jun 2026', 'New timeline view for every board'],
		['3.24', '3 Jun 2026', 'Board activity log keeps 400 days'],
		['3.23', '27 May 2026', 'Labels can be merged'],
		['3.22', '20 May 2026', 'Import from CSV maps columns for you'],
		['3.21', '13 May 2026', 'Due dates respect each person’s time zone'],
		['3.20', '6 May 2026', 'Starter plan covers three people for free'],
		['3.19', '29 Apr 2026', 'Card covers accept PNG and SVG'],
		['3.18', '22 Apr 2026', 'Search finds text inside comments'],
		['3.17', '15 Apr 2026', 'Two-factor sign-in for every workspace'],
		['3.16', '8 Apr 2026', 'Lanes have work-in-progress limits'],
		['3.15', '1 Apr 2026', 'Mentions notify by email after 10 minutes'],
		['3.14', '25 Mar 2026', 'Boards can be pinned to the sidebar'],
		['3.13', '18 Mar 2026', 'Card checklists show progress on the board'],
		['3.12', '11 Mar 2026', 'Workspace admins can export everything'],
		['3.11', '4 Mar 2026', 'Recurring cards for weekly rituals'],
		['3.10', '25 Feb 2026', 'Team plan at $12 per seat per month'],
		['3.9', '18 Feb 2026', 'Undo for card moves and deletions'],
		['3.8', '11 Feb 2026', 'Board backgrounds in six quiet colours'],
		['3.7', '4 Feb 2026', 'Single sign-on with SAML on Business'],
		['3.6', '28 Jan 2026', 'Card links unfurl in Slack'],
		['3.5', '21 Jan 2026', 'Estimates in points or days'],
		['3.4', '14 Jan 2026', 'Saved filters shared across a team'],
		['3.3', '7 Jan 2026', 'Faster sync on spotty connections'],
		['3.2', '31 Dec 2025', 'Calendar feed for due dates'],
		['3.1', '24 Dec 2025', 'Dark mode follows your system'],
		['3.0', '17 Dec 2025', 'Boards, lanes and cards rebuilt from scratch'],
		['2.9', '10 Dec 2025', 'Webhooks for card events'],
		['2.8', '3 Dec 2025', 'Attachments up to 250 MB'],
		['2.7', '26 Nov 2025', 'Card history shows who changed what'],
		['2.6', '19 Nov 2025', 'Board templates for quarterly planning']
	];

	/* Harbourside Dental's patient guides: the same control on a site outside software. */
	const GUIDES: [string, string, string][] = [
		['4 min read', 'Before', 'What happens at your first check-up'],
		['3 min read', 'Aftercare', 'Looking after a new filling'],
		['5 min read', 'Children', 'Your child’s first visit, step by step'],
		['4 min read', 'Aftercare', 'The first 24 hours after an extraction'],
		['6 min read', 'Treatment', 'Root canal treatment, explained plainly'],
		['3 min read', 'Everyday care', 'Choosing a toothbrush that suits you'],
		['4 min read', 'Treatment', 'Whitening: what it can and cannot do'],
		['5 min read', 'Before', 'Feeling nervous? How we can help'],
		['3 min read', 'Everyday care', 'Flossing, interdental brushes or both']
	];

	/* Arabic rows for the right-to-left fixture. */
	const ARABIC: [string, string, string][] = [
		['4.18', '14 أكتوبر 2026', 'يمكن للضيوف التعليق على بطاقات الجدول الزمني'],
		['4.17', '7 أكتوبر 2026', 'تتذكر عوامل التصفية آخر عرض لكل شخص'],
		['4.16', '30 سبتمبر 2026', 'يتضمن التصدير إلى CSV الحقول المخصصة'],
		['4.15', '23 سبتمبر 2026', 'تظهر المعالم في عرض الربع'],
		['4.14', '16 سبتمبر 2026', 'تحميل أسرع للوحات الكبيرة'],
		['4.13', '9 سبتمبر 2026', 'اسحب البطاقات بين لوحات الفريق نفسه']
	];

	const id = $derived(fixture.id);
	const p = $derived(fixture.props as Record<string, unknown>);
	const scene = $derived(id === 'clinic' ? 'clinic' : id === 'rtl' ? 'rtl' : 'changelog');
	const source = $derived(scene === 'clinic' ? GUIDES : scene === 'rtl' ? ARABIC : RELEASES);
	const rows = $derived<Row[]>(source.map(([meta, tag, title]) => ({ meta, tag, title })));

	/* Pages of the demonstration. Each fixture starts where its props say. */
	const pageSize = $derived(
		scene === 'clinic' ? 3 : scene === 'rtl' ? 2 : id === 'single' ? 1 : 12
	);
	const initial = $derived((p.shown as number | undefined) ?? 12);
	let count = $state<number | null>(null);
	const shown = $derived(count ?? initial);
	const total = $derived(rows.length);

	/* State fixtures show the tail of a longer list; the default shows every row it has loaded. */
	const windowed = $derived(id !== 'default' && scene === 'changelog');
	const visible = $derived(
		windowed ? rows.slice(Math.max(0, shown - 3), shown) : rows.slice(0, shown)
	);
	const offset = $derived(windowed ? Math.max(0, shown - 3) : 0);

	let attempts = 0;
	let stage: HTMLElement;

	async function onLoadMore(): Promise<LoadMoreResult> {
		attempts += 1;
		if (id === 'loading') return new Promise<LoadMoreResult>(() => {});
		/* The auto-pressed failures settle at once, so captures see the error rather than a race. */
		if ((id === 'error' || id === 'long-content') && attempts === 1) {
			return {
				ok: false,
				message:
					id === 'long-content'
						? 'We could not load the next twelve releases. The releases already shown are still here; wait a moment, then try again.'
						: 'Older releases did not load. Try again in a moment.'
			};
		}
		await new Promise((resolve) => setTimeout(resolve, 900));
		const next = Math.min(total, shown + pageSize);
		const added = next - shown;
		count = next;
		return { ok: true, added, hasMore: next < total };
	}

	function focusTarget(): HTMLElement | null {
		return stage.querySelector<HTMLElement>('[data-new]');
	}
	let firstNew = $state(-1);
	async function load(): Promise<LoadMoreResult> {
		const before = shown;
		const result = await onLoadMore();
		if (result.ok) firstNew = before;
		return result;
	}

	const rtlFormat = {
		formatCount: (n: number, of?: number) => (of === undefined ? `عرض ${n}` : `عرض ${n} من ${of}`),
		formatLoaded: (n: number) => `تم تحميل ${n} عناصر إضافية`
	};

	/* The pending and error fixtures press the button once, as a visitor would. */
	onMount(() => {
		if (id === 'loading' || id === 'error' || id === 'long-content') {
			stage.querySelector<HTMLButtonElement>('button')?.click();
		}
	});
</script>

<div
	class="stage"
	bind:this={stage}
	dir={scene === 'rtl' ? 'rtl' : undefined}
	lang={scene === 'rtl' ? 'ar' : undefined}
>
	<p class="demo-label">
		{scene === 'rtl'
			? 'عرض تجريبي · لا يتم جلب أي بيانات'
			: 'Interactive demo · nothing is fetched'}
	</p>

	<header class="head">
		<h2 class="title">
			{scene === 'clinic'
				? 'Patient guides'
				: scene === 'rtl'
					? 'سجل التغييرات'
					: 'Halcyon changelog'}
		</h2>
		<p class="text">
			{scene === 'clinic'
				? 'Short guides from the Harbourside Dental team, written for patients.'
				: scene === 'rtl'
					? 'كل إصدار من Halcyon، الأحدث أولًا.'
					: 'Every release of Halcyon, newest first.'}
		</p>
	</header>

	{#if id !== 'empty'}
		<ol class={['list', windowed && 'list--tail']}>
			{#each visible as row, i (row.title)}
				{@const index = offset + i}
				<li class="row" data-new={index === firstNew ? '' : undefined}>
					<span class="meta">{scene === 'clinic' ? row.tag : row.meta}</span>
					<span class="row-title">{row.title}</span>
					<span class="tag">{scene === 'clinic' ? row.meta : row.tag}</span>
				</li>
			{/each}
		</ol>
	{/if}

	<div class="control">
		<LoadMore
			{...p}
			{...scene === 'rtl' ? rtlFormat : {}}
			shown={p.shown === undefined ? undefined : shown}
			total={p.total === undefined ? undefined : total}
			onLoadMore={load}
			focusTarget={id === 'default' || id === 'clinic' ? focusTarget : undefined}
		/>
	</div>
</div>

<style>
	/* Scoped CSS: the preview stylesheet only compiles utilities found in the exported source. */
	.stage {
		width: 100%;
		max-width: 40rem;
		color: #18181b;
	}
	/* A quiet disclosure: present on every fixture, never louder than the component. */
	.demo-label {
		width: fit-content;
		margin: 0 0 24px;
		border-radius: 9999px;
		background: #fafafa;
		box-shadow: inset 0 0 0 1px #e4e4e7;
		padding: 4px 12px;
		font-size: 12px;
		line-height: 16px;
		font-weight: 500;
		color: #52525b;
	}
	.title {
		margin: 0;
		font-size: 24px;
		line-height: 1.2;
		font-weight: 600;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}
	.text {
		margin: 8px 0 0;
		font-size: 14px;
		line-height: 1.5;
		color: #52525b;
		text-wrap: pretty;
	}
	.list {
		margin: 24px 0 0;
		padding: 0;
		list-style: none;
	}
	/* State fixtures show only the last rows; the fade says the list continues above. */
	.list--tail {
		mask-image: linear-gradient(to bottom, transparent, #000 48px);
	}
	.row {
		display: grid;
		grid-template-columns: 6rem minmax(0, 1fr) auto;
		align-items: baseline;
		gap: 16px;
		padding: 12px 0;
		border-top: 1px solid rgb(0 0 0 / 0.08);
		font-size: 14px;
		line-height: 20px;
	}
	.row:first-child {
		border-top: 0;
	}
	.row:focus-visible {
		outline: 2px solid #18181b;
		outline-offset: 2px;
	}
	.meta,
	.tag {
		color: #71717a;
		font-size: 13px;
		font-variant-numeric: tabular-nums;
	}
	.row-title {
		font-weight: 500;
		overflow-wrap: anywhere;
	}
	.control {
		margin-top: 8px;
	}
	.title:dir(rtl) {
		letter-spacing: 0;
	}
	@media (max-width: 480px) {
		.row {
			grid-template-columns: minmax(0, 1fr) auto;
			gap: 4px 12px;
		}
		.meta {
			grid-column: 1 / -1;
		}
	}
</style>
