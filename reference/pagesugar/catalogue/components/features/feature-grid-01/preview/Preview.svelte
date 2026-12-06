<script lang="ts">
	import { createRawSnippet, type Component, type Snippet } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Subject, fixture }: Props = $props();

	interface Feature {
		title: string;
		description: string;
		icon?: Snippet;
		image?: { src: string; alt: string; width: number; height: number };
	}

	const rtl = $derived(fixture.id === 'rtl');
	const lang = $derived(rtl ? 'ar' : fixture.id === 'cjk' ? 'ja' : undefined);

	/* Icons are snippets, which JSON fixtures cannot carry, so the preview draws one per feature. */
	const paths: Record<string, string> = {
		board:
			'M5.75 4.75h12.5a2 2 0 0 1 2 2v10.5a2 2 0 0 1-2 2H5.75a2 2 0 0 1-2-2V6.75a2 2 0 0 1 2-2ZM9.25 4.75v14.5M14.75 4.75v14.5',
		timeline: 'M3.75 3.75v16.5M6.75 7.25h7M9.75 12h9.5M7.75 16.75h6.5',
		guest:
			'M9.5 11.25a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM3.75 19.25c.6-3 3-4.75 5.75-4.75s5.15 1.75 5.75 4.75M18.25 8.75v5M15.75 11.25h5',
		summary:
			'M5.75 5.75h12.5a1 1 0 0 1 1 1v10.5a1 1 0 0 1-1 1H5.75a1 1 0 0 1-1-1V6.75a1 1 0 0 1 1-1ZM5.25 7l6.75 5.25L18.75 7',
		search: 'M10.75 17.25a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM15.5 15.5l4 4',
		audit:
			'M12 3.75l6.75 2.5v5.25c0 4.2-2.9 7.3-6.75 8.75-3.85-1.45-6.75-4.55-6.75-8.75V6.25L12 3.75ZM9.25 12l2 2 3.5-3.75',
		list: 'M8.75 6.75h10.5M8.75 12h10.5M8.75 17.25h10.5M4.75 6.75h.5M4.75 12h.5M4.75 17.25h.5',
		calendar:
			'M5.75 5.75h12.5a1 1 0 0 1 1 1v11.5a1 1 0 0 1-1 1H5.75a1 1 0 0 1-1-1V6.75a1 1 0 0 1 1-1ZM4.75 9.75h14.5M8.75 3.75v4M15.25 3.75v4',
		checklist: 'M4.75 7l1.5 1.5 2.5-2.75M4.75 15.5l1.5 1.5 2.5-2.75M11.75 7.75h7.5M11.75 16.25h7.5',
		file: 'M13.25 3.75h-5.5a2 2 0 0 0-2 2v12.5a2 2 0 0 0 2 2h8.5a2 2 0 0 0 2-2v-9.5l-5-5ZM13.25 3.75v5h5',
		comment:
			'M6.75 4.75h10.5a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2h-6.5l-4 3.5v-3.5a2 2 0 0 1-2-2v-7.5a2 2 0 0 1 2-2Z',
		template: 'M4.75 4.75h6v6h-6zM13.25 4.75h6v6h-6zM4.75 13.25h6v6h-6zM13.25 13.25h6v6h-6z'
	};

	const icon = (name: string): Snippet =>
		createRawSnippet(() => ({
			render: () =>
				`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
		}));

	const icons: Record<string, string[]> = {
		default: ['board', 'timeline', 'guest', 'summary', 'search', 'audit'],
		'four-columns': [
			'board',
			'timeline',
			'list',
			'calendar',
			'checklist',
			'file',
			'comment',
			'template'
		],
		rtl: ['board', 'timeline', 'audit'],
		cjk: ['board', 'timeline', 'guest']
	};

	/* Images are drawn product surfaces in the neutral ramp, not photographs. */
	const frame = (body: string) =>
		`data:image/svg+xml;utf8,${encodeURIComponent(
			`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400"><rect width="640" height="400" fill="#f4f4f5"/>${body}</svg>`
		)}`;

	const card = (x: number, y: number, w: number, h = 44) =>
		`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#fff" stroke="#e4e4e7"/><rect x="${x + 12}" y="${y + 14}" width="${w * 0.55}" height="6" rx="3" fill="#a1a1aa"/><rect x="${x + 12}" y="${y + 26}" width="${w * 0.3}" height="5" rx="2.5" fill="#d4d4d8"/>`;

	const images: Record<string, string> = {
		'preview:board': frame(
			[0, 1, 2, 3]
				.map((column) => {
					const x = 40 + column * 144;
					const cards = [4, 3, 3, 2][column];
					return (
						`<rect x="${x}" y="40" width="128" height="8" rx="4" fill="#71717a"/>` +
						Array.from({ length: cards }, (_, row) => card(x, 64 + row * 80, 128, 68)).join('')
					);
				})
				.join('')
		),
		'preview:timeline': frame(
			[0, 1, 2, 3]
				.map(
					(week) =>
						`<line x1="${40 + week * 140}" y1="40" x2="${40 + week * 140}" y2="360" stroke="#e4e4e7"/>`
				)
				.join('') +
				[
					[40, 250],
					[150, 190],
					[240, 220],
					[330, 230],
					[180, 300]
				]
					.map(
						([x, w], row) =>
							`<rect x="${x}" y="${64 + row * 56}" width="${w}" height="32" rx="6" fill="${row === 1 ? '#3f3f46' : '#fff'}" stroke="#d4d4d8"/>`
					)
					.join('')
		),
		'preview:calendar': frame(
			Array.from({ length: 35 }, (_, day) => {
				const x = 40 + (day % 7) * 80;
				const y = 40 + Math.floor(day / 7) * 64;
				const due = [3, 9, 12, 17, 24, 26].includes(day);
				return (
					`<rect x="${x}" y="${y}" width="72" height="56" rx="4" fill="#fff" stroke="#e4e4e7"/>` +
					(due
						? `<rect x="${x + 8}" y="${y + 32}" width="44" height="12" rx="3" fill="#52525b"/>`
						: '')
				);
			}).join('')
		)
	};

	const features = $derived(
		((fixture.props.features as Feature[]) ?? []).map((feature, index) => {
			const name = icons[fixture.id]?.[index];
			const image = feature.image && images[feature.image.src];
			return {
				...feature,
				...(name ? { icon: icon(name) } : {}),
				...(image && feature.image ? { image: { ...feature.image, src: image } } : {})
			};
		})
	);
</script>

<div dir={rtl ? 'rtl' : undefined} {lang}>
	<Subject {...fixture.props} {features} />
</div>
