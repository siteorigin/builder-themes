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
	 * The heading adds no section spacing of its own, so this wrapper plays the section around it:
	 * padding, a container, and for the default the template list it introduces. The rtl and cjk
	 * fixtures render in a translated page's direction and language.
	 */
	const uid = $props.id();
	const headingId = `${uid}-heading`;
	const dir = $derived(fixture.id === 'rtl' ? 'rtl' : undefined);
	const lang = $derived(fixture.id === 'rtl' ? 'ar' : fixture.id === 'cjk' ? 'ja' : undefined);

	const templates = [
		[
			'Product launch',
			'Six weeks from brief to release, with a review column.',
			'Board and timeline'
		],
		['Hiring pipeline', 'Applied, screening, interview and offer, with guest seats.', 'Board'],
		['Sprint board', 'Two-week sprints with backlog, doing, review and done.', 'Board'],
		['Client roadmap', 'A read-only timeline to share with a client.', 'Timeline']
	];
</script>

{#snippet booking()}
	<a class="booking" href="/book">Book a check-up</a>
{/snippet}

<section class="stage" {dir} {lang} aria-labelledby={headingId}>
	<div class="frame">
		{#if fixture.id === 'clinic'}
			<Subject {...fixture.props} id={headingId} action={booking} />
		{:else}
			<Subject {...fixture.props} id={headingId} />
		{/if}

		{#if fixture.id === 'default'}
			<ul class="rows" role="list">
				{#each templates as [name, summary, kind] (name)}
					<li class="row">
						<span class="name">{name}</span>
						<span class="summary">{summary}</span>
						<span class="kind">{kind}</span>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	/* Scoped CSS so the frame does not depend on the preview stylesheet scanning this file. */
	.stage {
		box-sizing: border-box;
		padding: 4rem 1rem;
		color: #18181b;
	}
	.frame {
		max-width: 72rem;
		margin: 0 auto;
	}
	@media (min-width: 640px) {
		.stage {
			padding: 6rem 1.5rem;
		}
	}
	@media (min-width: 1024px) {
		.stage {
			padding: 8rem 2rem;
		}
	}

	.rows {
		margin: 3rem 0 0;
		padding: 0;
		list-style: none;
		border-radius: 0.75rem;
		box-shadow: 0 0 0 1px rgb(0 0 0 / 0.08);
	}
	.row {
		display: grid;
		gap: 0.25rem;
		padding: 1rem 1.25rem;
		font-size: 0.875rem;
		line-height: 1.25rem;
	}
	.row + .row {
		border-top: 1px solid rgb(0 0 0 / 0.08);
	}
	.name {
		font-weight: 500;
	}
	.summary {
		color: #52525b;
	}
	.kind {
		color: #71717a;
		font-size: 0.8125rem;
	}
	@media (min-width: 768px) {
		.rows {
			margin-top: 4rem;
		}
		.row {
			grid-template-columns: 12rem minmax(0, 1fr) auto;
			gap: 1.5rem;
			align-items: baseline;
		}
	}

	.booking {
		display: inline-flex;
		min-height: 2.75rem;
		align-items: center;
		padding: 0 1.25rem;
		border-radius: 0.5rem;
		background: #18181b;
		color: #fff;
		font-size: 0.875rem;
		font-weight: 500;
		line-height: 1.25rem;
		text-decoration: none;
		transition: background-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	.booking:hover {
		background: #3f3f46;
	}
	.booking:focus-visible {
		outline: 2px solid #18181b;
		outline-offset: 2px;
	}
</style>
