<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	interface Profile {
		href: string;
		[key: string]: unknown;
	}

	let { component: Subject, fixture }: Props = $props();

	/*
	 * The group is a control, so this wrapper plays the page around it: a footer's brand line, a
	 * small-print row or a bakery's contact block. Fields that describe the scene are stripped
	 * before the rest reach the component.
	 */
	const SCENE_KEYS = new Set(['scene', 'dir', 'lang']);
	const scene = $derived(String(fixture.props.scene ?? 'plain'));
	const dir = $derived(fixture.props.dir === 'rtl' ? 'rtl' : undefined);
	const lang = $derived(typeof fixture.props.lang === 'string' ? fixture.props.lang : undefined);
	const rtl = $derived(dir === 'rtl');

	/* The forum profile in `custom-icon` brings its own mark, as a consumer's snippet would. */
	const subjectProps: Record<string, unknown> = $derived.by((): Record<string, unknown> => {
		const rest = Object.fromEntries(
			Object.entries(fixture.props).filter(([key]) => !SCENE_KEYS.has(key))
		);
		const profiles = (rest.profiles as Profile[] | undefined)?.map((profile) =>
			profile.href.startsWith('https://community.') ? { ...profile, icon: forumMark } : profile
		);
		return { ...rest, profiles };
	});
</script>

{#snippet forumMark()}
	<svg
		viewBox="2 2 20 20"
		fill="none"
		stroke="currentColor"
		stroke-width="1.75"
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"
		focusable="false"
		><path d="M4 5.5h16v10H9.5L5.5 19v-3.5H4z" /><path d="M8.5 9.5h7M8.5 12.5h4.5" /></svg
	>
{/snippet}

{#snippet brandMark()}
	<svg class="brand-mark" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
		<path d="M12 2l9 5.2v9.6L12 22l-9-5.2V7.2z" fill="currentColor" />
		<path d="M12 7l4.5 2.6v4.8L12 17l-4.5-2.6V9.6z" fill="var(--scene-surface)" />
	</svg>
{/snippet}

<div class="band" data-fixture={fixture.id} data-scene={scene} {dir} {lang}>
	<div class="stage">
		{#if scene === 'footer' || scene === 'dark'}
			<div class="foot">
				<div class="brand">
					<p class="brand-name">{@render brandMark()}<span>{rtl ? 'هالسيون' : 'Halcyon'}</span></p>
					<p class="brand-line">
						{rtl
							? 'خرائط طريق يقرأها فريقك كله، من اللوحة إلى الجدول الزمني.'
							: 'Roadmaps your whole team can read, from the board to the timeline.'}
					</p>
				</div>
				<div class="group"><Subject {...subjectProps} /></div>
			</div>
			<p class="small">
				{rtl ? '© 2026 هالسيون لابز المحدودة.' : '© 2026 Halcyon Labs Ltd.'}
				<span class="demo"
					>{rtl
						? 'حسابات للعرض على نطاقات example المحجوزة.'
						: 'Demonstration profiles on reserved .example addresses.'}</span
				>
			</p>
		{:else if scene === 'smallprint'}
			<div class="print">
				<p class="print-copy">© 2026 Halcyon Labs Ltd. · Privacy · Terms</p>
				<Subject {...subjectProps} />
			</div>
		{:else if scene === 'bakery'}
			<div class="contact">
				<h2 class="contact-name">Marrow Bakehouse</h2>
				<p class="contact-lines">
					14 Tanner Street, Leeds<br />Tuesday to Saturday, 7 am to 3 pm
				</p>
				<div class="contact-group"><Subject {...subjectProps} /></div>
			</div>
		{:else}
			<div class="solo" data-width={scene === 'narrow' ? 'narrow' : 'wide'}>
				<Subject {...subjectProps} />
			</div>
		{/if}
	</div>
</div>

<style>
	/* Scoped CSS: the preview stylesheet only compiles utilities it finds in the export. */
	.band {
		--scene-surface: #ffffff;
		--footer-social-links-ink: #09090b;
		--footer-social-links-subtle: #71717a;
		background: var(--scene-surface);
		color: #52525b;
		font-size: 14px;
		line-height: 20px;
	}

	.band[data-scene='dark'] {
		--scene-surface: #09090b;
		--footer-social-links-ink: #fafafa;
		--footer-social-links-subtle: #a1a1aa;
		color: #a1a1aa;
	}

	.band[data-scene='bakery'] {
		--scene-surface: #fbf7f0;
		--footer-social-links-ink: #2a1d14;
		--footer-social-links-subtle: #7a6557;
		color: #5a4637;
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

	.foot {
		display: grid;
		gap: 2.5rem;
		padding-top: 2.5rem;
		border-top: 1px solid rgb(0 0 0 / 0.08);
	}

	.band[data-scene='dark'] .foot,
	.band[data-scene='dark'] .small {
		border-color: rgb(255 255 255 / 0.1);
	}

	@media (min-width: 768px) {
		.foot {
			grid-template-columns: minmax(0, 22rem) auto;
			justify-content: space-between;
			align-items: start;
		}
	}

	.brand-name {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin: 0;
		color: var(--footer-social-links-ink);
		font-size: 16px;
		line-height: 24px;
		font-weight: 600;
	}

	.brand-mark {
		flex: none;
	}

	.brand-line {
		margin: 0.75rem 0 0;
		text-wrap: pretty;
	}

	.small {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1.5rem;
		margin: 2.5rem 0 0;
		padding-top: 1.5rem;
		border-top: 1px solid rgb(0 0 0 / 0.08);
		font-size: 13px;
		line-height: 20px;
	}

	.demo {
		color: var(--footer-social-links-subtle);
	}

	.print {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem 1.5rem;
		padding-top: 1.5rem;
		border-top: 1px solid rgb(0 0 0 / 0.08);
	}

	.print-copy {
		margin: 0;
		font-size: 13px;
	}

	.contact {
		max-width: 22rem;
	}

	.contact-name {
		margin: 0;
		color: var(--footer-social-links-ink);
		font-size: 20px;
		line-height: 26px;
		font-weight: 600;
		letter-spacing: -0.015em;
	}

	.contact-lines {
		margin: 0.75rem 0 0;
	}

	.contact-group {
		margin-top: 2rem;
	}

	.solo[data-width='narrow'] {
		max-width: 18rem;
	}

	.band[dir='rtl'] .contact-name {
		letter-spacing: 0;
	}
</style>
