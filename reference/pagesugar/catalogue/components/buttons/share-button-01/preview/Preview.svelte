<script lang="ts">
	import { onMount, tick, type Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Subject, fixture }: Props = $props();

	type ShareResult = { method: 'native' | 'copy' | 'link'; ok: boolean };

	/*
	 * The button is shown where it lives: in the byline row of a page someone might pass on. Each
	 * fixture simulates one browser: the share sheet missing, resolving or cancelled, or the
	 * clipboard refusing. The simulation replaces navigator.share and navigator.clipboard on this
	 * page only and puts them back when the preview unmounts. Nothing is shared or sent.
	 */
	const id = $derived(fixture.id);
	const rtl = $derived(id === 'rtl');

	interface Scene {
		kicker: string;
		heading: string;
		byline: string;
		body: string;
	}

	const halcyon: Scene = {
		kicker: 'Halcyon journal · Planning',
		heading: 'How we plan a quarter on one Halcyon board',
		byline: 'Halcyon product team · 12 March 2026 · 6 min read',
		body: 'We used to keep three roadmaps: one for engineering, one for sales and one we showed clients. This quarter they became one board with three timelines, and the client got a guest seat instead of a slide deck.'
	};

	const scenes: Record<string, Scene> = {
		targets: {
			kicker: 'Larder & Loaf · Classes',
			heading: 'Sourdough basics',
			byline: 'Saturday 9 May 2026 · 9:30 to 12:30 · £45 · 8 places',
			body: 'Three hours at the bench with our head baker: feeding a starter, shaping by hand and reading the crumb. You take home a jar of starter and the loaf you baked, and lunch comes out of the same oven.'
		},
		'no-targets': {
			kicker: 'Halcyon · Features',
			heading: 'Guest access',
			byline: 'Free on every plan · Guests can comment, never edit',
			body: 'Invite a client to one board without buying them a seat. They see the timelines you choose, leave comments on cards and get a weekly digest, and nothing else in your workspace.'
		},
		'icon-only': {
			kicker: 'Halcyon changelog',
			heading: 'Dependencies on the timeline view',
			byline: 'March 2026 · Team and Business plans',
			body: 'Drag from one card to another to make it wait. Halcyon draws the link on the timeline and moves the dependent card when its blocker slips.'
		},
		'long-content': {
			kicker: 'Halcyon journal · Planning',
			heading: 'What we learned moving four hundred boards to continuous planning',
			byline: 'Halcyon product team · 26 March 2026 · 11 min read',
			body: halcyon.body
		},
		rtl: {
			kicker: 'مدونة هالسيون · التخطيط',
			heading: 'كيف نخطط لربع السنة على لوحة واحدة في هالسيون',
			byline: 'فريق منتج هالسيون · 12 مارس 2026 · قراءة في 6 دقائق',
			body: 'كنا نحتفظ بثلاث خرائط طريق: واحدة للهندسة وواحدة للمبيعات وثالثة نعرضها على العملاء. في هذا الربع صارت لوحة واحدة بثلاثة جداول زمنية، وحصل العميل على مقعد ضيف بدلًا من عرض تقديمي.'
		}
	};

	const scene = $derived(scenes[id] ?? halcyon);

	/** Which simulated browser the fixture runs in. */
	type Simulation = 'unavailable' | 'resolves' | 'aborts' | 'clipboard-refuses';
	const simulation = $derived<Simulation>(
		id === 'native'
			? 'resolves'
			: id === 'cancelled'
				? 'aborts'
				: id === 'copy-failed'
					? 'clipboard-refuses'
					: 'unavailable'
	);

	let log = $state<ShareResult[]>([]);
	function onShare(result: ShareResult) {
		log = [...log, result];
	}

	let stage = $state<HTMLElement>();

	/** Replace one property on an object until the returned restore runs. */
	function stub(target: object, key: string, value: unknown): () => void {
		const own = Object.getOwnPropertyDescriptor(target, key);
		Object.defineProperty(target, key, { configurable: true, writable: true, value });
		return () => {
			if (own) Object.defineProperty(target, key, own);
			else delete (target as Record<string, unknown>)[key];
		};
	}

	onMount(() => {
		const restore: (() => void)[] = [];
		const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

		if (simulation === 'unavailable' || simulation === 'clipboard-refuses') {
			restore.push(stub(navigator, 'share', undefined), stub(navigator, 'canShare', undefined));
		} else {
			restore.push(stub(navigator, 'canShare', () => true));
			restore.push(
				stub(navigator, 'share', async () => {
					await wait(300);
					if (simulation === 'aborts') throw new DOMException('Share canceled', 'AbortError');
				})
			);
		}
		if (simulation === 'clipboard-refuses') {
			restore.push(
				stub(navigator, 'clipboard', {
					writeText: () => Promise.reject(new DOMException('Write blocked', 'NotAllowedError'))
				}),
				stub(document, 'execCommand', () => false)
			);
		} else {
			// The preview never touches the visitor's real clipboard.
			restore.push(stub(navigator, 'clipboard', { writeText: () => Promise.resolve() }));
		}

		let cancelled = false;
		(async () => {
			await tick();
			await wait(50);
			if (cancelled) return;
			stage?.querySelector<HTMLButtonElement>('.share-button button')?.click();
			if (id === 'copied') {
				await wait(250);
				if (cancelled) return;
				document
					.querySelector<HTMLButtonElement>('.share-button [role="dialog"] input + button')
					?.click();
				await wait(50);
				if (!cancelled && document.activeElement instanceof HTMLElement)
					document.activeElement.blur();
				return;
			}
			if (simulation !== 'clipboard-refuses') {
				// A scripted click reads as keyboard input, so the ring it leaves on Copy is not what a
				// visitor's click shows. Drop it; the harness captures focus on its own.
				await wait(50);
				if (!cancelled && document.activeElement instanceof HTMLElement)
					document.activeElement.blur();
				return;
			}
			await wait(250);
			if (cancelled) return;
			document
				.querySelector<HTMLButtonElement>('.share-button [role="dialog"] input + button')
				?.click();
		})();

		return () => {
			cancelled = true;
			for (const undo of restore.reverse()) undo();
		};
	});
