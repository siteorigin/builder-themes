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
		value: unknown;
		fallback?: string;
	}

	interface Scene {
		value?: unknown;
		locale: string;
		options?: Intl.NumberFormatOptions;
		scene?: 'specimen' | 'prose' | 'stat' | 'table';
		caption?: string;
		locales?: string[];
		title?: string;
		before?: string;
		after?: string;
		label?: string;
		note?: string;
		rows?: Row[];
		column?: string;
		dir?: string;
		lang?: string;
	}

	let { component: Subject, fixture }: Props = $props();

	/*
	 * A formatted number is an inline primitive, so this wrapper plays the surface around it: a
	 * type specimen, a sentence, a stat, a price list. JSON has no NaN or bigint, so fixtures
	 * spell them "NaN" and "123n" and the wrapper turns them back into values.
	 */
	const scene = $derived(fixture.props as unknown as Scene);
	const decode = (value: unknown) => {
		if (value === 'NaN') return NaN;
		if (typeof value === 'string' && /^-?\d+n$/.test(value)) return BigInt(value.slice(0, -1));
		return value;
	};
	const dir = $derived(scene.dir === 'rtl' ? 'rtl' : undefined);
	const lang = $derived(typeof scene.lang === 'string' ? scene.lang : undefined);

	/**
	 * Parts the scenes set quieter than the digits. A compact value keeps its whole mantissa
	 * (the 1.5 of 1.5M) in full ink and quiets only the suffix; anything else quiets its fraction.
	 */
	const SYMBOLS = ['currency', 'unit', 'compact', 'percentSign'];
	const quietTypes = (parts: Intl.NumberFormatPart[]) =>
		new Set(
			parts.some((p) => p.type === 'compact') ? SYMBOLS : [...SYMBOLS, 'decimal', 'fraction']
		);
</script>

