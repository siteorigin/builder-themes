<script lang="ts">
	import type { Component, Snippet } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Subject, fixture }: Props = $props();

	/* The rtl and cjk fixtures render inside a translated page, as they would on a real site. */
	const dir = $derived(fixture.id === 'rtl' ? 'rtl' : undefined);
	const lang = $derived(fixture.id === 'rtl' ? 'he' : fixture.id === 'cjk' ? 'ja' : undefined);

	/*
	 * Snippets cannot live in JSON, so two fixtures get theirs here. The video-snippet fixture takes
	 * a clip with native controls that never plays on its own, and two paragraphs with a link (the
	 * clip is silent; one with speech would carry a captions track). The clinic and the audit log
	 * take a picture element: a close-up on phones, the whole surface from lg.
	 */
	const snippets = $derived(fixture.id === 'video-snippet');
	const pictures: Record<string, Snippet> = {
		'media-start': slotsPicture,
		'long-body': auditPicture
	};
	const picture = $derived(pictures[fixture.id]);
</script>

{#snippet timelineClip()}
	<video
		class="block h-auto w-full"
		src="/preview-media/feature-spotlight-01/halcyon-timeline.mp4"
		poster="/preview-media/feature-spotlight-01/halcyon-timeline-poster.webp"
		width="1440"
		height="1080"
		controls
		muted
		playsinline
		preload="metadata"
		aria-label="A Halcyon timeline where the Guest seats bar slides two weeks later, then back. No sound."
	></video>
{/snippet}

{#snippet slotsPicture()}
	<picture>
		<source
			media="(min-width: 1024px)"
			srcset="/preview-media/feature-spotlight-01/brook-street-slots.svg"
			width="1200"
			height="900"
		/>
		<img
			class="block h-auto w-full"
			src="/preview-media/feature-spotlight-01/brook-street-slots-phone.svg"
			alt="Today's emergency slots at Brook Street Dental: 8:30, 12:30, 13:30 and 17:15 are open, and the other slots are booked."
			width="640"
			height="740"
			loading="lazy"
		/>
	</picture>
{/snippet}

{#snippet auditPicture()}
	<picture>
		<source
			media="(min-width: 1024px)"
			srcset="/preview-media/feature-spotlight-01/halcyon-audit-log.svg"
			width="1200"
			height="900"
		/>
		<img
			class="block h-auto w-full"
			src="/preview-media/feature-spotlight-01/halcyon-audit-log-phone.svg"
			alt="Halcyon's audit log, stored in Frankfurt: each change with its UTC time, who made it and the field's value before and after."
			width="640"
			height="800"
			loading="lazy"
		/>
	</picture>
{/snippet}

{#snippet timelineBody()}
	<p>
		Move a bar on the timeline and the cards behind it update, along with every board that shows
		them. Nobody re-types a date in three places.
	</p>
	<p>
		Dependencies come with the Team plan at $12 per seat. <a href="/guides/timelines"
			>Read how linking works</a
		>.
	</p>
{/snippet}

<div {dir} {lang}>
	{#if snippets}
		<Subject {...fixture.props} media={timelineClip} body={timelineBody} />
	{:else if picture}
		<Subject {...fixture.props} media={picture} />
	{:else}
		<Subject {...fixture.props} />
	{/if}
</div>
