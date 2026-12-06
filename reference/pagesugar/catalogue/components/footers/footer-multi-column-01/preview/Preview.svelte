<script lang="ts">
	import { onMount, type Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Subject, fixture }: Props = $props();

	let root = $state<HTMLElement>();

	const rtl = $derived(fixture.id === 'rtl');
	const pool = $derived(fixture.id === 'community-pool');
	/* Social links are the consumer's own snippet; the preview supplies plain text links, no marks. */
	const social = $derived(
		pool
			? [
					{ label: 'Instagram', href: 'https://instagram.example/northfieldpool' },
					{ label: 'Facebook', href: 'https://facebook.example/northfieldpool' }
				]
			: rtl
				? [
						{ label: 'لينكدإن', href: 'https://linkedin.example/halcyon' },
						{ label: 'غيت هب', href: 'https://github.example/halcyon' }
					]
				: ['default', 'brand-top', 'many', 'long-labels'].includes(fixture.id)
					? [
							{ label: 'LinkedIn', href: 'https://linkedin.example/halcyon' },
							{ label: 'GitHub', href: 'https://github.example/halcyon' },
							{ label: 'Mastodon', href: 'https://mastodon.example/@halcyon' }
						]
					: []
	);
	const socialLabel = $derived(rtl ? 'حساباتنا' : 'Follow us');

	/* `disclosure-open` shows the first group as a visitor who tapped it would see it. */
	onMount(() => {
		if (fixture.id !== 'disclosure-open') return;
		const first = root?.querySelector('details');
		if (first) first.open = true;
	});
</script>

{#snippet logo()}
	{#if pool}
		<svg class="mark" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
			<rect x="2" y="2" width="20" height="20" rx="6" fill="currentColor" />
			<path
				d="M6 10c2 0 2-1.5 4-1.5S12 10 14 10s2-1.5 4-1.5M6 15c2 0 2-1.5 4-1.5s2 1.5 4 1.5 2-1.5 4-1.5"
				fill="none"
				stroke="var(--_surface, #fff)"
				stroke-width="1.75"
				stroke-linecap="round"
			/>
		</svg>
	{:else}
		<svg class="mark" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
			<path d="M12 2l9 5.2v9.6L12 22l-9-5.2V7.2z" fill="currentColor" />
			<path d="M12 7l4.5 2.6v4.8L12 17l-4.5-2.6V9.6z" fill="var(--_surface, #fff)" />
		</svg>
	{/if}
{/snippet}

{#snippet socialLinks()}
	<ul class="social" role="list" aria-label={socialLabel}>
		{#each social as link (link.href)}
			<li>
				<a class="social-link" href={link.href}>{link.label}</a>
			</li>
		{/each}
	</ul>
{/snippet}

<div bind:this={root} dir={rtl ? 'rtl' : undefined} lang={rtl ? 'ar' : undefined}>
	<Subject {...fixture.props} {logo} social={social.length ? socialLinks : undefined} />
</div>

<style>
	/* Scoped CSS: the preview stylesheet does not scan this file for utilities. */
	.mark {
		flex: none;
	}
	.social {
		display: flex;
		flex-wrap: wrap;
		gap: 0 16px;
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: 14px;
		line-height: 20px;
	}
	.social-link {
		display: inline-flex;
		align-items: center;
		min-width: 44px;
		min-height: 44px;
		border-radius: 4px;
		color: var(--_muted, #52525b);
		transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	@media (pointer: fine) {
		.social-link {
			min-width: 0;
			min-height: 0;
		}
	}
	.social-link:hover {
		color: var(--_ink, #18181b);
	}
	.social-link:focus-visible {
		outline: 2px solid var(--_accent, currentColor);
		outline-offset: 2px;
	}
</style>