{#snippet quiet(parts: Intl.NumberFormatPart[])}
	{@const muted = quietTypes(parts)}
	{#each parts as part, i (i)}{#if muted.has(part.type)}<span class="quiet">{part.value}</span
			>{:else}{part.value}{/if}{/each}
{/snippet}

<div class="band" data-fixture={fixture.id} {dir} {lang}>
	<div class="stage" data-column={scene.column ?? 'wide'}>
		{#if scene.scene === 'specimen'}
			<div class="specimen">
				<div class="lead">
					<p class="caption">{scene.caption}</p>
					<p class="display">
						<Subject
							value={decode(scene.value)}
							locale={scene.locale}
							options={scene.options}
							parts={quiet}
						/>
					</p>
					<p class="source"><code>value={String(scene.value)}</code></p>
				</div>
				<ul class="ledger">
					{#each scene.locales ?? [] as code (code)}
						<li class="ledger-row">
							<code class="ledger-locale">{code}</code>
							<Subject
								value={decode(scene.value)}
								locale={code}
								options={scene.options}
								class="ledger-value"
							/>
						</li>
					{/each}
				</ul>
			</div>
		{:else if scene.scene === 'prose'}
			<article class="prose">
				<h2 class="title">{scene.title}</h2>
				<p class="body">
					{scene.before}
					<Subject value={decode(scene.value)} locale={scene.locale} options={scene.options} />
					{scene.after}
				</p>
			</article>
		{:else if scene.scene === 'stat'}
			<div class="stat">
				<p class="caption">{scene.label}</p>
				<p class="figure">
					<Subject
						value={decode(scene.value)}
						locale={scene.locale}
						options={scene.options}
						parts={quiet}
					/>
				</p>
				{#if scene.note}<p class="note">{scene.note}</p>{/if}
			</div>
		{:else}
			<section class="table">
				<h2 class="caption">{scene.title}</h2>
				<dl class="rows">
					{#each scene.rows ?? [] as row (row.label)}
						<div class="row">
							<dt>{row.label}</dt>
							<dd>
								<Subject
									value={decode(row.value)}
									locale={scene.locale}
									options={scene.options}
									fallback={row.fallback}
								/>
							</dd>
						</div>
					{/each}
				</dl>
			</section>
		{/if}
	</div>
</div>

<style>
	/* Scoped CSS so the scene does not depend on the preview stylesheet scanning this file. */
	.band {
		color: #09090b;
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

	.stage[data-column='narrow'] > * {
		max-width: 20rem;
	}

	p,
	h2,
	dl,
	dd,
	ul {
		margin: 0;
	}

	.caption {
		font-size: 0.8125rem;
		font-weight: 600;
		line-height: 1.35;
		color: #52525b;
	}

	.quiet {
		color: #71717a;
	}

	/* Specimen: the formatted value is the anchor; the ledger answers it on the right. */
	.specimen {
		display: grid;
		gap: 3rem;
	}

	@media (min-width: 1024px) {
		.specimen {
			grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
			align-items: end;
			column-gap: 4rem;
		}
	}

	.display {
		margin-top: 0.75rem;
		font-size: clamp(2.25rem, 8.5vw, 4.5rem);
		font-weight: 600;
		line-height: 1.05;
		letter-spacing: -0.02em;
	}

	/* Tracking tightens with size: −0.02 em at the 36 px phone size, −0.03 em at display size. */
	@media (min-width: 640px) {
		.display {
			letter-spacing: -0.03em;
		}
	}

	.source {
		margin-top: 1rem;
		font-size: 0.8125rem;
		line-height: 1.35;
		color: #71717a;
	}

	code {
		font-family: ui-monospace, 'JetBrains Mono', SFMono-Regular, Menlo, monospace;
		font-size: 0.75rem;
	}

	.ledger {
		padding: 0;
		list-style: none;
		border-top: 1px solid rgb(0 0 0 / 0.08);
	}

	.ledger-row {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 1rem;
		padding-block: 0.75rem;
		border-bottom: 1px solid rgb(0 0 0 / 0.08);
		font-size: 1.125rem;
		line-height: 1.5;
	}

	.ledger-locale {
		color: #71717a;
	}

	/* Stat: the figure at stat scale with its label above and a muted note below. */
	.stat .figure {
		margin-top: 0.5rem;
		font-size: clamp(2.25rem, 6vw, 3.5rem);
		font-weight: 600;
		line-height: 1.1;
		letter-spacing: -0.025em;
	}

	.stage[data-column='narrow'] .figure {
		font-size: 1.5rem;
		letter-spacing: -0.02em;
	}

	.note {
		max-width: 30em;
		margin-top: 0.75rem;
		font-size: 1rem;
		line-height: 1.5;
		text-wrap: pretty;
		color: #52525b;
	}

	/* Prose: the number inherits the paragraph's size, weight and colour. */
	.prose {
		max-width: 36rem;
	}

	.title {
		font-size: 1.25rem;
		font-weight: 600;
		line-height: 1.3;
		letter-spacing: -0.016em;
	}

	.body {
		margin-top: 0.75rem;
		font-size: 1.125rem;
		line-height: 1.6;
		text-wrap: pretty;
		color: #52525b;
	}

	/*
	 * Table: a title rail beside a hairline list of rows, values right-aligned in tabular
	 * figures. On a phone the title sits above rows that span the column.
	 */
	.table {
		display: grid;
		gap: 0.75rem;
	}

	@media (min-width: 768px) {
		.table {
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
			column-gap: 4rem;
			align-items: start;
		}

		/* The rail's caption sits level with the first row's text, not above its hairline. */
		.table .caption {
			padding-block-start: 0.75rem;
			line-height: 1.5rem;
		}
	}

	.rows {
		border-top: 1px solid rgb(0 0 0 / 0.08);
	}

	.row {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 1rem;
		padding-block: 0.75rem;
		border-bottom: 1px solid rgb(0 0 0 / 0.08);
		font-size: 1rem;
		line-height: 1.5;
	}

	.row dt {
		color: #52525b;
	}

	.row dd {
		font-weight: 600;
		text-align: end;
	}

	.band[dir='rtl'] .caption,
	.band[dir='rtl'] .title {
		letter-spacing: 0;
	}
</style>