</script>

<div class="share-scene" dir={rtl ? 'rtl' : undefined} lang={rtl ? 'ar' : undefined}>
	<article class="share-scene__page" bind:this={stage}>
		<p class="share-scene__kicker">{scene.kicker}</p>
		<h1 class="share-scene__heading">{scene.heading}</h1>
		<div class="share-scene__byline">
			<p>{scene.byline}</p>
			<Subject {...fixture.props} {onShare} />
		</div>
		<p class="share-scene__body">{scene.body}</p>
	</article>
	<div class="share-scene__demo">
		<p class="share-scene__label">Demonstration — nothing is shared or sent</p>
		{#if log.length}
			<p class="share-scene__log" dir="ltr">
				{#each log as entry, index (index)}
					<code>onShare({`{ method: '${entry.method}', ok: ${entry.ok} }`})</code>
				{/each}
			</p>
		{/if}
	</div>
</div>

<style>
	/* Scoped CSS: the preview stylesheet only compiles utilities it finds in the export. */
	.share-scene {
		box-sizing: border-box;
		min-height: 34rem;
		padding: 3rem 1rem 2rem;
		background: #fff;
		color: #18181b;
	}

	.share-scene__page {
		max-width: 40rem;
		margin: 0 auto;
	}

	.share-scene__kicker {
		margin: 0;
		font-size: 0.75rem;
		line-height: 1rem;
		font-weight: 500;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: #52525b;
	}

	.share-scene__heading {
		margin: 0.5rem 0 0;
		font-size: 1.875rem;
		line-height: 1.2;
		font-weight: 600;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}

	.share-scene__byline {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		margin-top: 1.5rem;
		padding-block: 0.75rem;
		border-block: 1px solid rgb(0 0 0 / 0.08);
	}

	.share-scene__byline p {
		margin: 0;
		min-width: 0;
		font-size: 0.8125rem;
		line-height: 1.25rem;
		color: #52525b;
		font-variant-numeric: tabular-nums;
	}

	.share-scene__body {
		margin: 1.5rem 0 0;
		max-width: 34em;
		font-size: 1rem;
		line-height: 1.625;
		color: #3f3f46;
		text-wrap: pretty;
	}

	[dir='rtl'] .share-scene__kicker,
	[dir='rtl'] .share-scene__heading {
		letter-spacing: 0;
		text-transform: none;
	}

	.share-scene__demo {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		margin-top: 2.5rem;
	}

	.share-scene__label {
		margin: 0;
		border-radius: 9999px;
		background: #fef3c7;
		padding: 0.25rem 0.75rem;
		font-size: 0.75rem;
		font-weight: 500;
		color: #78350f;
	}

	.share-scene__log {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.25rem;
		margin: 0;
		font-size: 0.75rem;
		color: #52525b;
	}

	@media (max-width: 30rem) {
		.share-scene__byline {
			align-items: flex-start;
		}
	}
</style>
