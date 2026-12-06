<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Switcher, fixture }: Props = $props();

	const p = $derived(fixture.props);
	// svelte-ignore state_referenced_locally
	let value = $state(fixture.props.value as string);

	/* Fixtures that show the switcher doing its job: Halcyon's plans, repriced by period. */
	const scene = $derived(['default', 'monthly', 'three-periods', 'with-grid'].includes(fixture.id));
	const cards = $derived(fixture.id === 'with-grid');
	const rtl = $derived(fixture.id === 'rtl');
	const lang = $derived(rtl ? 'ar' : fixture.id === 'long-labels' ? 'de' : undefined);

	/* Halcyon's published prices (pricing-grid-01): quarterly saves 10%, annual 20%. */
	const plans = [
		{
			id: 'starter',
			name: 'Starter',
			per: 'up to three people',
			prices: { monthly: '$0', quarterly: '$0', annual: '$0' },
			features: ['Unlimited boards and shared docs', 'Board and list views']
		},
		{
			id: 'team',
			name: 'Team',
			per: 'per seat per month',
			prices: { monthly: '$12', quarterly: '$10.80', annual: '$9.60' },
			features: ['Timelines with dependencies', 'Guest seats for up to ten people'],
			featured: true
		},
		{
			id: 'business',
			name: 'Business',
			per: 'per seat per month',
			prices: { monthly: '$24', quarterly: '$21.60', annual: '$19.20' },
			features: ['SAML single sign-on and SCIM', 'Audit log with CSV export']
		}
	] as const;

	/*
	 * Palettes are baked into each export's token fallbacks, so the scene borrows the accent the
	 * switcher resolved, and the featured card follows the palette being previewed.
	 */
	let sceneEl = $state<HTMLElement>();
	let accent = $state('');
	let onAccent = $state('');
	$effect(() => {
		const root = sceneEl?.querySelector('.pricing-billing-toggle');
		if (!root) return;
		const style = getComputedStyle(root);
		accent = style.getPropertyValue('--_accent').trim();
		onAccent = style.getPropertyValue('--_on-accent').trim();
	});

	const price = (plan: (typeof plans)[number]) =>
		plan.prices[value as keyof typeof plan.prices] ?? plan.prices.monthly;
</script>

