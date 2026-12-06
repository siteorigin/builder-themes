<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	/** One avatar as a fixture describes it: the component's own props. */
	interface AvatarSpec {
		name: string;
		src?: string;
		size?: string;
		shape?: string;
		status?: string;
		statusLabel?: string;
		initials?: string;
		fallback?: string;
		lang?: string;
		decorative?: boolean;
	}

	interface Row extends AvatarSpec {
		role?: string;
		note?: string;
		time?: string;
		body?: string;
	}

	interface SpecimenRow {
		rail: string;
		railNote?: string;
		avatars: AvatarSpec[];
	}

	interface Scene {
		scene?: string;
		title?: string;
		intro?: string;
		rows?: Row[];
		specimens?: SpecimenRow[];
		dir?: string;
		lang?: string;
	}

	let { component: Subject, fixture }: Props = $props();

	/*
	 * An avatar is a primitive, so this wrapper plays the surfaces it lives in: a panel of
	 * members beside their names, a comment thread, and specimen rows naming each case.
	 */
	const scene = $derived(fixture.props as Scene);
	const dir = $derived(scene.dir === 'rtl' ? 'rtl' : undefined);
	const lang = $derived(typeof scene.lang === 'string' ? scene.lang : undefined);
</script>

<div class="band" data-fixture={fixture.id} {dir} {lang}>
	<div class="stage">
		{#if scene.scene === 'members' && scene.rows}
			<section class="panel" aria-label={scene.title}>
				<div class="panel-intro">
					<h2 class="panel-title">{scene.title}</h2>
					{#if scene.intro}<p class="panel-text">{scene.intro}</p>{/if}
				</div>
				<ul class="panel-rows">
					{#each scene.rows as row (row.name)}
						<li class="member">
							<Subject {...row} size={row.size ?? 'md'} decorative />
							<div class="member-text">
								<p class="member-name">{row.name}</p>
								{#if row.note}<p class="member-note">{row.note}</p>{/if}
							</div>
							{#if row.role}<p class="member-role">{row.role}</p>{/if}
						</li>
					{/each}
				</ul>
			</section>
		{:else if scene.scene === 'thread' && scene.rows}
			<section class="thread" aria-label={scene.title}>
				<h2 class="thread-title">{scene.title}</h2>
				<ol class="thread-list">
					{#each scene.rows as row, index (index)}
						<li class="comment">
							<Subject {...row} size={row.size ?? 'sm'} decorative />
							<div class="comment-text">
								<p class="comment-meta">
									<span class="comment-author">{row.name}</span>
									{#if row.time}<span class="comment-time">{row.time}</span>{/if}
								</p>
								<p class="comment-body">{row.body}</p>
							</div>
						</li>
					{/each}
				</ol>
			</section>
		{:else if scene.scene === 'specimen' && scene.specimens}
			<ul class="specimen">
				{#each scene.specimens as row (row.rail)}
					<li class="specimen-row">
						<p class="rail" lang="en">
							<span class="rail-label">{row.rail}</span>
							{#if row.railNote}<span class="rail-note">{row.railNote}</span>{/if}
						</p>
						<div class="specimen-avatars">
							{#each row.avatars as avatar, index (index)}
								<Subject {...avatar} />
							{/each}
						</div>
					</li>
				{/each}
			</ul>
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

	/*
	 * A settings-style split: the title and a sentence on the left, one bordered panel of
	 * hairline-divided member rows on the right.
	 */
	.panel {
		display: grid;
		gap: 1.5rem;
	}

	@media (min-width: 1024px) {
		.panel {
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
			gap: 4rem;
		}
	}

	.panel-title,
	.thread-title {
		margin: 0;
		font-size: 1.125rem;
		font-weight: 600;
		line-height: 1.3;
		letter-spacing: -0.015em;
		text-wrap: balance;
	}

	.panel-text {
		margin: 0.5rem 0 0;
		max-width: 22rem;
		font-size: 0.875rem;
		line-height: 1.5;
		text-wrap: pretty;
		color: #52525b;
	}

	.panel-rows {
		margin: 0;
		padding: 0;
		list-style: none;
		border: 1px solid rgb(0 0 0 / 0.08);
		border-radius: 0.75rem;
	}

	/*
	 * Avatar, identity, role. The avatar tops out with the name so a long name grows downward
	 * from it; the role sits level with the avatar's centre. Below 640 px the role moves under
	 * the identity text so the name keeps the width.
	 */
	.member {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto;
		grid-template-areas: 'avatar text role';
		align-items: start;
		column-gap: 0.75rem;
		padding: 0.75rem 1rem;
	}

	.member + .member {
		border-top: 1px solid rgb(0 0 0 / 0.08);
	}

	.member > :global(.avatar) {
		grid-area: avatar;
	}

	.member-text {
		grid-area: text;
		min-width: 0;
	}

	.member-name {
		margin: 0;
		font-size: 0.875rem;
		font-weight: 500;
		line-height: 1.25rem;
		overflow-wrap: anywhere;
	}

	.member-note {
		margin: 0;
		font-size: 0.8125rem;
		line-height: 1.25rem;
		color: #71717a;
		overflow-wrap: anywhere;
	}

	.member-role {
		grid-area: role;
		margin: 0.625rem 0 0;
		font-size: 0.8125rem;
		line-height: 1.25rem;
		color: #52525b;
	}

	@media (max-width: 639px) {
		.member {
			grid-template-columns: auto minmax(0, 1fr);
			grid-template-areas: 'avatar text' '. role';
		}

		.member-role {
			margin: 0.25rem 0 0;
		}
	}

	/* A comment thread on a board card: the avatar beside each author's name. */
	.thread {
		max-width: 36rem;
	}

	.thread-list {
		display: grid;
		gap: 1.25rem;
		margin: 1.25rem 0 0;
		padding: 0;
		list-style: none;
	}

	.comment {
		display: flex;
		align-items: flex-start;
		gap: 0.75rem;
	}

	.comment-text {
		min-width: 0;
	}

	.comment-meta {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0 0.5rem;
		margin: 0;
		font-size: 0.875rem;
		line-height: 2rem;
	}

	.comment-author {
		font-weight: 500;
	}

	.comment-time {
		font-size: 0.75rem;
		color: #71717a;
	}

	.comment-body {
		margin: 0;
		max-width: 30em;
		font-size: 0.875rem;
		line-height: 1.5;
		text-wrap: pretty;
		color: #52525b;
	}

	[dir='rtl'] :is(.panel-title, .thread-title) {
		letter-spacing: 0;
	}

	/* Japanese breaks at phrase boundaries where the browser can find them. */
	@supports (word-break: auto-phrase) {
		.band:lang(ja) :is(.panel-text, .comment-body) {
			word-break: auto-phrase;
		}
	}

	/* Specimen rows: a rail naming the case, the avatars beside it. */
	.specimen {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.specimen-row {
		display: grid;
		grid-template-columns: 7rem minmax(0, 1fr);
		align-items: center;
		gap: 1.5rem;
		padding-block: 0.75rem;
	}

	.specimen-row + .specimen-row {
		border-top: 1px solid rgb(0 0 0 / 0.06);
	}

	.rail {
		display: flex;
		flex-direction: column;
		gap: 0.125rem;
		margin: 0;
		font-size: 0.75rem;
		line-height: 1.35;
	}

	.rail-label {
		font-family: ui-monospace, 'JetBrains Mono', SFMono-Regular, Menlo, monospace;
		font-weight: 500;
	}

	.rail-note {
		color: #71717a;
	}

	.specimen-avatars {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 1rem;
	}

	@media (max-width: 479px) {
		.specimen-row {
			grid-template-columns: minmax(0, 1fr);
			gap: 0.75rem;
		}
	}
</style>
