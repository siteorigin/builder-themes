<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Subject, fixture }: Props = $props();

	/*
	 * The layout paints only its hairline, so this wrapper plays the page around it: a sticky site
	 * header (whose height is handed to the layout as --sidebar-layout-offset), a page container
	 * and real content in both regions. The layout props come from the fixture unchanged.
	 */
	const scene = $derived(
		(
			{
				'table-of-contents': 'guests',
				filters: 'courses',
				'no-divider': 'courses',
				'sticky-tall': 'help',
				'wide-table': 'api',
				related: 'bakery',
				stacked: 'bakery',
				'long-content': 'long',
				rtl: 'rtl'
			} as Record<string, string>
		)[fixture.id] ?? 'docs'
	);
	const rtl = $derived(scene === 'rtl');
	const narrow = $derived(fixture.id === 'stacked');

	/* Prefix for in-page section ids, so a contents link lands on its own heading. */
	const uid = $props.id();
	const anchor = (id: string) => `${uid}-${id}`;

	interface NavGroup {
		title: string;
		/** href defaults to https://halcyon.example/docs/<slug of the label>; translated labels name theirs. */
		links: { label: string; current?: boolean; href?: string }[];
	}

	const slug = (label: string) =>
		label
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, '-')
			.replace(/^-|-$/g, '');

	const docsNav: NavGroup[] = [
		{
			title: 'Getting started',
			links: [
				{ label: 'Create a board' },
				{ label: 'Invite your team' },
				{ label: 'Import a spreadsheet' }
			]
		},
		{
			title: 'Timelines',
			links: [
				{ label: 'Plan on a timeline' },
				{ label: 'Link dependent tasks', current: true },
				{ label: 'Move dates together' },
				{ label: 'Milestones' }
			]
		},
		{
			title: 'Guests',
			links: [{ label: 'Invite a guest' }, { label: 'What guests can see' }]
		},
		{
			title: 'Billing',
			links: [{ label: 'Plans and seats' }, { label: 'Invoices' }]
		}
	];

	const longNav: NavGroup[] = [
		{
			title: 'Timelines and dependencies across several boards',
			links: [
				{ label: 'Plan on a timeline' },
				{
					label: 'Link dependent tasks, including tasks that live on another board',
					current: true
				},
				{ label: 'What happens to dependencies when a board is archived or deleted' }
			]
		},
		{
			title: 'Billing',
			links: [{ label: 'Plans and seats' }, { label: 'Invoices and receipts' }]
		}
	];

	const arNav: NavGroup[] = [
		{
			title: 'البدء',
			links: [
				{ label: 'إنشاء لوحة', href: 'https://halcyon.example/ar/docs/create-a-board' },
				{ label: 'دعوة فريقك', href: 'https://halcyon.example/ar/docs/invite-your-team' },
				{
					label: 'استيراد جدول بيانات',
					href: 'https://halcyon.example/ar/docs/import-a-spreadsheet'
				}
			]
		},
		{
			title: 'الجداول الزمنية',
			links: [
				{
					label: 'التخطيط على جدول زمني',
					href: 'https://halcyon.example/ar/docs/plan-on-a-timeline'
				},
				{
					label: 'ربط المهام المعتمدة',
					href: 'https://halcyon.example/ar/docs/link-dependent-tasks',
					current: true
				},
				{
					label: 'تحريك التواريخ معًا',
					href: 'https://halcyon.example/ar/docs/move-dates-together'
				},
				{ label: 'المعالم', href: 'https://halcyon.example/ar/docs/milestones' }
			]
		},
		{
			title: 'الضيوف',
			links: [
				{ label: 'دعوة ضيف', href: 'https://halcyon.example/ar/docs/invite-a-guest' },
				{ label: 'ما يراه الضيوف', href: 'https://halcyon.example/ar/docs/what-guests-can-see' }
			]
		},
		{
			title: 'الفوترة',
			links: [
				{ label: 'الخطط والمقاعد', href: 'https://halcyon.example/ar/docs/plans-and-seats' },
				{ label: 'الفواتير', href: 'https://halcyon.example/ar/docs/invoices' }
			]
		}
	];

	const helpNav: NavGroup[] = [
		{
			title: 'Boards',
			links: [
				'Create a board',
				'Board templates',
				'Columns and swimlanes',
				'Card fields',
				'Labels',
				'Archive a board',
				'Export a board'
			].map((label) => ({ label, current: label === 'Export a board' }))
		},
		{
			title: 'Timelines',
			links: [
				'Plan on a timeline',
				'Link dependent tasks',
				'Move dates together',
				'Milestones',
				'Working days and holidays',
				'Print a timeline'
			].map((label) => ({ label }))
		},
		{
			title: 'Guests',
			links: [
				'Invite a guest',
				'What guests can see',
				'Guest comments',
				'Remove a guest',
				'Guest limits by plan'
			].map((label) => ({ label }))
		},
		{
			title: 'Account',
			links: [
				'Sign in with SSO',
				'Two-step sign-in',
				'Change your email',
				'Notifications',
				'Delete your account'
			].map((label) => ({ label }))
		},
		{
			title: 'Billing',
			links: [
				'Plans and seats',
				'Add or remove seats',
				'Switch to yearly billing',
				'Invoices',
				'Tax and VAT',
				'Cancel a plan'
			].map((label) => ({ label }))
		},
		{
			title: 'Integrations',
			links: [
				'Slack',
				'GitHub',
				'Google Calendar',
				'Calendar feeds',
				'Webhooks',
				'API keys',
				'Rate limits'
			].map((label) => ({ label }))
		},
		{
			title: 'Workspace',
			links: ['Workspace settings', 'Roles', 'Audit log', 'Data residency'].map((label) => ({
				label
			}))
		}
	];

	const navFor = $derived(
		scene === 'help' ? helpNav : scene === 'long' ? longNav : scene === 'rtl' ? arNav : docsNav
	);

	/* Course listing: a real filter over local data, so the checkboxes do what they say. */
	type Day = 'Weekday evenings' | 'Weekday daytime' | 'Saturdays';
	type Level = 'Beginner' | 'Improver' | 'Experienced';
	type Cost = 'Under £100' | '£100 to £200' | 'Over £200';

	const DAYS: Day[] = ['Weekday evenings', 'Weekday daytime', 'Saturdays'];
	const LEVELS: Level[] = ['Beginner', 'Improver', 'Experienced'];
	const COSTS: Cost[] = ['Under £100', '£100 to £200', 'Over £200'];

	const courses: {
		name: string;
		when: string;
		length: string;
		price: number;
		day: Day;
		levels: Level[];
	}[] = [
		{
			name: 'Wheel-throwing for beginners',
			when: 'Tuesdays, 6.30 to 9 pm',
			length: '6 weeks',
			price: 185,
			day: 'Weekday evenings',
			levels: ['Beginner']
		},
		{
			name: 'Life drawing',
			when: 'Thursdays, 7 to 9 pm',
			length: '8 weeks',
			price: 120,
			day: 'Weekday evenings',
			levels: ['Beginner', 'Improver', 'Experienced']
		},
		{
			name: 'Hand-built ceramics',
			when: 'Thursdays, 6.30 to 9 pm',
			length: '6 weeks',
			price: 185,
			day: 'Weekday evenings',
			levels: ['Beginner']
		},
		{
			name: 'Watercolour landscapes',
			when: 'Wednesdays, 10 am to 12.30 pm',
			length: '5 weeks',
			price: 95,
			day: 'Weekday daytime',
			levels: ['Improver']
		},
		{
			name: 'Throwing lidded jars',
			when: 'Mondays, 6.30 to 9 pm',
			length: '8 weeks',
			price: 240,
			day: 'Weekday evenings',
			levels: ['Improver', 'Experienced']
		},
		{
			name: 'Bookbinding: a first notebook',
			when: 'Saturday 22 Nov, 10 am to 3 pm',
			length: '1 day',
			price: 70,
			day: 'Saturdays',
			levels: ['Beginner']
		},
		{
			name: 'Screen-printed tote bags',
			when: 'Saturday 13 Dec, 10 am to 4 pm',
			length: '1 day',
			price: 65,
			day: 'Saturdays',
			levels: ['Beginner']
		}
	];

	const costBand = (price: number): Cost =>
		price < 100 ? 'Under £100' : price <= 200 ? '£100 to £200' : 'Over £200';

	let days = $state<Day[]>([]);
	let levels = $state<Level[]>(['Beginner']);
	let costs = $state<Cost[]>([]);

	/* Within a group any ticked box matches; across groups all must. An empty group matches all. */
	const results = $derived(
		courses.filter(
			(c) =>
				(days.length === 0 || days.includes(c.day)) &&
				(levels.length === 0 || c.levels.some((l) => levels.includes(l))) &&
				(costs.length === 0 || costs.includes(costBand(c.price)))
		)
	);
	const filtered = $derived(days.length + levels.length + costs.length > 0);

	function clearFilters() {
		days = [];
		levels = [];
		costs = [];
	}

	/*
	 * The contents list marks the section in view: the last heading whose top has passed the
	 * line under the sticky header, or the first section before any has. A click marks its
	 * target at once, so the mark never waits for smooth scrolling to settle.
	 */
	const tocSections: Record<string, { id: string; label: string }[]> = {
		guests: [
			{ id: 'who', label: 'Who counts as a guest' },
			{ id: 'invite', label: 'Invite a guest' },
			{ id: 'see', label: 'What guests can see' },
			{ id: 'remove', label: 'Remove a guest' }
		],
		api: [
			{ id: 'limits', label: 'Limits by plan' },
			{ id: 'headers', label: 'Reading the headers' },
			{ id: 'refused', label: 'When you hit a limit' }
		]
	};
	const sections = $derived(tocSections[scene] ?? []);
	let active = $state('');
	/* A clicked section the page may be too short to scroll under the header line. */
	let clicked = '';
	const current = $derived(active || sections[0]?.id || '');

	let stage = $state<HTMLElement>();
	$effect(() => {
		if (!stage || sections.length === 0) return;
		const root = stage;
		const ids = sections.map((section) => section.id);
		const spy = () => {
			const line = parseFloat(getComputedStyle(root).getPropertyValue('--header-height')) * 16 + 33;
			let next = '';
			for (const id of ids) {
				const heading = document.getElementById(anchor(id));
				if (heading && heading.getBoundingClientRect().top <= line) next = id;
			}
			// At the end of the page the last sections can never reach the line: keep what was
			// clicked there, or mark the last section. Scrolling away from the end lets go of it.
			const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
			if (atEnd) {
				next = clicked || ids[ids.length - 1];
			} else {
				clicked = '';
			}
			active = next;
		};
		window.addEventListener('scroll', spy, { passive: true });
		return () => window.removeEventListener('scroll', spy);
	});

	const limits = [
		['Starter', '60', '1,000', '10', '2 MB', 'None'],
		['Team', '300', '20,000', '50', '10 MB', '24 hours'],
		['Business', '1,200', '100,000', '200', '25 MB', '4 hours']
	];
