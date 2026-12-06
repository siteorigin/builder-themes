<script lang="ts">
	import { createRawSnippet, type Component, type Snippet } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Subject, fixture }: Props = $props();

	interface Step {
		title: string;
		description?: string;
		icon?: Snippet;
	}

	const rtl = $derived(fixture.id === 'rtl');

	/* Icons are snippets, which JSON fixtures cannot carry, so the preview draws one per step. */
	const paths: Record<string, string> = {
		file: 'M9 2.75H5.25a1 1 0 0 0-1 1v8.5a1 1 0 0 0 1 1h5.5a1 1 0 0 0 1-1V5.5L9 2.75ZM9 2.75V5.5h2.75',
		people:
			'M6 7.25a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5ZM2.25 13.25c.4-2.1 1.9-3.25 3.75-3.25s3.35 1.15 3.75 3.25M11.25 3a2 2 0 0 1 0 4M12 10.25c1 .35 1.6 1.3 1.75 3',
		timeline: 'M2.75 2.75v10.5M5.25 5h5.5M7.25 8h6M5.25 11h4'
	};

	const icon = (name: string): Snippet =>
		createRawSnippet(() => ({
			render: () =>
				`<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
		}));

	const icons: Record<string, string[]> = {
		icons: ['file', 'people', 'timeline']
	};

	const steps = $derived(
		((fixture.props.steps as Step[]) ?? []).map((step, index) => {
			const name = icons[fixture.id]?.[index];
			return name ? { ...step, icon: icon(name) } : step;
		})
	);
</script>

<div dir={rtl ? 'rtl' : undefined} lang={rtl ? 'ar' : undefined}>
	<Subject {...fixture.props} {steps} />
</div>
