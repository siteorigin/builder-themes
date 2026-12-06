<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	interface Row {
		label: string;
		note?: string;
		[prop: string]: unknown;
	}

	let { component: Subject, fixture }: Props = $props();

	/*
	 * The wrapper plays the place a lockup lives: the start of a site header, the top of a
	 * sign-in card, a footer, a dark footer band, or a specimen list with a rail naming each
	 * size. It also supplies the inline SVG mark, which a JSON fixture cannot hold.
	 */
	const scene = $derived(fixture.props as Record<string, unknown> & { rows?: Row[] });
	/** Fields that describe the scene, not the component. */
	const SCENE_KEYS = new Set(['scene', 'rows', 'dir', 'lang', 'logoSnippet', 'framed']);
	const ROW_KEYS = new Set(['label', 'note']);
	const without = (source: Record<string, unknown>, keys: Set<string>) =>
		Object.fromEntries(Object.entries(source).filter(([key]) => !keys.has(key)));
	const shared = $derived({
		...without(scene, SCENE_KEYS),
		...(scene.logoSnippet ? { logo: halcyonMark } : {})
	});
	const rowProps = (row: Row) => ({ ...shared, ...without(row, ROW_KEYS) });
	const kind = $derived(typeof scene.scene === 'string' ? scene.scene : 'header');
	const dir = $derived(scene.dir === 'rtl' ? 'rtl' : undefined);
	const lang = $derived(typeof scene.lang === 'string' ? scene.lang : undefined);
	const arabic = $derived(lang === 'ar');
	const japanese = $derived(lang === 'ja');
</script>

