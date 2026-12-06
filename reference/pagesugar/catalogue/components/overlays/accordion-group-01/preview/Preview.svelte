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
	 * The accordion is a control, so the scene gives it the page it lives on: a settings split
	 * with the section's title in a rail beside the panel. Each fixture names its own section.
	 */
	const scenes: Record<string, { title: string; description: string }> = {
		settings: {
			title: 'Workspace settings',
			description:
				'Changes here apply to everyone in the Northwind workspace. Only admins can edit them.'
		},
		setup: {
			title: 'Set up Northwind',
			description: 'Four steps, about twenty minutes in all. You can come back to any of them.'
		},
		bakery: {
			title: 'Celebration cakes',
			description:
				'What to know before you order. If your question is not here, ring the shop on 01632 960 418.'
		},
		ja: {
			title: 'ワークスペースの設定',
			description:
				'ここでの変更はワークスペースの全員に適用されます。編集できるのは管理者だけです。'
		},
		rtl: {
			title: 'إعدادات مساحة العمل',
			description: 'تنطبق التغييرات هنا على جميع أعضاء مساحة العمل، ويعدّلها المسؤولون فقط.'
		}
	};

	const scene = $derived(
		scenes[
			fixture.id === 'non-collapsible'
				? 'setup'
				: fixture.id === 'bakery' || fixture.id === 'rtl' || fixture.id === 'ja'
					? fixture.id
					: 'settings'
		]
	);

	/* The consumer's page owns direction and language; the preview sets them for two fixtures. */
	const rtl = $derived(fixture.id === 'rtl');
	const lang = $derived(rtl ? 'ar' : fixture.id === 'ja' ? 'ja' : undefined);
</script>

<!--
	The preview stylesheet only compiles utilities found in the generated export, so the scene
	styles itself here rather than with Tailwind classes the export never uses.
-->
<div class="scene" dir={rtl ? 'rtl' : undefined} {lang}>
	<div class="scene__grid">
		<div>
			<h2 class="scene__title">{scene.title}</h2>
			<p class="scene__description">{scene.description}</p>
		</div>
		<Subject {...fixture.props} />
	</div>
</div>

<style>
	.scene {
		padding: 48px 16px;
	}

	.scene__grid {
		display: grid;
		gap: 24px;
		max-width: 64rem;
		margin-inline: auto;
	}

	.scene__title {
		margin: 0;
		color: #09090b;
		font-size: 20px;
		font-weight: 600;
		line-height: 28px;
		letter-spacing: -0.015em;
		text-wrap: balance;
	}

	.scene__description {
		max-width: 24rem;
		margin: 8px 0 0;
		color: #52525b;
		font-size: 14px;
		line-height: 1.6;
		text-wrap: pretty;
	}

	.scene__title:dir(rtl) {
		letter-spacing: 0;
	}

	/* Japanese breaks at phrase boundaries, as the component's own text does. */
	.scene__description:lang(ja) {
		word-break: auto-phrase;
	}

	@media (min-width: 640px) {
		.scene {
			padding: 64px 24px;
		}
	}

	@media (min-width: 1024px) {
		.scene {
			padding-inline: 32px;
		}

		.scene__grid {
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
			gap: 48px;
		}
	}
</style>
