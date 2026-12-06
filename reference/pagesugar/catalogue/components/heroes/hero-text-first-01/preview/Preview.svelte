<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Subject, fixture }: Props = $props();

	/* The consumer's page owns direction and language; the preview sets them for those fixtures. */
	const dir = $derived(fixture.id === 'rtl' ? 'rtl' : undefined);
	const lang = $derived(fixture.id === 'rtl' ? 'ar' : fixture.id === 'cjk' ? 'ja' : undefined);

	/* The footer is a snippet, so its copy lives here rather than in fixtures.json. */
	const notes: Record<string, string> = {
		default: 'Free for up to three people. Team is $12 per seat per month.',
		clinic:
			'New patients welcome. Emergency line 0131\u00a0496\u00a00418, open every day from 8 am.',
		'long-headline':
			'Starter is free for up to three people with unlimited boards. Team is $12 per seat per month and includes guest seats for up to ten people.',
		rtl: 'مجانًا لفرق تضم حتى ثلاثة أشخاص. خطة Team بسعر 12 دولارًا لكل مقعد شهريًا.',
		cjk: '3 人までは無料。Team プランは 1 席あたり月額 12 ドルです。'
	};
	const note = $derived(notes[fixture.id]);
</script>

{#snippet footer()}
	<p>{note}</p>
{/snippet}

<div {dir} {lang}>
	<Subject {...fixture.props} footer={note ? footer : undefined} />
</div>
