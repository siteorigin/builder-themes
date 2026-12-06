# Billing period switcher

A segmented control for choosing how a pricing section is billed. It holds the choice and states
what that choice commits the visitor to; your page decides what the choice does to the prices.

## Wiring it to prices

Keep one display string per plan per period in your own data and pick from the bound value:

```svelte
<script lang="ts">
	import BillingPeriodSwitcher from '$lib/components/pricing-billing-toggle-01/BillingPeriodSwitcher.svelte';

	const periods = [
		{ id: 'monthly', label: 'Monthly', commitment: 'Billed every month, per seat.' },
		{
			id: 'annual',
			label: 'Annual',
			note: 'Save 20%',
			commitment: 'Billed once a year: $115.20 per seat.'
		}
	];
	const team = { monthly: '$12', annual: '$9.60' };

	let period = $state<'monthly' | 'annual'>('annual');
</script>

<BillingPeriodSwitcher
	label="Billing period"
	{periods}
	bind:value={period}
	align="center"
	announce
/>
<p>{team[period]} per seat per month</p>
```

The switcher never parses, converts or totals a price. The commitment line is your copy: say what
the visitor pays and how often, not only the saving.

## Checkout

Changing the switch changes what is displayed, nothing else. Carry the value to checkout yourself:

- in a link: `href="/signup?plan=team&billing={period}"`;
- in a form: set `name="billing"` and the selected period submits as `billing=annual`;
- anywhere else: `onChange={(id) => …}` runs after each choice.

Your billing provider decides the real period and amount. If a plan cannot be bought on a period,
mark that period `disabled` and say why in its `note`.

## Dark or tinted page

```css
.pricing-dark {
	--pricing-billing-toggle-accent: #fafafa;
	--pricing-billing-toggle-on-accent: #18181b;
	--pricing-billing-toggle-ink: #fafafa;
	--pricing-billing-toggle-muted: #a1a1aa;
	--pricing-billing-toggle-hairline: rgb(255 255 255 / 0.1);
}
```

The track's fill is mixed from the ink, so it follows the retone.
