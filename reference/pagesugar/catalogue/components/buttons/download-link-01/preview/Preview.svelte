<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: DownloadLink, fixture }: Props = $props();

	const p = $derived(fixture.props);
	const uid = $props.id();
	/* The consumer's page owns direction; the preview sets it only for the RTL fixture. */
	const rtl = $derived(fixture.id === 'rtl');

	type File = {
		href: string;
		title: string;
		filename?: string;
		format?: string;
		size?: string;
		description?: string;
	};

	const planDocs: File[] = [
		{
			href: '/files/halcyon-security-overview.pdf',
			title: 'Security overview',
			filename: 'halcyon-security-overview.pdf',
			format: 'PDF',
			size: '2.8 MB'
		},
		{
			href: '/files/halcyon-dpa-2026.docx',
			title: 'Data processing agreement',
			filename: 'halcyon-dpa-2026.docx',
			format: 'DOCX',
			size: '96 KB'
		}
	];

	const assets: File[] = [
		{
			href: '/files/halcyon-4.2.0-windows-x64.exe',
			title: 'Halcyon 4.2 for Windows',
			filename: 'halcyon-4.2.0-windows-x64.exe',
			format: 'EXE',
			size: '98.6 MB'
		},
		{
			href: '/files/halcyon-4.2.0-linux-amd64.deb',
			title: 'Halcyon 4.2 for Linux',
			filename: 'halcyon-4.2.0-linux-amd64.deb',
			format: 'DEB',
			size: '94.1 MB'
		},
		{
			href: '/files/halcyon-4.2.0-source.tar.gz',
			title: 'Source code',
			filename: 'halcyon-4.2.0-source.tar.gz',
			format: 'TAR.GZ',
			size: '7.9 MB'
		}
	];

	const forms: File[] = [
		{
			href: '/files/harbour-dental-medical-history.pdf',
			title: 'Medical history',
			filename: 'harbour-dental-medical-history.pdf',
			format: 'PDF',
			size: '210 KB',
			description: 'Medicines and allergies. Your dentist goes through it with you.'
		},
		{
			href: '/files/harbour-dental-fees-2026.pdf',
			title: 'Treatment fees, 2026',
			filename: 'harbour-dental-fees-2026.pdf',
			format: 'PDF',
			size: '95 KB',
			description: 'Check-ups, hygiene visits and fillings, with and without cover.'
		}
	];

	const guides: File[] = [
		{
			href: '/files/halcyon-guest-access-guide.pdf',
			title: 'Share a roadmap with guests',
			filename: 'halcyon-guest-access-guide.pdf',
			format: 'PDF',
			size: '2.1 MB',
			description:
				'What guests can see and comment on, and how to take access back when a project ends.'
		}
	];

	const arabicDocs: File[] = [
		{
			href: '/files/halcyon-security-overview-ar.pdf',
			title: 'نظرة عامة على الأمان',
			filename: 'halcyon-security-overview-ar.pdf',
			format: 'PDF',
			size: '2.9 ميغابايت'
		}
	];
</script>

<div class="stage" dir={rtl ? 'rtl' : undefined} lang={rtl ? 'ar' : undefined}>
	{#if fixture.id === 'default' || fixture.id === 'rtl'}
		<section class="panel" aria-labelledby="{uid}-title">
			<header class="head">
				<h2 class="title" id="{uid}-title">{rtl ? 'مستندات الخطط' : 'Plan documents'}</h2>
				<p class="text">
					{rtl
						? 'كل ما يطلبه فريق المشتريات قبل الاشتراك في خطة Team أو Business.'
						: 'What procurement usually asks for before a Team or Business plan.'}
				</p>
			</header>
			<ul class="list">
				<li><DownloadLink {...p} /></li>
				{#each rtl ? arabicDocs : planDocs as file (file.href)}
					<li><DownloadLink {...file} /></li>
				{/each}
			</ul>
		</section>
	{:else if fixture.id === 'list'}
		<section class="panel" aria-labelledby="{uid}-title">
			<header class="head">
				<h2 class="title" id="{uid}-title">Halcyon desktop 4.2.0</h2>
				<p class="text">Released 14 October 2026. Each installer updates itself after this one.</p>
			</header>
			<ul class="list">
				<li><DownloadLink {...p} /></li>
				{#each assets as file (file.href)}
					<li><DownloadLink {...file} /></li>
				{/each}
			</ul>
		</section>
	{:else if fixture.id === 'button'}
		<section class="pitch" aria-labelledby="{uid}-title">
			<h2 class="pitch-title" id="{uid}-title">Every plan on one page</h2>
			<p class="pitch-text">
				Starter is free for three people. Team is $12 and Business $24 per seat each month. The
				price list has the full comparison, ready to forward.
			</p>
			<div class="pitch-action"><DownloadLink {...p} /></div>
		</section>
	{:else if fixture.id === 'card'}
		<section class="cards-wrap" aria-labelledby="{uid}-title">
			<h2 class="title" id="{uid}-title">Guides</h2>
			<ul class="cards">
				<li><DownloadLink {...p} /></li>
				{#each guides as file (file.href)}
					<li><DownloadLink {...file} variant="card" /></li>
				{/each}
			</ul>
		</section>
	{:else if fixture.id === 'clinic'}
		<section class="panel" aria-labelledby="{uid}-title">
			<header class="head">
				<h2 class="title" id="{uid}-title">Before your first visit</h2>
				<p class="text">Harbour Dental, 12 Quay Street. Print these and bring them with you.</p>
			</header>
			<ul class="list">
				<li><DownloadLink {...p} /></li>
				{#each forms as file (file.href)}
					<li><DownloadLink {...file} /></li>
				{/each}
			</ul>
		</section>
	{:else}
		<div class="panel single">
			<DownloadLink {...p} />
		</div>
	{/if}
</div>

<style>
	/* Scoped CSS: the preview stylesheet scans only the exported source, not this wrapper. */
	.stage {
		width: 100%;
		max-width: 36rem;
		color: #18181b;
	}
	.panel {
		border-radius: 12px;
		background: #fff;
		box-shadow:
			0 0 0 1px rgb(0 0 0 / 0.08),
			0 1px 2px rgb(0 0 0 / 0.04);
	}
	.head {
		padding: 20px 16px 12px;
	}
	.title {
		margin: 0;
		font-size: 16px;
		line-height: 1.3;
		font-weight: 600;
		letter-spacing: -0.011em;
		text-wrap: balance;
	}
	.text {
		margin: 4px 0 0;
		font-size: 14px;
		line-height: 1.5;
		color: #52525b;
		text-wrap: pretty;
	}
	.list {
		margin: 0;
		padding: 0 4px 4px;
		list-style: none;
	}
	.single {
		padding: 4px;
	}
	.pitch {
		padding: 32px 24px;
		border-radius: 12px;
		background: #fff;
		box-shadow:
			0 0 0 1px rgb(0 0 0 / 0.08),
			0 1px 2px rgb(0 0 0 / 0.04);
	}
	.pitch-title {
		margin: 0;
		font-size: 24px;
		line-height: 1.2;
		font-weight: 600;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}
	.pitch-text {
		margin: 12px 0 0;
		max-width: 30em;
		font-size: 15px;
		line-height: 1.55;
		color: #52525b;
		text-wrap: pretty;
	}
	.pitch-action {
		margin-top: 24px;
	}
	.cards-wrap .title {
		margin-bottom: 12px;
	}
	.cards {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
		gap: 16px;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.cards li {
		display: flex;
	}
	[dir='rtl'] .title {
		letter-spacing: 0;
	}
</style>