{#if scene}
	<section
		class="scene"
		bind:this={sceneEl}
		style:--scene-accent={accent || undefined}
		style:--scene-on-accent={onAccent || undefined}
	>
		<div class="intro">
			<p class="eyebrow">Pricing</p>
			<h2 class="title">Halcyon plans, priced per seat</h2>
			<p class="lead">Starter is free for up to three people. Paid plans are per seat.</p>
		</div>
		<div class="control">
			<Switcher {...p} bind:value />
		</div>
		<ul class={['plans', cards && 'plans--cards']} role="list">
			{#each plans as plan (plan.id)}
				<li class={['plan', cards && 'featured' in plan && 'plan--featured']}>
					<h3 class="plan-name">{plan.name}</h3>
					<p class="price">
						<span class="amount">{price(plan)}</span>
						<span class="per">{plan.per}</span>
					</p>
					{#if cards}
						<ul class="features" role="list">
							{#each plan.features as feature (feature)}
								<li>{feature}</li>
							{/each}
						</ul>
						<a class="cta" href="/signup?plan={plan.id}&billing={value}">Choose {plan.name}</a>
					{/if}
				</li>
			{/each}
		</ul>
	</section>
{:else}
	<div class="stage" dir={rtl ? 'rtl' : undefined} {lang}>
		{#if fixture.id === 'pool'}
			<h2 class="stage-title">Riverside Pool membership</h2>
			<p class="stage-text">
				Unlimited lane swimming, two family sessions a week and a locker. Choose how you would like
				to pay.
			</p>
		{:else if fixture.id === 'hidden-label'}
			<div class="plan-row">
				<div>
					<h2 class="stage-title">Team</h2>
					<p class="stage-text">
						<span class="inline-amount">{value === 'monthly' ? '$12' : '$9.60'}</span> per seat per month
					</p>
				</div>
				<div class="plan-row-control"><Switcher {...p} bind:value /></div>
			</div>
		{/if}
		{#if fixture.id !== 'hidden-label'}
			<Switcher {...p} bind:value />
		{/if}
	</div>
{/if}

<style>
	/* Scoped CSS: the preview stylesheet scans only the exported source, not this wrapper. */
	.scene {
		padding: 64px 16px;
		color: #18181b;
	}
	.intro {
		max-width: 36rem;
		margin-inline: auto;
		text-align: center;
	}
	.eyebrow {
		margin: 0;
		font-size: 12px;
		line-height: 1;
		font-weight: 600;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: #52525b;
	}
	.title {
		margin: 8px 0 0;
		font-size: 30px;
		line-height: 1.15;
		font-weight: 600;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}
	.lead {
		margin: 16px 0 0;
		font-size: 18px;
		line-height: 1.5;
		color: #52525b;
		text-wrap: balance;
	}
	.control {
		margin-top: 32px;
	}
	.plans {
		display: grid;
		max-width: 56rem;
		margin: 48px auto 0;
		padding: 0;
		list-style: none;
		border-block-start: 1px solid rgb(0 0 0 / 0.08);
	}
	.plan {
		padding: 24px 0;
		border-block-end: 1px solid rgb(0 0 0 / 0.08);
	}
	.plan-name {
		margin: 0;
		font-size: 16px;
		line-height: 1.3;
		font-weight: 600;
	}
	.price {
		display: flex;
		flex-direction: column;
		gap: 8px;
		margin: 16px 0 0;
	}
	.amount {
		font-size: 40px;
		line-height: 1;
		font-weight: 600;
		letter-spacing: -0.03em;
		font-variant-numeric: tabular-nums;
	}
	.per {
		font-size: 14px;
		line-height: 1.35;
		color: #52525b;
	}
	.plans--cards {
		gap: 16px;
		border: 0;
	}
	.plans--cards .plan {
		display: flex;
		flex-direction: column;
		padding: 24px;
		border: 0;
		border-radius: 16px;
		box-shadow: 0 0 0 1px #e4e4e7;
	}
	/* The switcher's thumb is the scene's one elevation; the featured card takes the accent hairline. */
	.plans--cards .plan--featured {
		box-shadow: 0 0 0 1px var(--scene-accent, #18181b);
	}
	.features {
		margin: 24px 0 0;
		padding: 0;
		list-style: none;
		font-size: 14px;
		line-height: 1.5;
		color: #52525b;
		flex: 1;
	}
	.features li + li {
		margin-top: 8px;
	}
	.cta {
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: 44px;
		margin-top: 24px;
		border-radius: 8px;
		font-size: 14px;
		font-weight: 500;
		color: #18181b;
		text-decoration: none;
		box-shadow: inset 0 0 0 1px #d4d4d8;
	}
	.plan--featured .cta {
		background: var(--scene-accent, #18181b);
		color: var(--scene-on-accent, #fff);
		box-shadow: none;
	}
	@media (min-width: 640px) {
		.scene {
			padding-block: 96px;
		}
		.title {
			font-size: 36px;
		}
		.plans {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.plan {
			padding: 24px;
		}
		.plan + .plan {
			border-inline-start: 1px solid rgb(0 0 0 / 0.08);
		}
		.plans--cards .plan + .plan {
			border: 0;
		}
	}

	.stage {
		max-width: 40rem;
		margin-inline: auto;
		padding: 64px 16px;
		color: #18181b;
	}
	.stage-title {
		margin: 0;
		font-size: 20px;
		line-height: 1.3;
		font-weight: 600;
		letter-spacing: -0.015em;
	}
	.stage-text {
		max-width: 30em;
		margin: 8px 0 24px;
		font-size: 14px;
		line-height: 1.5;
		color: #52525b;
		text-wrap: pretty;
	}
	.plan-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 16px 24px;
	}
	/* The switcher fills its parent (it is a container), so in a flex row it gets a basis. */
	.plan-row-control {
		flex: 1 1 20rem;
		max-width: 24rem;
	}
	.plan-row .stage-text {
		margin-bottom: 0;
	}
	.inline-amount {
		font-weight: 600;
		color: #18181b;
		font-variant-numeric: tabular-nums;
	}
	.title:dir(rtl),
	.eyebrow:dir(rtl),
	.stage-title:dir(rtl) {
		letter-spacing: 0;
	}
</style>
