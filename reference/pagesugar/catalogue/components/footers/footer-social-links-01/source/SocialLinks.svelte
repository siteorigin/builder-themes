<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { Platform } from './icons';

	export type SocialPlatform = Platform;

	export interface SocialProfile {
		platform: Platform;
		/** Your real profile URL. The component ships none of its own. */
		href: string;
		/** Accessible name, naming you and the platform: "Halcyon on LinkedIn". */
		label: string;
		/** Account name shown after the platform name in the labelled displays. */
		handle?: string;
		/** Visible platform name, for another language or an `other` profile. */
		name?: string;
		/** Your own mark, drawn in currentColor. Replaces the built-in one. */
		icon?: Snippet;
	}
</script>

<script lang="ts">
	import { FALLBACK_MARK, MARKS, viewBoxFor } from './icons';

	interface Props {
		profiles: SocialProfile[];
		heading?: string;
		headingLevel?: 2 | 3 | 4 | 5 | 6;
		display?: 'icons' | 'icons-with-labels' | 'labels';
		size?: 'sm' | 'md';
		orientation?: 'horizontal' | 'vertical';
		openInNewTab?: boolean;
		rel?: string;
		listLabel?: string;
		newTabLabel?: string;
	}

	let {
		profiles,
		heading,
		headingLevel,
		display = 'icons',
		size = 'md',
		orientation = 'horizontal',
		openInNewTab = false,
		rel = 'me noopener',
		listLabel = 'Social media',
		newTabLabel = '(opens in new tab)'
	}: Props = $props();

	const uid = $props.id();

	/* A profile with no destination is dropped rather than rendered as a dead link. */
	const items = $derived(profiles.filter((profile) => profile.href?.trim()));
	const headingTag = $derived(headingLevel ? `h${headingLevel}` : 'p');
	const showIcon = $derived(display !== 'labels');
	const showText = $derived(display !== 'icons');

	const visibleName = (profile: SocialProfile) =>
		profile.name?.trim() ||
		(profile.platform === 'other' ? profile.label : MARKS[profile.platform].name);

	/*
	 * The label is read in place of the visible name only when it already contains it, so a
	 * voice command that speaks what is on screen always matches the link (WCAG 2.5.3).
	 */
	const nameInLabel = (profile: SocialProfile) =>
		profile.label.toLocaleLowerCase().includes(visibleName(profile).toLocaleLowerCase());

	/*
	 * Every link is a square target (icons) or a padded row (text) whose inset the list pulls
	 * back on both sides, so the first mark or word sits on the heading's edge, the last one
	 * ends flush when the group is aligned to the end, and the hover fill hangs into the gutter.
	 */
	const SIZES = {
		md: {
			list: '-mx-3',
			square: 'size-11 justify-center rounded-lg',
			row: 'min-h-11 min-w-11 gap-2 rounded-lg px-3 py-3 text-sm leading-5',
			glyph: 'size-5',
			glyphLine: 'h-5'
		},
		sm: {
			list: '-mx-2',
			square: 'size-8 justify-center rounded-md',
			row: 'min-h-8 min-w-8 gap-2 rounded-md px-2 py-2 text-xs leading-4',
			glyph: 'size-4',
			glyphLine: 'h-4'
		}
	} as const;

	const scale = $derived(SIZES[size]);

	const linkClass =
		'inline-flex max-w-full text-(--_muted) transition-[color,background-color,scale] duration-150 ease-[cubic-bezier(.2,0,0,1)] hover:bg-(--_hover) hover:text-(--_ink) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) active:scale-[.96] active:duration-[80ms] motion-reduce:active:scale-100';
</script>

{#snippet mark(profile: SocialProfile)}
	{#if profile.icon}
		<span class="block {scale.glyph} [&>svg]:size-full" aria-hidden="true">
			{@render profile.icon()}
		</span>
	{:else if profile.platform === 'other'}
		<svg
			class="block {scale.glyph}"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="1.75"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
			focusable="false"><path d={FALLBACK_MARK} /></svg
		>
	{:else}
		{@const glyph = MARKS[profile.platform]}
		<svg
			class="block {scale.glyph}"
			viewBox={viewBoxFor(glyph.scale)}
			fill="currentColor"
			aria-hidden="true"
			focusable="false"><path d={glyph.path} /></svg
		>
	{/if}
{/snippet}

{#if items.length}
	<div class="footer-social-links" data-display={display} data-size={size}>
		{#if heading}
			<svelte:element
				this={headingTag}
				id="{uid}-heading"
				class="mb-2 text-sm leading-5 font-semibold text-balance text-(--_ink)"
			>
				{heading}
			</svelte:element>
		{/if}
		<ul
			role="list"
			class={[
				'm-0 flex list-none p-0',
				scale.list,
				orientation === 'vertical' ? 'flex-col items-start' : 'flex-wrap items-center gap-1'
			]}
			aria-labelledby={heading ? `${uid}-heading` : undefined}
			aria-label={heading ? undefined : listLabel}
		>
			{#each items as profile, index (index)}
				<li class="flex max-w-full min-w-0">
					<a
						href={profile.href}
						rel={rel || undefined}
						target={openInNewTab ? '_blank' : undefined}
						class={[linkClass, showText ? ['items-start', scale.row] : scale.square]}
					>
						{#if showIcon}
							<span class="flex shrink-0 items-center {showText ? scale.glyphLine : ''}"
								>{@render mark(profile)}</span
							>
						{/if}
						{#if showText}
							<span class="min-w-0 [overflow-wrap:anywhere]">
								<span class="sr-only">{profile.label}</span>
								<span class="font-medium" aria-hidden={nameInLabel(profile) ? 'true' : undefined}
									>{visibleName(profile)}</span
								>
								{#if profile.handle}
									<bdi class="font-normal text-(--_subtle)">{profile.handle}</bdi>
								{/if}
								{#if openInNewTab}<span class="sr-only">&nbsp;{newTabLabel}</span>{/if}
							</span>
						{:else}
							<span class="sr-only"
								>{profile.label}{#if openInNewTab}&nbsp;{newTabLabel}{/if}</span
							>
						{/if}
					</a>
				</li>
			{/each}
		</ul>
	</div>
{/if}

<style>
	/*
	 * Public tokens. Every colour defaults to the surrounding text colour, so the group takes the
	 * footer, author box or dark band it sits in without any change.
	 */
	.footer-social-links {
		--_accent: var(--footer-social-links-accent, currentColor);
		--_ink: var(--footer-social-links-ink, currentColor);
		--_muted: var(--footer-social-links-muted, currentColor);
		--_subtle: var(--footer-social-links-subtle, currentColor);
		--_hover: var(--footer-social-links-hover, color-mix(in srgb, currentColor 8%, transparent));
	}
</style>
