<script>
	import { has } from "../runtime/util.js";
	import SoIcon from "../runtime/Icon.svelte";
	import SoLink from "../runtime/Link.svelte";

	let {
		contact = [{"id":"item-1","label":"hello@example.com","link":{"href":"mailto:hello@example.com"}},{"id":"item-2","label":"+1 555 0134","link":{"href":"tel:+15550134"}},{"id":"item-3","label":"12 Harbor Lane, Millbrook","link":null}],
		contactHeading = "Contact",
		copyright = "© " + new globalThis.Date().getFullYear() + " Studio. All rights reserved.",
		legal = [],
		links = [],
		linksHeading = "Explore",
		siteName = "Studio",
		social = [],
		tagline = "Thoughtful design for homes and small workplaces.",
		variant_tone = "default",
		variant_layout = "default",
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();
	const uid = $props.id();
</script>

<footer class={["so-foundation-shell-footer__root", so_o?.["root"], `so-foundation-shell-footer--tone-${variant_tone}`, `so-foundation-shell-footer--layout-${variant_layout}`, className]} id={so_id}>
	<div class={["so-foundation-shell-footer__inner"]}>
		<div class={["so-foundation-shell-footer__top", `so-foundation-shell-footer--layout-${variant_layout}`]}>
			<div class={["so-foundation-shell-footer__brand", `so-foundation-shell-footer--layout-${variant_layout}`]}>
				<p class={["so-foundation-shell-footer__brand-name", so_o?.["brand"]]}>{siteName}</p>
				{#if has(tagline)}
					<p class={["so-foundation-shell-footer__tagline"]}>{tagline}</p>
				{/if}
				{#if has(social)}
					<ul class={["so-foundation-shell-footer__social-list"]}>
						{#each social ?? [] as item (item.id)}
							{#if has(item.link)}
								<li class={["so-foundation-shell-footer__social-item"]}>
									<SoLink link={item.link} card={"span"} class={["so-foundation-shell-footer__social-link"]} aria-label={has(item.label) ? item.label : undefined}>
										<SoIcon name={item.icon} class={["so-foundation-shell-footer__social-icon"]} />
									</SoLink>
								</li>
							{/if}
						{/each}
					</ul>
				{/if}
			</div>
			{#if has(links)}
				<nav class={["so-foundation-shell-footer__explore-group", `so-foundation-shell-footer--layout-${variant_layout}`]} aria-label={has(linksHeading) ? linksHeading : has(linksHeading) ? undefined : "Explore"} aria-labelledby={has(linksHeading) ? undefined : has(linksHeading) ? `${uid}-explore-heading` : undefined}>
					{#if has(linksHeading)}
						<h2 class={["so-foundation-shell-footer__explore-heading", `so-foundation-shell-footer--layout-${variant_layout}`]} id={`${uid}-explore-heading`}>{linksHeading}</h2>
					{/if}
					<ul class={["so-foundation-shell-footer__explore-list", `so-foundation-shell-footer--layout-${variant_layout}`]}>
						{#each links ?? [] as item (item.id)}
							<li class={["so-foundation-shell-footer__explore-item"]}>
								<SoLink link={item.link} appearance={"plain"} class={["so-foundation-shell-footer__explore-link", `so-foundation-shell-footer--layout-${variant_layout}`]}>{item.label}</SoLink>
							</li>
						{/each}
					</ul>
				</nav>
			{/if}
			{#if has(contact)}
				<div class={["so-foundation-shell-footer__contact-group", `so-foundation-shell-footer--layout-${variant_layout}`]}>
					{#if has(contactHeading)}
						<h2 class={["so-foundation-shell-footer__contact-heading"]}>{contactHeading}</h2>
					{/if}
					<ul class={["so-foundation-shell-footer__contact-list"]}>
						{#each contact ?? [] as item (item.id)}
							<li class={["so-foundation-shell-footer__contact-item"]}>
								<SoLink link={item.link} appearance={"plain"} class={["so-foundation-shell-footer__contact-link"]}>{item.label}</SoLink>
							</li>
						{/each}
					</ul>
				</div>
			{/if}
		</div>
		<div class={["so-foundation-shell-footer__bottom", `so-foundation-shell-footer--layout-${variant_layout}`]}>
			<p class={["so-foundation-shell-footer__copyright", so_o?.["copyright"]]}>{copyright}</p>
			{#if has(legal)}
				<ul class={["so-foundation-shell-footer__legal-list"]}>
					{#each legal ?? [] as item (item.id)}
						<li class={["so-foundation-shell-footer__legal-item"]}>
							<SoLink link={item.link} appearance={"plain"} class={["so-foundation-shell-footer__legal-link"]}>{item.label}</SoLink>
						</li>
					{/each}
				</ul>
			{/if}
		</div>
	</div>
</footer>

<style>
	:global(.so-foundation-shell-footer__bottom) {
		align-items: start;
		border-block-start: 1px solid color-mix(in srgb, currentColor 16%, transparent);
		column-gap: var(--so-space-xl);
		justify-content: space-between;
		display: flex;
		flex-direction: row;
		margin-block-start: var(--so-space-2xl);
		padding-block-start: var(--so-space-xl);
		row-gap: var(--so-space-xs);
	}
	:global(.so-foundation-shell-footer__brand) {
		gap: var(--so-space-sm);
		border-block-start: 1px solid currentColor;
		grid-column: 1 / -1;
		display: flex;
		flex-direction: column;
		min-width: 0;
		padding-block-start: var(--so-space-md);
	}
	:global(.so-foundation-shell-footer__brand-name) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-family: var(--so-font-display);
	}
	:global(.so-foundation-shell-footer__contact-group) {
		gap: var(--so-space-xs);
		border-block-start: 1px solid currentColor;
		display: flex;
		flex-direction: column;
		min-width: 0;
		padding-block-start: var(--so-space-md);
	}
	:global(.so-foundation-shell-footer__contact-heading) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		font-weight: 600;
	}
	:global(.so-foundation-shell-footer__contact-item) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}
	:global(.so-foundation-shell-footer__contact-link) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: color-mix(in srgb, currentColor 72%, transparent);
		--so-btn-fg: color-mix(in srgb, currentColor 72%, transparent);
	}
	:global(.so-foundation-shell-footer__contact-list) {
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-shell-footer__copyright) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: color-mix(in srgb, currentColor 72%, transparent);
		flex-shrink: 0;
		max-width: 30em;
		font-variant-numeric: tabular-nums;
	}
	:global(.so-foundation-shell-footer__explore-group) {
		gap: var(--so-space-xs);
		border-block-start: 1px solid currentColor;
		display: flex;
		flex-direction: column;
		min-width: 0;
		padding-block-start: var(--so-space-md);
	}
	:global(.so-foundation-shell-footer__explore-heading) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		font-weight: 600;
	}
	:global(.so-foundation-shell-footer__explore-item) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}
	:global(.so-foundation-shell-footer__explore-link) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: color-mix(in srgb, currentColor 72%, transparent);
		--so-btn-fg: color-mix(in srgb, currentColor 72%, transparent);
	}
	:global(.so-foundation-shell-footer__explore-list) {
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-shell-footer__inner) {
		display: flex;
		flex-direction: column;
		margin-inline: auto;
		max-width: var(--so-container-content);
		width: 100%;
	}
	:global(.so-foundation-shell-footer__legal-item) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}
	:global(.so-foundation-shell-footer__legal-link) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: color-mix(in srgb, currentColor 72%, transparent);
		--so-btn-fg: color-mix(in srgb, currentColor 72%, transparent);
	}
	:global(.so-foundation-shell-footer__legal-list) {
		column-gap: var(--so-space-xl);
		justify-content: end;
		display: flex;
		flex-direction: row;
		min-width: 0;
		row-gap: var(--so-space-sm);
		flex-wrap: wrap;
	}
	:global(.so-foundation-shell-footer__root) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		padding-block-end: var(--so-space-xl);
		padding-block-start: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	:global(.so-foundation-shell-footer__social-icon) {
		height: 20px;
		width: 20px;
	}
	:global(.so-foundation-shell-footer__social-item) {
		display: flex;
		flex-direction: row;
	}
	:global(:where(.so-foundation-shell-footer__social-link)) {
		transition-duration: 200ms;
	}
	:global(.so-foundation-shell-footer__social-link) {
		align-items: center;
		color: color-mix(in srgb, currentColor 72%, transparent);
		height: 44px;
		justify-content: center;
		display: flex;
		flex-direction: row;
		border-radius: var(--so-radius-sm);
		transition-property: color, background-color, border-color, text-decoration-color, fill, stroke;
		transition-duration: 150ms;
		transition-timing-function: cubic-bezier(0.2, 0, 0, 1);
		width: 44px;
	}
	:global(.so-foundation-shell-footer__social-list) {
		display: flex;
		flex-direction: row;
		margin-inline: -12px;
		flex-wrap: wrap;
	}
	:global(.so-foundation-shell-footer__tagline) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		color: color-mix(in srgb, currentColor 72%, transparent);
		max-width: 22em;
	}
	:global(.so-foundation-shell-footer__top) {
		align-items: start;
		column-gap: var(--so-space-xl);
		grid-template-columns: repeat(2, minmax(0, 1fr));
		display: grid;
		row-gap: var(--so-space-xl);
	}
	:global(.so-foundation-shell-footer--tone-light.so-foundation-shell-footer__root) {
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:global(.so-foundation-shell-footer--layout-minimal.so-foundation-shell-footer__bottom) {
		margin-block-start: var(--so-space-xl);
	}
	:global(.so-foundation-shell-footer--layout-minimal.so-foundation-shell-footer__brand) {
		border-block-start: none;
		max-width: 28em;
		padding-block-start: 0;
	}
	@media (max-width: 767.98px) {
		:global(.so-foundation-shell-footer--layout-minimal.so-foundation-shell-footer__contact-group:not(:where(.so-shown--foundation-shell-footer, .so-shown--foundation-shell-footer-phone))) {
			display: none;
		}
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:global(.so-foundation-shell-footer--layout-minimal.so-foundation-shell-footer__contact-group:not(:where(.so-shown--foundation-shell-footer, .so-shown--foundation-shell-footer-tablet))) {
			display: none;
		}
	}
	@media (min-width: 1024px) {
		:global(.so-foundation-shell-footer--layout-minimal.so-foundation-shell-footer__contact-group:not(:where(.so-shown--foundation-shell-footer, .so-shown--foundation-shell-footer-desktop))) {
			display: none;
		}
	}
	:global(.so-foundation-shell-footer--layout-minimal.so-foundation-shell-footer__explore-group) {
		border-block-start: none;
		padding-block-start: 0;
	}
	@media (max-width: 767.98px) {
		:global(.so-foundation-shell-footer--layout-minimal.so-foundation-shell-footer__explore-heading:not(:where(.so-shown--foundation-shell-footer, .so-shown--foundation-shell-footer-phone))) {
			display: none;
		}
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:global(.so-foundation-shell-footer--layout-minimal.so-foundation-shell-footer__explore-heading:not(:where(.so-shown--foundation-shell-footer, .so-shown--foundation-shell-footer-tablet))) {
			display: none;
		}
	}
	@media (min-width: 1024px) {
		:global(.so-foundation-shell-footer--layout-minimal.so-foundation-shell-footer__explore-heading:not(:where(.so-shown--foundation-shell-footer, .so-shown--foundation-shell-footer-desktop))) {
			display: none;
		}
	}
	:global(.so-foundation-shell-footer--layout-minimal.so-foundation-shell-footer__explore-list) {
		column-gap: var(--so-space-xl);
		justify-content: end;
		display: flex;
		flex-direction: row;
		row-gap: var(--so-space-xs);
		flex-wrap: wrap;
	}
	:global(.so-foundation-shell-footer--layout-minimal.so-foundation-shell-footer__root) {
		padding-block-start: var(--so-space-3xl);
	}
	:global(.so-foundation-shell-footer--layout-minimal.so-foundation-shell-footer__top) {
		align-items: baseline;
		column-gap: var(--so-space-2xl);
		justify-content: space-between;
		display: flex;
		flex-direction: row;
		row-gap: var(--so-space-xl);
		flex-wrap: wrap;
	}
	@media (max-width: 767.98px) {
		:global(.so-foundation-shell-footer__bottom) {
			align-items: start;
			display: flex;
			flex-direction: column;
			margin-block-start: var(--so-space-xl);
		}
		:global(.so-foundation-shell-footer__brand) {
			grid-column: span 1 / span 1;
		}
		:global(.so-foundation-shell-footer__contact-link) {
			align-items: center;
			display: flex;
			flex-direction: row;
			min-width: 44px;
			padding-block: var(--so-space-sm);
		}
		:global(.so-foundation-shell-footer__copyright) {
			flex-shrink: 1;
			order: 1;
		}
		:global(.so-foundation-shell-footer__explore-link) {
			align-items: center;
			display: flex;
			flex-direction: row;
			min-width: 44px;
			padding-block: var(--so-space-sm);
		}
		:global(.so-foundation-shell-footer__legal-link) {
			align-items: center;
			justify-content: center;
			display: flex;
			flex-direction: row;
			min-width: 44px;
			padding-block: var(--so-space-sm);
		}
		:global(.so-foundation-shell-footer__legal-list) {
			column-gap: var(--so-space-xl);
			justify-content: start;
			row-gap: 0;
		}
		:global(.so-foundation-shell-footer__top) {
			grid-template-columns: repeat(1, minmax(0, 1fr));
		}
		:global(.so-foundation-shell-footer--layout-minimal.so-foundation-shell-footer__brand) {
			max-width: none;
		}
		:global(.so-foundation-shell-footer--layout-minimal.so-foundation-shell-footer__explore-link) {
			align-items: center;
			justify-content: center;
			display: flex;
			flex-direction: row;
			min-width: 44px;
			padding-block: var(--so-space-sm);
		}
		:global(.so-foundation-shell-footer--layout-minimal.so-foundation-shell-footer__explore-list) {
			column-gap: var(--so-space-xl);
			justify-content: start;
			row-gap: 0;
		}
		:global(.so-foundation-shell-footer--layout-minimal.so-foundation-shell-footer__root) {
			padding-block-start: var(--so-space-2xl);
		}
		:global(.so-foundation-shell-footer--layout-minimal.so-foundation-shell-footer__top) {
			gap: var(--so-space-xl);
			align-items: start;
			display: flex;
			flex-direction: column;
		}
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:global(.so-foundation-shell-footer__bottom) {
			margin-block-start: var(--so-space-xl);
			flex-wrap: wrap;
		}
		:global(.so-foundation-shell-footer__contact-link) {
			align-items: center;
			display: flex;
			flex-direction: row;
			min-width: 44px;
			padding-block: var(--so-space-sm);
		}
		:global(.so-foundation-shell-footer__copyright) {
			padding-block-start: var(--so-space-sm);
		}
		:global(.so-foundation-shell-footer__explore-link) {
			align-items: center;
			display: flex;
			flex-direction: row;
			min-width: 44px;
			padding-block: var(--so-space-sm);
		}
		:global(.so-foundation-shell-footer__legal-link) {
			align-items: center;
			justify-content: center;
			display: flex;
			flex-direction: row;
			min-width: 44px;
			padding-block: var(--so-space-sm);
		}
		:global(.so-foundation-shell-footer__legal-list) {
			justify-content: start;
			row-gap: 0;
		}
		:global(.so-foundation-shell-footer--layout-minimal.so-foundation-shell-footer__explore-link) {
			align-items: center;
			justify-content: center;
			display: flex;
			flex-direction: row;
			min-width: 44px;
			padding-block: var(--so-space-sm);
		}
		:global(.so-foundation-shell-footer--layout-minimal.so-foundation-shell-footer__explore-list) {
			column-gap: var(--so-space-xl);
			justify-content: start;
			row-gap: 0;
		}
	}
	@media (min-width: 1024px) {
		:global(.so-foundation-shell-footer__brand) {
			grid-column: span 1 / span 1;
		}
		:global(.so-foundation-shell-footer__contact-group) {
			gap: var(--so-space-md);
		}
		:global(.so-foundation-shell-footer__contact-list) {
			gap: var(--so-space-sm);
		}
		:global(.so-foundation-shell-footer__explore-group) {
			gap: var(--so-space-md);
		}
		:global(.so-foundation-shell-footer__explore-list) {
			gap: var(--so-space-sm);
		}
		:global(.so-foundation-shell-footer__top) {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
		}
		:global(.so-foundation-shell-footer--layout-minimal.so-foundation-shell-footer__explore-group) {
			flex-grow: 1;
			min-width: 16rem;
			width: 0;
		}
	}
	@media (hover: hover) {
		:global(.so-foundation-shell-footer__social-link:where(:hover)) {
			background: color-mix(in srgb, currentColor 8%, transparent);
			color: currentColor;
		}
	}
	:global(.so-foundation-shell-footer__social-link:where(:active, .so-action:active > *)) {
		background: color-mix(in srgb, currentColor 14%, transparent);
		color: currentColor;
	}
	@media (prefers-reduced-motion: reduce) {
		:global(:where(.so-foundation-shell-footer__social-link)) {
			transition-duration: 0.01ms !important;
			transition-delay: 0s !important;
		}
	}
</style>