{#snippet halcyonMark()}
	<svg viewBox="0 0 32 32" fill="currentColor" focusable="false">
		<rect width="32" height="32" rx="8" />
		<path d="M9.5 19.5a6.5 6.5 0 0 1 13 0Z" fill="var(--scene-canvas)" />
		<rect x="7" y="21.5" width="18" height="2" rx="1" fill="var(--scene-canvas)" />
	</svg>
{/snippet}

<div class="scene" data-fixture={fixture.id} data-scene={kind} {dir} {lang}>
	{#if kind === 'rows' && scene.rows}
		<div class="stage">
			<ul class="specimen">
				{#each scene.rows as row (row.label)}
					<li class="row">
						<p class="rail">
							<span class="rail-label">{row.label}</span>
							{#if row.note}<span class="rail-note">{row.note}</span>{/if}
						</p>
						<div><Subject {...rowProps(row)} /></div>
					</li>
				{/each}
			</ul>
		</div>
	{:else if kind === 'auth'}
		<div class="stage stage--centre">
			<div class="card">
				<Subject {...shared} />
				<div class="form" aria-hidden="true">
					<p class="card-title">
						{japanese ? '会員ページにログイン' : 'Sign in to your workspace'}
					</p>
					<span class="label">{japanese ? 'メールアドレス' : 'Email'}</span>
					<span class="field"></span>
					<span class="label">{japanese ? 'パスワード' : 'Password'}</span>
					<span class="field"></span>
					<span class="button">{japanese ? 'ログイン' : 'Sign in'}</span>
				</div>
			</div>
		</div>
	{:else if kind === 'footer' || kind === 'dark'}
		<div class="stage stage--footer">
			<div class="footer">
				<Subject {...shared} />
				<p class="small-print">
					{kind === 'dark' ? '© 2026 Halcyon Labs' : '© 2026 Fernhill Bakery'}
				</p>
			</div>
		</div>
	{:else}
		<div class="page" data-framed={scene.framed ? '' : undefined}>
			<div class="rule">
				<div class="bar">
					<Subject {...shared} />
					<p class="nav" aria-hidden="true">
						{#if arabic}
							<span>القائمة</span><span>الطلبات</span><span>زورونا</span>
						{:else if fixture.id === 'with-tagline' || fixture.id === 'wide-mark'}
							<span>Menu</span><span>Orders</span><span>Visit</span>
						{:else if fixture.id === 'long-name'}
							<span>Timetable</span><span>Lessons</span><span>Visit</span>
						{:else}
							<span>Product</span><span>Pricing</span><span>Sign in</span>
						{/if}
					</p>
				</div>
			</div>
		</div>
	{/if}
</div>

<style>
	/* Scoped CSS so the scene does not depend on the preview stylesheet scanning this file. */
	.scene {
		--scene-canvas: #ffffff;
		background: var(--scene-canvas);
		color: #09090b;
	}

	.scene[data-scene='auth'],
	.scene[data-scene='rows'] {
		--scene-canvas: #fafafa;
	}

	.scene[data-scene='dark'] {
		--scene-canvas: #09090b;
		color: #fafafa;
	}

	.stage {
		box-sizing: border-box;
		max-width: 72rem;
		margin: 0 auto;
		padding: 4rem 1rem;
	}

	@media (min-width: 640px) {
		.stage {
			padding: 6rem 2rem;
		}
	}

	/* A site header: the lockup leads, a few quiet labels stand in for the navigation. */
	.page {
		padding-block-end: 8rem;
		background: linear-gradient(#fafafa, #fafafa) no-repeat 0 100% / 100% 8rem;
	}

	.bar {
		box-sizing: border-box;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1.5rem;
		max-width: 72rem;
		margin: 0 auto;
		padding: 0.75rem 1rem;
	}

	/* The rule runs the full width of the page, like the band beneath it. */
	.page > .rule {
		border-block-end: 1px solid rgb(0 0 0 / 0.08);
	}

	@media (min-width: 640px) {
		.bar {
			padding-inline: 2rem;
		}
	}

	.nav {
		display: none;
		gap: 2rem;
		margin: 0;
		font-size: 0.875rem;
		font-weight: 500;
		color: #52525b;
		white-space: nowrap;
	}

	@media (min-width: 768px) {
		.nav {
			display: flex;
		}
	}

	/*
	 * The default, framed: the same header bar lifted onto the page as one hairline panel, so the
	 * thumbnail shows the lockup where it lives with the room around it it gets on a real site.
	 */
	.page[data-framed] {
		box-sizing: border-box;
		padding: 6rem 1rem;
		background: none;
	}

	.page[data-framed] > .rule {
		max-width: 56rem;
		margin: 0 auto;
		border: 0;
		border-radius: 0.75rem;
		background: #ffffff;
		box-shadow:
			0 0 0 1px rgb(0 0 0 / 0.06),
			0 1px 2px rgb(0 0 0 / 0.05),
			0 12px 40px rgb(0 0 0 / 0.06);
	}

	.page[data-framed] .bar {
		padding-inline: 1.5rem;
	}

	@media (min-width: 640px) {
		.page[data-framed] {
			padding: 8rem 2rem;
		}
	}

	.stage--centre {
		display: flex;
		justify-content: center;
	}

	/*
	 * A sign-in card: the stacked lockup opens it and the form below stays quiet, so the brand is
	 * the strongest mark on the card. The form is a picture of one, hidden from assistive tech.
	 */
	.card {
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		align-items: center;
		width: 100%;
		max-width: 24rem;
		padding: 2rem 1.5rem 1.5rem;
		border-radius: 1rem;
		background: #ffffff;
		box-shadow:
			0 0 0 1px rgb(0 0 0 / 0.06),
			0 1px 2px rgb(0 0 0 / 0.05),
			0 12px 40px rgb(0 0 0 / 0.06);
	}

	.form {
		display: flex;
		flex-direction: column;
		align-self: stretch;
		margin-block-start: 2rem;
		padding-block-start: 1.5rem;
		border-block-start: 1px solid rgb(0 0 0 / 0.08);
	}

	.card-title {
		margin: 0 0 1rem;
		font-size: 1rem;
		font-weight: 500;
		color: #09090b;
	}

	.label {
		margin-block-end: 0.5rem;
		font-size: 0.8125rem;
		font-weight: 500;
		color: #52525b;
	}

	.field,
	.button {
		box-sizing: border-box;
		display: block;
		height: 2.5rem;
		/* 16 px card corner minus 24 px inset: the concentric rule floors at 2 px (DESIGN §3.4). */
		border-radius: 2px;
	}

	.field {
		border: 1px solid #d4d4d8;
		margin-block-end: 1rem;
	}

	.button {
		display: flex;
		align-items: center;
		justify-content: center;
		margin-block-start: 0.5rem;
		border: 1px solid #d4d4d8;
		font-size: 0.875rem;
		font-weight: 500;
		color: #09090b;
	}

	.footer {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: space-between;
		gap: 1.5rem;
		padding-block-start: 2rem;
		border-block-start: 1px solid rgb(0 0 0 / 0.1);
	}

	.scene[data-scene='dark'] .footer {
		border-color: rgb(255 255 255 / 0.1);
	}

	.small-print {
		margin: 0;
		font-size: 0.8125rem;
		color: #71717a;
		font-variant-numeric: tabular-nums;
	}

	.scene[data-scene='dark'] .small-print {
		color: #a1a1aa;
	}

	.specimen {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.row {
		display: grid;
		gap: 0.75rem;
		padding-block: 1.5rem;
	}

	@media (min-width: 768px) {
		.row {
			grid-template-columns: 12rem minmax(0, 1fr);
			align-items: start;
			gap: 2rem;
		}
	}

	.rail {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 0.75rem;
		margin: 0;
		font-size: 0.75rem;
		line-height: 1.35;
	}

	@media (min-width: 768px) {
		.rail {
			flex-direction: column;
		}
	}

	.rail-label {
		font-family: ui-monospace, 'JetBrains Mono', SFMono-Regular, Menlo, monospace;
		font-weight: 500;
		color: #09090b;
	}

	.rail-note {
		color: #71717a;
	}
</style>