</script>

{#snippet navRail(groups: NavGroup[])}
	<div class="rail rail--nav">
		{#each groups as group (group.title)}
			<div class="group">
				<p class="group-title">{group.title}</p>
				<ul class="links">
					{#each group.links as link (link.label)}
						<li>
							<a
								class="link"
								href={link.href ?? `https://halcyon.example/docs/${slug(link.label)}`}
								aria-current={link.current ? 'page' : undefined}
								data-current={link.current ? '' : undefined}>{link.label}</a
							>
						</li>
					{/each}
				</ul>
			</div>
		{/each}
	</div>
{/snippet}

{#snippet toc(entries: { id: string; label: string }[])}
	<div class="toc">
		<p class="group-title">On this page</p>
		<ul class="links">
			{#each entries as entry (entry.id)}
				<li>
					<a
						class="link link--toc"
						href="#{anchor(entry.id)}"
						onclick={() => (active = clicked = entry.id)}
						aria-current={entry.id === current ? 'location' : undefined}
						data-current={entry.id === current ? '' : undefined}>{entry.label}</a
					>
				</li>
			{/each}
		</ul>
	</div>
{/snippet}

{#snippet docsArticle()}
	<article class="article">
		<p class="eyebrow">Timelines</p>
		<h1 class="title">Link dependent tasks</h1>
		<p class="lede">
			A dependency tells Halcyon that one task cannot start until another finishes. Move the first
			and every task that waits on it moves too.
		</p>
		<h2 class="heading">Add a dependency</h2>
		<ol class="steps">
			<li>Open the task on the timeline.</li>
			<li>Choose <strong>Waits on</strong>, then pick the task it depends on.</li>
			<li>Save. An arrow now joins the two bars.</li>
		</ol>
		<h2 class="heading">What moves when a date changes</h2>
		<p class="body">
			Push a task back three working days and every task that waits on it shifts by three working
			days as well. Tasks that have already started keep their start date; only their end moves.
		</p>
		<p class="body">
			Guests on the board see the new dates as soon as you save, so nobody plans against last week's
			version.
		</p>
	</article>
{/snippet}

<div
	bind:this={stage}
	class="stage"
	class:stage--narrow={narrow}
	dir={rtl ? 'rtl' : undefined}
	lang={rtl ? 'ar' : undefined}
>
	{#if scene === 'courses'}
		<header class="site-header">
			<span class="brand">Fenwick Arts Centre</span>
			<span class="header-meta">Courses</span>
		</header>
	{:else if scene === 'bakery'}
		<header class="site-header">
			<span class="brand">Harbour Street Bakery</span>
			<span class="header-meta">Orders</span>
		</header>
	{:else if scene === 'rtl'}
		<header class="site-header">
			<span class="brand">هالسيون</span>
			<span class="header-meta">التوثيق</span>
		</header>
	{:else}
		<header class="site-header">
			<span class="brand">Halcyon</span>
			<span class="header-meta">{scene === 'help' ? 'Help centre' : 'Docs'}</span>
		</header>
	{/if}

	<div class="page">
		{#if scene === 'courses'}
			<Subject {...fixture.props}>
				{#snippet sidebar()}
					<form class="filters" onsubmit={(e) => e.preventDefault()}>
						<div class="filters-head">
							<p class="filters-title">Filters</p>
							<button class="ghost" type="button" onclick={clearFilters} disabled={!filtered}
								>Clear all</button
							>
						</div>
						<fieldset>
							<legend class="group-title">Day</legend>
							{#each DAYS as day (day)}
								<label class="check"
									><input type="checkbox" value={day} bind:group={days} />{day}</label
								>
							{/each}
						</fieldset>
						<fieldset>
							<legend class="group-title">Level</legend>
							{#each LEVELS as level (level)}
								<label class="check"
									><input type="checkbox" value={level} bind:group={levels} />{level}</label
								>
							{/each}
						</fieldset>
						<fieldset>
							<legend class="group-title">Cost</legend>
							{#each COSTS as cost (cost)}
								<label class="check num"
									><input type="checkbox" value={cost} bind:group={costs} />{cost}</label
								>
							{/each}
						</fieldset>
					</form>
				{/snippet}
				<div class="listing">
					<div class="listing-head">
						<h1 class="title title--app">Courses this autumn</h1>
						<p class="meta num" role="status">
							{results.length}
							{results.length === 1 ? 'course' : 'courses'}
						</p>
					</div>
					{#if results.length}
						<ul class="rows">
							{#each results as course (course.name)}
								<li class="row">
									<div class="row-main">
										<a class="row-title" href="https://fenwick.example/courses/{slug(course.name)}"
											>{course.name}</a
										>
										<p class="meta">{course.when} · {course.length}</p>
									</div>
									<span class="price num">£{course.price}</span>
								</li>
							{/each}
						</ul>
					{:else}
						<p class="empty">No courses match every filter. Untick one to see more.</p>
					{/if}
				</div>
			</Subject>
		{:else if scene === 'bakery'}
			<Subject {...fixture.props}>
				{#snippet sidebar()}
					<div class="details">
						<p class="group-title">Collection</p>
						<dl>
							<div>
								<dt>Order by</dt>
								<dd>Thursday, 4 pm</dd>
							</div>
							<div>
								<dt>Collect</dt>
								<dd>Saturday, 7 am to 1 pm</dd>
							</div>
							<div>
								<dt>Where</dt>
								<dd>The counter, 14 Harbour Street</dd>
							</div>
							<div>
								<dt>Phone</dt>
								<dd class="num">01632 960 482</dd>
							</div>
						</dl>
					</div>
				{/snippet}
				<article class="article">
					<p class="eyebrow">Saturday orders</p>
					<h1 class="title">Our sourdough takes two days. Order by Thursday.</h1>
					<p class="lede">
						Every loaf is mixed on Thursday afternoon, proved overnight in the cool room and baked
						from 5 am on Saturday.
					</p>
					<ul class="menu">
						<li><span>White sourdough, 800 g</span><span class="num">£4.80</span></li>
						<li><span>Seeded rye, 750 g</span><span class="num">£5.20</span></li>
						<li><span>Spelt and honey, 600 g</span><span class="num">£5.00</span></li>
						<li><span>Cardamom buns, box of four</span><span class="num">£9.00</span></li>
					</ul>
				</article>
			</Subject>
		{:else if scene === 'guests'}
			<Subject {...fixture.props}>
				{#snippet sidebar()}
					{@render toc(sections)}
				{/snippet}
				<article class="article">
					<p class="eyebrow">Guests</p>
					<h1 class="title">Guest access</h1>
					<p class="lede">
						Guests are people outside your workspace, such as a client or a contractor, who can view
						and comment on the boards you share with them. They never take a paid seat.
					</p>
					<h2 class="heading" id={anchor('who')}>Who counts as a guest</h2>
					<p class="body">
						Anyone you invite with an email address outside your workspace's domain. A guest sees
						only the boards they are invited to.
					</p>
					<h2 class="heading" id={anchor('invite')}>Invite a guest</h2>
					<ol class="steps">
						<li>Open the board and choose <strong>Share</strong>.</li>
						<li>Enter their email address and pick <strong>Can comment</strong>.</li>
						<li>Send. They get a sign-in link that lasts seven days.</li>
					</ol>
					<h2 class="heading" id={anchor('see')}>What guests can see</h2>
					<p class="body">
						Cards, comments and the timeline on the boards they are invited to. Never the
						workspace's other boards, its members or its billing.
					</p>
					<h2 class="heading" id={anchor('remove')}>Remove a guest</h2>
					<p class="body">
						Open <strong>Share</strong>, find their name and choose <strong>Remove</strong>. Their
						comments stay on the board.
					</p>
				</article>
			</Subject>
		{:else if scene === 'api'}
			<Subject {...fixture.props}>
				{#snippet sidebar()}
					{@render toc(sections)}
				{/snippet}
				<article class="article">
					<p class="eyebrow">API reference</p>
					<h1 class="title">Rate limits</h1>
					<p class="lede">
						Limits apply per API key. Every response says how many requests you have left, so a
						client can slow down before it is refused.
					</p>
					<h2 class="heading" id={anchor('limits')}>Limits by plan</h2>
					<!-- A labelled scroll region: it takes focus so the keyboard can scroll the table. -->
					<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
					<div class="table-scroll" role="region" aria-label="Limits by plan" tabindex="0">
						<table>
							<thead>
								<tr>
									<th scope="col">Plan</th>
									<th scope="col">Requests per minute</th>
									<th scope="col">Requests per day</th>
									<th scope="col">Webhooks</th>
									<th scope="col">Largest upload</th>
									<th scope="col">Export window</th>
								</tr>
							</thead>
							<tbody>
								{#each limits as row (row[0])}
									<tr>
										<th scope="row">{row[0]}</th>
										{#each row.slice(1) as cell, i (i)}
											<td class="num">{cell}</td>
										{/each}
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
					<h2 class="heading" id={anchor('headers')}>Reading the headers</h2>
					<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
					<pre class="code" tabindex="0" role="region" aria-label="Example response headers"><code
							>HTTP/1.1 200 OK
x-ratelimit-limit: 300
x-ratelimit-remaining: 287
x-ratelimit-reset: 2026-10-01T09:14:00Z  # resets at the start of the next minute</code
						></pre>
					<h2 class="heading" id={anchor('refused')}>When you hit a limit</h2>
					<p class="body">
						Halcyon answers <code class="inline">429 Too Many Requests</code> with a
						<code class="inline">retry-after</code> header in seconds. Wait that long, then retry once.
					</p>
				</article>
			</Subject>
		{:else if scene === 'help'}
			<Subject {...fixture.props}>
				{#snippet sidebar()}
					{@render navRail(navFor)}
				{/snippet}
				<article class="article">
					<p class="eyebrow">Boards</p>
					<h1 class="title">Export a board</h1>
					<p class="lede">
						Download every card on a board as a CSV file or a PDF, including archived cards if you
						ask for them.
					</p>
					<h2 class="heading">Export as CSV</h2>
					<ol class="steps">
						<li>Open the board menu and choose <strong>Export</strong>.</li>
						<li>
							Pick <strong>CSV</strong> and tick <strong>Include archived cards</strong> if you need them.
						</li>
						<li>Halcyon emails you a link when the file is ready, usually within a minute.</li>
					</ol>
					<p class="body">
						Each card becomes one row, with its column, labels, assignees and dates in their own
						fields. Comments are left out.
					</p>
				</article>
			</Subject>
		{:else if scene === 'rtl'}
			<Subject {...fixture.props}>
				{#snippet sidebar()}
					{@render navRail(navFor)}
				{/snippet}
				<article class="article">
					<p class="eyebrow">الجداول الزمنية</p>
					<h1 class="title">ربط المهام المعتمدة</h1>
					<p class="lede">
						يخبر الاعتماد هالسيون بأن مهمة لا يمكن أن تبدأ قبل انتهاء مهمة أخرى. حرّك الأولى وستتحرك
						معها كل مهمة تنتظرها.
					</p>
					<h2 class="heading">إضافة اعتماد</h2>
					<ol class="steps">
						<li>افتح المهمة على الجدول الزمني.</li>
						<li>اختر <strong>تنتظر</strong>، ثم حدد المهمة التي تعتمد عليها.</li>
						<li>احفظ. يربط سهم الآن بين الشريطين.</li>
					</ol>
					<h2 class="heading">ما الذي يتحرك عند تغيير تاريخ</h2>
					<p class="body">
						أجّل مهمة ثلاثة أيام عمل وستتأجل كل مهمة تنتظرها ثلاثة أيام عمل أيضًا. المهام التي بدأت
						بالفعل تحتفظ بتاريخ بدايتها، وتتحرك نهايتها فقط.
					</p>
				</article>
			</Subject>
		{:else if scene === 'long'}
			<Subject {...fixture.props}>
				{#snippet sidebar()}
					{@render navRail(navFor)}
				{/snippet}
				<article class="article">
					<p class="eyebrow">Timelines</p>
					<h1 class="title">Link dependent tasks, including tasks that live on another board</h1>
					<p class="lede">
						Share this page with
						https://halcyon.example/docs/timelines/dependencies#linking-tasks-across-boards-in-one-workspace
						and the link opens at this section.
					</p>
				</article>
			</Subject>
		{:else}
			<Subject {...fixture.props}>
				{#snippet sidebar()}
					{@render navRail(navFor)}
				{/snippet}
				{@render docsArticle()}
			</Subject>
		{/if}
	</div>
</div>

<style>
	/*
	 * Preview scene only, styled here rather than with utilities because the preview stylesheet
	 * compiles only the classes found in the export. Nothing below is exported.
	 */
	.stage {
		--header-height: 3.5rem;
		--sidebar-layout-offset: var(--header-height);
		color: #09090b;
		font-family: inherit;
	}

	/* A plain sticky site header: the thing the sticky rail has to stop below. */
	.site-header {
		position: sticky;
		top: 0;
		z-index: 10;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		block-size: var(--header-height);
		padding-inline: 1rem;
		background: #fff;
		box-shadow: 0 1px 0 rgb(0 0 0 / 0.08);
	}
	@media (min-width: 40rem) {
		.site-header {
			padding-inline: 1.5rem;
		}
	}
	@media (min-width: 64rem) {
		.site-header {
			padding-inline: 2rem;
		}
	}
	.brand {
		font-size: 0.9375rem;
		font-weight: 600;
		letter-spacing: -0.011em;
	}
	.header-meta {
		font-size: 0.875rem;
		color: #52525b;
	}

	.page {
		max-inline-size: 72rem;
		margin-inline: auto;
		padding: 2.5rem 1rem 4rem;
	}
	@media (min-width: 40rem) {
		.page {
			padding: 3rem 1.5rem 5rem;
		}
	}
	@media (min-width: 64rem) {
		.page {
			padding: 3rem 2rem 6rem;
		}
	}
	.stage--narrow .page {
		max-inline-size: 36rem;
	}

	/*
	 * Rail content: muted group titles over 36 px link rows, the current page by fill and weight.
	 * Stacked, a row's fill hangs into the gutter so its text shares the article's left edge; once
	 * the rail sits beside the content (the layout's own 56rem container) and may scroll, the fill
	 * stays inside it and the titles indent to match the row text.
	 */
	.rail {
		display: grid;
		gap: 1.5rem;
	}
	.group-title {
		margin: 0 0 0.5rem;
		padding: 0;
		font-size: 0.75rem;
		line-height: 1.35;
		font-weight: 500;
		color: #71717a;
	}
	.links {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.link {
		display: flex;
		align-items: center;
		min-block-size: 2.25rem;
		margin-inline: -0.75rem;
		padding: 0.375rem 0.75rem;
		border-radius: 0.375rem;
		font-size: 0.875rem;
		line-height: 1.35;
		color: #52525b;
		text-decoration: none;
		overflow-wrap: anywhere;
		transition:
			color 150ms cubic-bezier(0.2, 0, 0, 1),
			background-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	@container (min-width: 56rem) {
		.rail--nav .link {
			margin-inline: 0;
		}
		.rail--nav .group-title {
			padding-inline: 0.75rem;
		}
	}
	@media (hover: hover) {
		.link:hover {
			color: #09090b;
			background: #fafafa;
		}
	}
	.link:active {
		background: #e4e4e7;
		transition-duration: 80ms;
	}
	.link[data-current] {
		color: #09090b;
		font-weight: 500;
		background: #f4f4f5;
	}
	@media (pointer: coarse) {
		.link {
			min-block-size: 2.75rem;
		}
	}

	/* The contents list: no fills, the current section by ink and weight alone. */
	.link--toc {
		margin-inline: 0;
		padding-inline: 0;
	}
	.link--toc,
	.link--toc[data-current],
	.link--toc:active {
		background: none;
	}
	@media (hover: hover) {
		.link--toc:hover {
			background: none;
		}
	}
	.link:focus-visible,
	.row-title:focus-visible,
	.table-scroll:focus-visible,
	.code:focus-visible,
	.ghost:focus-visible {
		outline: 2px solid #18181b;
		outline-offset: 2px;
	}

	/* Article: headings and media take the column; running text keeps its measure. */
	.eyebrow {
		margin: 0;
		font-size: 0.75rem;
		line-height: 1;
		font-weight: 600;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: #52525b;
	}
	.title {
		margin: 0.5rem 0 0;
		max-inline-size: 42rem;
		font-size: clamp(1.875rem, 1.6rem + 1vw, 2.25rem);
		line-height: 1.15;
		font-weight: 600;
		letter-spacing: -0.02em;
		text-wrap: balance;
		overflow-wrap: break-word;
	}
	.title--app {
		margin: 0;
		font-size: 1.5rem;
		line-height: 1.2;
	}
	.lede {
		margin: 1rem 0 0;
		max-inline-size: 36rem;
		font-size: 1.125rem;
		line-height: 1.55;
		letter-spacing: -0.01em;
		text-wrap: pretty;
		color: #52525b;
		overflow-wrap: anywhere;
	}
	.heading {
		margin: 2.5rem 0 0;
		font-size: 1.125rem;
		line-height: 1.3;
		font-weight: 600;
		letter-spacing: -0.015em;
		scroll-margin-top: calc(var(--header-height) + 2rem);
	}
	.body,
	.steps {
		margin: 0.75rem 0 0;
		max-inline-size: 30rem;
		font-size: 1rem;
		line-height: 1.6;
		text-wrap: pretty;
		color: #52525b;
	}
	.body + .body {
		margin-top: 1rem;
	}
	.steps {
		padding-inline-start: 1.25rem;
		list-style: decimal;
	}
	.steps li + li {
		margin-top: 0.5rem;
	}
	.steps li::marker {
		color: #71717a;
		font-variant-numeric: tabular-nums;
	}
	strong {
		font-weight: 500;
		color: #09090b;
	}
	.num {
		font-variant-numeric: tabular-nums;
	}
	.inline {
		font-family: ui-monospace, monospace;
		font-size: 0.875em;
		color: #09090b;
	}

	/* Wide content: each scroller owns its overflow, so the main track never widens. */
	.table-scroll {
		margin-top: 1rem;
		overflow-x: auto;
		border-radius: 0.75rem;
		box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.08);
	}
	table {
		inline-size: 100%;
		min-inline-size: 44rem;
		border-collapse: collapse;
		font-size: 0.875rem;
		line-height: 1.35;
	}
	th,
	td {
		padding: 0.75rem 1rem;
		text-align: start;
		white-space: nowrap;
	}
	thead th {
		font-size: 0.75rem;
		font-weight: 500;
		color: #52525b;
		background: #fafafa;
		box-shadow: inset 0 -1px 0 rgb(0 0 0 / 0.08);
	}
	tbody tr + tr > * {
		box-shadow: inset 0 1px 0 rgb(0 0 0 / 0.06);
	}
	tbody th {
		font-weight: 500;
	}
	td {
		color: #52525b;
		text-align: end;
	}
	.code {
		margin: 1rem 0 0;
		padding: 1rem;
		overflow-x: auto;
		border-radius: 0.75rem;
		background: #18181b;
		color: #f4f4f5;
		font-family: ui-monospace, monospace;
		font-size: 0.8125rem;
		line-height: 1.6;
	}

	/* Course filters */
	.filters {
		display: grid;
		gap: 1.5rem;
	}
	.filters-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		min-block-size: 2.25rem;
	}
	.filters-title {
		margin: 0;
		font-size: 0.875rem;
		font-weight: 600;
	}
	fieldset {
		margin: 0;
		padding: 0;
		border: 0;
		min-inline-size: 0;
	}
	.check {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		min-block-size: 2.25rem;
		font-size: 0.875rem;
		color: #18181b;
		cursor: pointer;
	}
	@media (pointer: coarse) {
		.check {
			min-block-size: 2.75rem;
		}
	}
	.check input {
		inline-size: 1rem;
		block-size: 1rem;
		margin: 0;
		accent-color: #18181b;
	}
	.ghost {
		min-block-size: 2.25rem;
		padding: 0 0.75rem;
		margin-inline-end: -0.75rem;
		border: 0;
		border-radius: 0.375rem;
		background: none;
		font: inherit;
		font-size: 0.875rem;
		font-weight: 500;
		color: #52525b;
		cursor: pointer;
		transition:
			color 150ms cubic-bezier(0.2, 0, 0, 1),
			background-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	@media (hover: hover) {
		.ghost:hover:enabled {
			color: #09090b;
			background: #fafafa;
		}
	}
	.ghost:active:enabled {
		background: #e4e4e7;
		transition-duration: 80ms;
	}
	.ghost:disabled {
		color: #71717a;
		cursor: default;
	}
	@media (pointer: coarse) {
		.ghost {
			min-block-size: 2.75rem;
		}
	}
	.listing-head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.5rem 1rem;
	}
	.meta {
		margin: 0;
		font-size: 0.8125rem;
		line-height: 1.35;
		color: #71717a;
	}
	.rows {
		margin: 1.5rem 0 0;
		padding: 0;
		list-style: none;
		border-block: 1px solid rgb(0 0 0 / 0.08);
	}
	.row {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 1rem;
		padding-block: 1rem;
	}
	.row + .row {
		border-top: 1px solid rgb(0 0 0 / 0.08);
	}
	.row-main {
		display: grid;
		gap: 0.25rem;
		min-inline-size: 0;
	}
	.row-title {
		font-size: 1rem;
		line-height: 1.35;
		font-weight: 500;
		color: #09090b;
		text-decoration: none;
		border-radius: 0.25rem;
	}
	@media (hover: hover) {
		.row-title:hover {
			text-decoration: underline;
			text-underline-offset: 3px;
			text-decoration-thickness: 1px;
		}
	}
	/* A 44 px target under a coarse pointer, without changing the row's rhythm. */
	@media (pointer: coarse) {
		.row-title {
			display: inline-block;
			padding-block: 0.6875rem;
			margin-block: -0.6875rem;
		}
	}
	.price {
		font-size: 1rem;
		font-weight: 500;
	}
	.empty {
		margin: 1.5rem 0 0;
		padding-block: 2rem;
		border-block: 1px solid rgb(0 0 0 / 0.08);
		font-size: 0.875rem;
		color: #52525b;
	}

	/* Bakery: rows divided between themselves; the layout's hairline closes the group. */
	.menu {
		margin: 2rem 0 0;
		padding: 0;
		max-inline-size: 36rem;
		list-style: none;
		border-top: 1px solid rgb(0 0 0 / 0.08);
	}
	.menu li {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		padding-block: 0.75rem;
		font-size: 1rem;
		line-height: 1.5;
	}
	.menu li + li {
		border-top: 1px solid rgb(0 0 0 / 0.08);
	}
	.details dl {
		margin: 0;
	}
	.details dl > div {
		display: grid;
		grid-template-columns: 5rem minmax(0, 1fr);
		gap: 1rem;
		padding-block: 0.75rem;
		font-size: 0.875rem;
		line-height: 1.45;
	}
	.details dl > div + div {
		border-top: 1px solid rgb(0 0 0 / 0.06);
	}
	.details dt {
		color: #52525b;
	}
	.details dd {
		margin: 0;
		color: #18181b;
	}

	/* Arabic: no tracking, no caps. */
	.stage:dir(rtl) .eyebrow,
	.stage:dir(rtl) .title,
	.stage:dir(rtl) .lede,
	.stage:dir(rtl) .heading,
	.stage:dir(rtl) .brand {
		letter-spacing: 0;
		text-transform: none;
	}
	.stage:dir(rtl) .eyebrow {
		font-size: 0.8125rem;
		font-weight: 500;
	}

	@media (prefers-reduced-motion: reduce) {
		.link,
		.ghost {
			transition: none;
		}
	}
</style>
