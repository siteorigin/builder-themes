<script>
	import { has } from "../runtime/util.js";
	import { tabKey } from "../runtime/util.js";
	import SoIcon from "../runtime/Icon.svelte";
	import SoImage from "../runtime/Image.svelte";
	import SoLink from "../runtime/Link.svelte";
	import SoRichText from "../runtime/RichText.svelte";

	let {
		eyebrow = "How we work",
		heading = "From first sketch to finished room",
		headingLevel = "h2",
		lead = "Every project moves through the same three stages. Choose one to see what it involves.",
		tab1 = {"label":"Design","icon":"pen-tool","heading":"Plans drawn around how you live","copy":[{"type":"p","spans":[{"text":"We measure, listen and sketch until the layout feels right, then turn it into "},{"text":"drawings builders can price","strong":true},{"text":"."}]}],"actionLabel":"See recent projects","actionLink":null,"image":{"src":null,"alt":"Sketches and material samples spread across a desk"}},
		tab2 = {"label":"Build","icon":"hammer","heading":"One team from demolition to handover","copy":[{"type":"p","spans":[{"text":"Our own carpenters, plumbers and electricians work to one schedule, with a site lead you can always reach."}]}],"actionLabel":"","actionLink":null,"image":{"src":null,"alt":"A carpenter fitting a kitchen cabinet"}},
		tab3 = {"label":"Care","icon":"shield-check","heading":"Looked after long after we leave","copy":[{"type":"p","spans":[{"text":"Every project comes with a two-year workmanship guarantee and a check-in visit after the first winter."}]}],"actionLabel":"","actionLink":null,"image":{"src":null,"alt":"A finished living room in afternoon light"}},
		tab4 = {"label":"","icon":"","heading":"","copy":[],"actionLabel":"","actionLink":null,"image":{"src":null,"alt":""}},
		tab5 = {"label":"","icon":"","heading":"","copy":[],"actionLabel":"","actionLink":null,"image":{"src":null,"alt":""}},
		tab6 = {"label":"","icon":"","heading":"","copy":[],"actionLabel":"","actionLink":null,"image":{"src":null,"alt":""}},
		variant_tone = "default",
		so_o = undefined,
		so_id = undefined,
		so_eager = false,
		class: className = ''
	} = $props();
	const uid = $props.id();
	let so_state_tab = $state("tab1");
	const so_state_tab_shown = $derived((so_state_tab === "tab3" && !(has(tab3?.["label"]))) || (so_state_tab === "tab4" && !(has(tab4?.["label"]))) || (so_state_tab === "tab5" && !(has(tab5?.["label"]))) || (so_state_tab === "tab6" && !(has(tab6?.["label"]))) ? "tab1" : so_state_tab);
</script>

<section class={["so-foundation-tabs-showcase__root", so_o?.["root"], `so-foundation-tabs-showcase--tone-${variant_tone}`, className]} id={so_id}>
	<div class={["so-foundation-tabs-showcase__inner"]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={["so-foundation-tabs-showcase__intro"]}>
				{#if has(eyebrow)}
					<p class={["so-foundation-tabs-showcase__eyebrow", `so-foundation-tabs-showcase--tone-${variant_tone}`]}>{eyebrow}</p>
				{/if}
				{#if has(heading)}
					{#if headingLevel === "h1"}
						<h1 class={["so-foundation-tabs-showcase__heading", so_o?.["heading"]]}>{heading}</h1>
					{:else if headingLevel === "h3"}
						<h3 class={["so-foundation-tabs-showcase__heading", so_o?.["heading"]]}>{heading}</h3>
					{:else if headingLevel === "h4"}
						<h4 class={["so-foundation-tabs-showcase__heading", so_o?.["heading"]]}>{heading}</h4>
					{:else if headingLevel === "h5"}
						<h5 class={["so-foundation-tabs-showcase__heading", so_o?.["heading"]]}>{heading}</h5>
					{:else if headingLevel === "h6"}
						<h6 class={["so-foundation-tabs-showcase__heading", so_o?.["heading"]]}>{heading}</h6>
					{:else}
						<h2 class={["so-foundation-tabs-showcase__heading", so_o?.["heading"]]}>{heading}</h2>
					{/if}
				{/if}
				{#if has(lead)}
					<p class={["so-foundation-tabs-showcase__lead", `so-foundation-tabs-showcase--tone-${variant_tone}`]}>{lead}</p>
				{/if}
			</div>
		{/if}
		<div class={["so-foundation-tabs-showcase__showcase"]}>
			<div class={["so-foundation-tabs-showcase__tab-rail"]}>
				<div class={["so-foundation-tabs-showcase__tab-list", "so-tablist", so_o?.["list"]]} role="tablist" aria-label={has(heading) ? heading : "Tabs"}>
					<SoLink link={null} appearance={"plain"} class={["so-foundation-tabs-showcase__tab-1", `so-foundation-tabs-showcase--tone-${variant_tone}`]} so_control onclick={() => (so_state_tab = "tab1")} role="tab" id={`${uid}.tab.tab-1`} aria-selected={so_state_tab_shown === "tab1"} aria-controls={`${uid}.panel.panel-1`} tabindex={so_state_tab_shown === "tab1" ? 0 : -1} onkeydown={tabKey}>{#if has(tab1?.["icon"])}<SoIcon name={tab1?.["icon"]} class="so-link__icon so-link__icon--start" />{/if}{(has(tab1?.["label"]) ? tab1?.["label"] : "Tab 1")}</SoLink>
					<SoLink link={null} appearance={"plain"} class={["so-foundation-tabs-showcase__tab-2", `so-foundation-tabs-showcase--tone-${variant_tone}`]} so_control onclick={() => (so_state_tab = "tab2")} role="tab" id={`${uid}.tab.tab-2`} aria-selected={so_state_tab_shown === "tab2"} aria-controls={`${uid}.panel.panel-2`} tabindex={so_state_tab_shown === "tab2" ? 0 : -1} onkeydown={tabKey}>{#if has(tab2?.["icon"])}<SoIcon name={tab2?.["icon"]} class="so-link__icon so-link__icon--start" />{/if}{(has(tab2?.["label"]) ? tab2?.["label"] : "Tab 2")}</SoLink>
					{#if has(tab3?.["label"])}
						<SoLink link={null} appearance={"plain"} class={["so-foundation-tabs-showcase__tab-3", `so-foundation-tabs-showcase--tone-${variant_tone}`]} so_control onclick={() => (so_state_tab = "tab3")} role="tab" id={`${uid}.tab.tab-3`} aria-selected={so_state_tab_shown === "tab3"} aria-controls={`${uid}.panel.panel-3`} tabindex={so_state_tab_shown === "tab3" ? 0 : -1} onkeydown={tabKey}>{#if has(tab3?.["icon"])}<SoIcon name={tab3?.["icon"]} class="so-link__icon so-link__icon--start" />{/if}{(has(tab3?.["label"]) ? tab3?.["label"] : "Tab 3")}</SoLink>
					{/if}
					{#if has(tab4?.["label"])}
						<SoLink link={null} appearance={"plain"} class={["so-foundation-tabs-showcase__tab-4", `so-foundation-tabs-showcase--tone-${variant_tone}`]} so_control onclick={() => (so_state_tab = "tab4")} role="tab" id={`${uid}.tab.tab-4`} aria-selected={so_state_tab_shown === "tab4"} aria-controls={`${uid}.panel.panel-4`} tabindex={so_state_tab_shown === "tab4" ? 0 : -1} onkeydown={tabKey}>{#if has(tab4?.["icon"])}<SoIcon name={tab4?.["icon"]} class="so-link__icon so-link__icon--start" />{/if}{(has(tab4?.["label"]) ? tab4?.["label"] : "Tab 4")}</SoLink>
					{/if}
					{#if has(tab5?.["label"])}
						<SoLink link={null} appearance={"plain"} class={["so-foundation-tabs-showcase__tab-5", `so-foundation-tabs-showcase--tone-${variant_tone}`]} so_control onclick={() => (so_state_tab = "tab5")} role="tab" id={`${uid}.tab.tab-5`} aria-selected={so_state_tab_shown === "tab5"} aria-controls={`${uid}.panel.panel-5`} tabindex={so_state_tab_shown === "tab5" ? 0 : -1} onkeydown={tabKey}>{#if has(tab5?.["icon"])}<SoIcon name={tab5?.["icon"]} class="so-link__icon so-link__icon--start" />{/if}{(has(tab5?.["label"]) ? tab5?.["label"] : "Tab 5")}</SoLink>
					{/if}
					{#if has(tab6?.["label"])}
						<SoLink link={null} appearance={"plain"} class={["so-foundation-tabs-showcase__tab-6", `so-foundation-tabs-showcase--tone-${variant_tone}`]} so_control onclick={() => (so_state_tab = "tab6")} role="tab" id={`${uid}.tab.tab-6`} aria-selected={so_state_tab_shown === "tab6"} aria-controls={`${uid}.panel.panel-6`} tabindex={so_state_tab_shown === "tab6" ? 0 : -1} onkeydown={tabKey}>{#if has(tab6?.["icon"])}<SoIcon name={tab6?.["icon"]} class="so-link__icon so-link__icon--start" />{/if}{(has(tab6?.["label"]) ? tab6?.["label"] : "Tab 6")}</SoLink>
					{/if}
				</div>
			</div>
			<div class={["so-foundation-tabs-showcase__panels", so_o?.["panels"]]}>
				<div class={["so-foundation-tabs-showcase__panel-wrap-1", !(so_state_tab_shown === "tab1") && "so-state-off"]}>
					<div class={["so-foundation-tabs-showcase__panel-1", !(so_state_tab_shown === "tab1") && "so-state-off"]} id={`${uid}.panel.panel-1`} role="tabpanel" aria-labelledby={`${uid}.tab.tab-1`} tabindex="0" data-tab-label={has(tab1?.["label"]) ? tab1?.["label"] : "Tab 1"}>
						<div class={["so-foundation-tabs-showcase__content-1"]}>
							{#if has(tab1?.["heading"])}
								<h3 class={["so-foundation-tabs-showcase__heading-1"]}>{tab1?.["heading"]}</h3>
							{/if}
							<SoRichText value={tab1?.["copy"]} class={["so-foundation-tabs-showcase__copy-1", `so-foundation-tabs-showcase--tone-${variant_tone}`]} />
							{#if has(tab1?.["actionLabel"])}
								<SoLink link={tab1?.["actionLink"]} appearance={"text"} class={["so-foundation-tabs-showcase__action-1", `so-foundation-tabs-showcase--tone-${variant_tone}`]}>{tab1?.["actionLabel"]}</SoLink>
							{/if}
						</div>
						<figure class={["so-foundation-tabs-showcase__media-1"]}>
							<SoImage image={tab1?.["image"]} eager={so_eager} class={["so-foundation-tabs-showcase__image-1"]} />
						</figure>
					</div>
				</div>
				<div class={["so-foundation-tabs-showcase__panel-wrap-2", !(so_state_tab_shown === "tab2") && "so-state-off"]}>
					<div class={["so-foundation-tabs-showcase__panel-2", !(so_state_tab_shown === "tab2") && "so-state-off"]} id={`${uid}.panel.panel-2`} role="tabpanel" aria-labelledby={`${uid}.tab.tab-2`} tabindex="0" data-tab-label={has(tab2?.["label"]) ? tab2?.["label"] : "Tab 2"}>
						<div class={["so-foundation-tabs-showcase__content-2"]}>
							{#if has(tab2?.["heading"])}
								<h3 class={["so-foundation-tabs-showcase__heading-2"]}>{tab2?.["heading"]}</h3>
							{/if}
							<SoRichText value={tab2?.["copy"]} class={["so-foundation-tabs-showcase__copy-2", `so-foundation-tabs-showcase--tone-${variant_tone}`]} />
							{#if has(tab2?.["actionLabel"])}
								<SoLink link={tab2?.["actionLink"]} appearance={"text"} class={["so-foundation-tabs-showcase__action-2", `so-foundation-tabs-showcase--tone-${variant_tone}`]}>{tab2?.["actionLabel"]}</SoLink>
							{/if}
						</div>
						<figure class={["so-foundation-tabs-showcase__media-2"]}>
							<SoImage image={tab2?.["image"]} eager={so_eager} class={["so-foundation-tabs-showcase__image-2"]} />
						</figure>
					</div>
				</div>
				{#if has(tab3?.["label"])}
					<div class={["so-foundation-tabs-showcase__panel-wrap-3", !(so_state_tab_shown === "tab3") && "so-state-off"]}>
						<div class={["so-foundation-tabs-showcase__panel-3", !(so_state_tab_shown === "tab3") && "so-state-off"]} id={`${uid}.panel.panel-3`} role="tabpanel" aria-labelledby={`${uid}.tab.tab-3`} tabindex="0" data-tab-label={has(tab3?.["label"]) ? tab3?.["label"] : "Tab 3"}>
							<div class={["so-foundation-tabs-showcase__content-3"]}>
								{#if has(tab3?.["heading"])}
									<h3 class={["so-foundation-tabs-showcase__heading-3"]}>{tab3?.["heading"]}</h3>
								{/if}
								<SoRichText value={tab3?.["copy"]} class={["so-foundation-tabs-showcase__copy-3", `so-foundation-tabs-showcase--tone-${variant_tone}`]} />
								{#if has(tab3?.["actionLabel"])}
									<SoLink link={tab3?.["actionLink"]} appearance={"text"} class={["so-foundation-tabs-showcase__action-3", `so-foundation-tabs-showcase--tone-${variant_tone}`]}>{tab3?.["actionLabel"]}</SoLink>
								{/if}
							</div>
							<figure class={["so-foundation-tabs-showcase__media-3"]}>
								<SoImage image={tab3?.["image"]} eager={so_eager} class={["so-foundation-tabs-showcase__image-3"]} />
							</figure>
						</div>
					</div>
				{/if}
				{#if has(tab4?.["label"])}
					<div class={["so-foundation-tabs-showcase__panel-wrap-4", !(so_state_tab_shown === "tab4") && "so-state-off"]}>
						<div class={["so-foundation-tabs-showcase__panel-4", !(so_state_tab_shown === "tab4") && "so-state-off"]} id={`${uid}.panel.panel-4`} role="tabpanel" aria-labelledby={`${uid}.tab.tab-4`} tabindex="0" data-tab-label={has(tab4?.["label"]) ? tab4?.["label"] : "Tab 4"}>
							<div class={["so-foundation-tabs-showcase__content-4"]}>
								{#if has(tab4?.["heading"])}
									<h3 class={["so-foundation-tabs-showcase__heading-4"]}>{tab4?.["heading"]}</h3>
								{/if}
								<SoRichText value={tab4?.["copy"]} class={["so-foundation-tabs-showcase__copy-4", `so-foundation-tabs-showcase--tone-${variant_tone}`]} />
								{#if has(tab4?.["actionLabel"])}
									<SoLink link={tab4?.["actionLink"]} appearance={"text"} class={["so-foundation-tabs-showcase__action-4", `so-foundation-tabs-showcase--tone-${variant_tone}`]}>{tab4?.["actionLabel"]}</SoLink>
								{/if}
							</div>
							<figure class={["so-foundation-tabs-showcase__media-4"]}>
								<SoImage image={tab4?.["image"]} eager={so_eager} class={["so-foundation-tabs-showcase__image-4"]} />
							</figure>
						</div>
					</div>
				{/if}
				{#if has(tab5?.["label"])}
					<div class={["so-foundation-tabs-showcase__panel-wrap-5", !(so_state_tab_shown === "tab5") && "so-state-off"]}>
						<div class={["so-foundation-tabs-showcase__panel-5", !(so_state_tab_shown === "tab5") && "so-state-off"]} id={`${uid}.panel.panel-5`} role="tabpanel" aria-labelledby={`${uid}.tab.tab-5`} tabindex="0" data-tab-label={has(tab5?.["label"]) ? tab5?.["label"] : "Tab 5"}>
							<div class={["so-foundation-tabs-showcase__content-5"]}>
								{#if has(tab5?.["heading"])}
									<h3 class={["so-foundation-tabs-showcase__heading-5"]}>{tab5?.["heading"]}</h3>
								{/if}
								<SoRichText value={tab5?.["copy"]} class={["so-foundation-tabs-showcase__copy-5", `so-foundation-tabs-showcase--tone-${variant_tone}`]} />
								{#if has(tab5?.["actionLabel"])}
									<SoLink link={tab5?.["actionLink"]} appearance={"text"} class={["so-foundation-tabs-showcase__action-5", `so-foundation-tabs-showcase--tone-${variant_tone}`]}>{tab5?.["actionLabel"]}</SoLink>
								{/if}
							</div>
							<figure class={["so-foundation-tabs-showcase__media-5"]}>
								<SoImage image={tab5?.["image"]} eager={so_eager} class={["so-foundation-tabs-showcase__image-5"]} />
							</figure>
						</div>
					</div>
				{/if}
				{#if has(tab6?.["label"])}
					<div class={["so-foundation-tabs-showcase__panel-wrap-6", !(so_state_tab_shown === "tab6") && "so-state-off"]}>
						<div class={["so-foundation-tabs-showcase__panel-6", !(so_state_tab_shown === "tab6") && "so-state-off"]} id={`${uid}.panel.panel-6`} role="tabpanel" aria-labelledby={`${uid}.tab.tab-6`} tabindex="0" data-tab-label={has(tab6?.["label"]) ? tab6?.["label"] : "Tab 6"}>
							<div class={["so-foundation-tabs-showcase__content-6"]}>
								{#if has(tab6?.["heading"])}
									<h3 class={["so-foundation-tabs-showcase__heading-6"]}>{tab6?.["heading"]}</h3>
								{/if}
								<SoRichText value={tab6?.["copy"]} class={["so-foundation-tabs-showcase__copy-6", `so-foundation-tabs-showcase--tone-${variant_tone}`]} />
								{#if has(tab6?.["actionLabel"])}
									<SoLink link={tab6?.["actionLink"]} appearance={"text"} class={["so-foundation-tabs-showcase__action-6", `so-foundation-tabs-showcase--tone-${variant_tone}`]}>{tab6?.["actionLabel"]}</SoLink>
								{/if}
							</div>
							<figure class={["so-foundation-tabs-showcase__media-6"]}>
								<SoImage image={tab6?.["image"]} eager={so_eager} class={["so-foundation-tabs-showcase__image-6"]} />
							</figure>
						</div>
					</div>
				{/if}
			</div>
		</div>
	</div>
</section>

<style>
	:global(.so-foundation-tabs-showcase__action-1) {
		margin-block-start: var(--so-space-md);
		min-height: 44px;
	}
	:global(.so-foundation-tabs-showcase__action-2) {
		margin-block-start: var(--so-space-md);
		min-height: 44px;
	}
	:global(.so-foundation-tabs-showcase__action-3) {
		margin-block-start: var(--so-space-md);
		min-height: 44px;
	}
	:global(.so-foundation-tabs-showcase__action-4) {
		margin-block-start: var(--so-space-md);
		min-height: 44px;
	}
	:global(.so-foundation-tabs-showcase__action-5) {
		margin-block-start: var(--so-space-md);
		min-height: 44px;
	}
	:global(.so-foundation-tabs-showcase__action-6) {
		margin-block-start: var(--so-space-md);
		min-height: 44px;
	}
	:global(.so-foundation-tabs-showcase__content-1) {
		align-items: start;
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-tabs-showcase__content-2) {
		align-items: start;
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-tabs-showcase__content-3) {
		align-items: start;
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-tabs-showcase__content-4) {
		align-items: start;
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-tabs-showcase__content-5) {
		align-items: start;
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-tabs-showcase__content-6) {
		align-items: start;
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-tabs-showcase__copy-1) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		color: var(--so-color-muted);
		max-width: 30em;
	}
	:global(.so-foundation-tabs-showcase__copy-2) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		color: var(--so-color-muted);
		max-width: 30em;
	}
	:global(.so-foundation-tabs-showcase__copy-3) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		color: var(--so-color-muted);
		max-width: 30em;
	}
	:global(.so-foundation-tabs-showcase__copy-4) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		color: var(--so-color-muted);
		max-width: 30em;
	}
	:global(.so-foundation-tabs-showcase__copy-5) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		color: var(--so-color-muted);
		max-width: 30em;
	}
	:global(.so-foundation-tabs-showcase__copy-6) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		color: var(--so-color-muted);
		max-width: 30em;
	}
	:global(.so-foundation-tabs-showcase__eyebrow) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:global(.so-foundation-tabs-showcase__heading) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:global(.so-foundation-tabs-showcase__heading-1) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		margin-block-end: var(--so-space-md);
	}
	:global(.so-foundation-tabs-showcase__heading-2) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		margin-block-end: var(--so-space-md);
	}
	:global(.so-foundation-tabs-showcase__heading-3) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		margin-block-end: var(--so-space-md);
	}
	:global(.so-foundation-tabs-showcase__heading-4) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		margin-block-end: var(--so-space-md);
	}
	:global(.so-foundation-tabs-showcase__heading-5) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		margin-block-end: var(--so-space-md);
	}
	:global(.so-foundation-tabs-showcase__heading-6) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		margin-block-end: var(--so-space-md);
	}
	:global(.so-foundation-tabs-showcase__image-1) {
		aspect-ratio: 4/3;
		object-fit: cover;
		border-radius: calc(var(--so-radius-lg) - var(--so-space-xs));
	}
	:global(.so-foundation-tabs-showcase__image-2) {
		aspect-ratio: 4/3;
		object-fit: cover;
		border-radius: calc(var(--so-radius-lg) - var(--so-space-xs));
	}
	:global(.so-foundation-tabs-showcase__image-3) {
		aspect-ratio: 4/3;
		object-fit: cover;
		border-radius: calc(var(--so-radius-lg) - var(--so-space-xs));
	}
	:global(.so-foundation-tabs-showcase__image-4) {
		aspect-ratio: 4/3;
		object-fit: cover;
		border-radius: calc(var(--so-radius-lg) - var(--so-space-xs));
	}
	:global(.so-foundation-tabs-showcase__image-5) {
		aspect-ratio: 4/3;
		object-fit: cover;
		border-radius: calc(var(--so-radius-lg) - var(--so-space-xs));
	}
	:global(.so-foundation-tabs-showcase__image-6) {
		aspect-ratio: 4/3;
		object-fit: cover;
		border-radius: calc(var(--so-radius-lg) - var(--so-space-xs));
	}
	:global(.so-foundation-tabs-showcase__inner) {
		gap: var(--so-space-2xl);
		display: flex;
		flex-direction: column;
		margin-inline: auto;
		max-width: var(--so-container-content);
		width: 100%;
	}
	:global(.so-foundation-tabs-showcase__intro) {
		gap: var(--so-space-xs);
		display: flex;
		flex-direction: column;
		max-width: 760px;
		text-align: start;
	}
	:global(.so-foundation-tabs-showcase__lead) {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
		margin-block-start: var(--so-space-xs);
		max-width: 620px;
	}
	:global(.so-foundation-tabs-showcase__media-1) {
		background: color-mix(in srgb, currentColor 4%, transparent);
		border: 1px solid color-mix(in srgb, currentColor 12%, transparent);
		min-width: 0px;
		padding-block: var(--so-space-xs);
		padding-inline: var(--so-space-xs);
		border-radius: var(--so-radius-lg);
		box-shadow: var(--so-shadow-md);
	}
	:global(.so-foundation-tabs-showcase__media-2) {
		background: color-mix(in srgb, currentColor 4%, transparent);
		border: 1px solid color-mix(in srgb, currentColor 12%, transparent);
		min-width: 0px;
		padding-block: var(--so-space-xs);
		padding-inline: var(--so-space-xs);
		border-radius: var(--so-radius-lg);
		box-shadow: var(--so-shadow-md);
	}
	:global(.so-foundation-tabs-showcase__media-3) {
		background: color-mix(in srgb, currentColor 4%, transparent);
		border: 1px solid color-mix(in srgb, currentColor 12%, transparent);
		min-width: 0px;
		padding-block: var(--so-space-xs);
		padding-inline: var(--so-space-xs);
		border-radius: var(--so-radius-lg);
		box-shadow: var(--so-shadow-md);
	}
	:global(.so-foundation-tabs-showcase__media-4) {
		background: color-mix(in srgb, currentColor 4%, transparent);
		border: 1px solid color-mix(in srgb, currentColor 12%, transparent);
		min-width: 0px;
		padding-block: var(--so-space-xs);
		padding-inline: var(--so-space-xs);
		border-radius: var(--so-radius-lg);
		box-shadow: var(--so-shadow-md);
	}
	:global(.so-foundation-tabs-showcase__media-5) {
		background: color-mix(in srgb, currentColor 4%, transparent);
		border: 1px solid color-mix(in srgb, currentColor 12%, transparent);
		min-width: 0px;
		padding-block: var(--so-space-xs);
		padding-inline: var(--so-space-xs);
		border-radius: var(--so-radius-lg);
		box-shadow: var(--so-shadow-md);
	}
	:global(.so-foundation-tabs-showcase__media-6) {
		background: color-mix(in srgb, currentColor 4%, transparent);
		border: 1px solid color-mix(in srgb, currentColor 12%, transparent);
		min-width: 0px;
		padding-block: var(--so-space-xs);
		padding-inline: var(--so-space-xs);
		border-radius: var(--so-radius-lg);
		box-shadow: var(--so-shadow-md);
	}
	:global(.so-foundation-tabs-showcase__panel-1) {
		gap: var(--so-space-xl);
		align-items: start;
		grid-template-columns: repeat(1, minmax(0, 1fr));
		display: grid;
	}
	:global(.so-foundation-tabs-showcase__panel-2) {
		gap: var(--so-space-xl);
		align-items: start;
		grid-template-columns: repeat(1, minmax(0, 1fr));
		display: grid;
	}
	:global(.so-foundation-tabs-showcase__panel-3) {
		gap: var(--so-space-xl);
		align-items: start;
		grid-template-columns: repeat(1, minmax(0, 1fr));
		display: grid;
	}
	:global(.so-foundation-tabs-showcase__panel-4) {
		gap: var(--so-space-xl);
		align-items: start;
		grid-template-columns: repeat(1, minmax(0, 1fr));
		display: grid;
	}
	:global(.so-foundation-tabs-showcase__panel-5) {
		gap: var(--so-space-xl);
		align-items: start;
		grid-template-columns: repeat(1, minmax(0, 1fr));
		display: grid;
	}
	:global(.so-foundation-tabs-showcase__panel-6) {
		gap: var(--so-space-xl);
		align-items: start;
		grid-template-columns: repeat(1, minmax(0, 1fr));
		display: grid;
	}
	:global(.so-foundation-tabs-showcase__panels) {
		gap: var(--so-space-2xl);
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-tabs-showcase__root) {
		background: var(--so-color-background);
		color: var(--so-color-text);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	:global(.so-foundation-tabs-showcase__showcase) {
		gap: var(--so-space-xl);
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-tabs-showcase__tab-1) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		align-items: center;
		color: var(--so-color-muted);
		--so-btn-fg: var(--so-color-muted);
		flex-shrink: 0;
		font-weight: 500;
		display: flex;
		flex-direction: row;
		min-height: 44px;
		white-space: nowrap;
	}
	:global(.so-foundation-tabs-showcase__tab-2) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		align-items: center;
		color: var(--so-color-muted);
		--so-btn-fg: var(--so-color-muted);
		flex-shrink: 0;
		font-weight: 500;
		display: flex;
		flex-direction: row;
		min-height: 44px;
		white-space: nowrap;
	}
	:global(.so-foundation-tabs-showcase__tab-3) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		align-items: center;
		color: var(--so-color-muted);
		--so-btn-fg: var(--so-color-muted);
		flex-shrink: 0;
		font-weight: 500;
		display: flex;
		flex-direction: row;
		min-height: 44px;
		white-space: nowrap;
	}
	:global(.so-foundation-tabs-showcase__tab-4) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		align-items: center;
		color: var(--so-color-muted);
		--so-btn-fg: var(--so-color-muted);
		flex-shrink: 0;
		font-weight: 500;
		display: flex;
		flex-direction: row;
		min-height: 44px;
		white-space: nowrap;
	}
	:global(.so-foundation-tabs-showcase__tab-5) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		align-items: center;
		color: var(--so-color-muted);
		--so-btn-fg: var(--so-color-muted);
		flex-shrink: 0;
		font-weight: 500;
		display: flex;
		flex-direction: row;
		min-height: 44px;
		white-space: nowrap;
	}
	:global(.so-foundation-tabs-showcase__tab-6) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		align-items: center;
		color: var(--so-color-muted);
		--so-btn-fg: var(--so-color-muted);
		flex-shrink: 0;
		font-weight: 500;
		display: flex;
		flex-direction: row;
		min-height: 44px;
		white-space: nowrap;
	}
	:global(.so-foundation-tabs-showcase__tab-list) {
		gap: 0px;
		align-items: stretch;
		display: flex;
		flex-direction: row;
		margin-block-end: -1px;
		margin-inline: calc(-1 * var(--so-space-xs));
		flex-wrap: nowrap;
		overflow-x: auto;
	}
	:global(.so-foundation-tabs-showcase__tab-rail) {
		border-block-end: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
	:global(.so-foundation-tabs-showcase--tone-inverse.so-foundation-tabs-showcase__action-1) {
		color: var(--so-color-on-inverse);
		--so-btn-fg: var(--so-color-on-inverse);
	}
	:global(.so-foundation-tabs-showcase--tone-inverse.so-foundation-tabs-showcase__action-2) {
		color: var(--so-color-on-inverse);
		--so-btn-fg: var(--so-color-on-inverse);
	}
	:global(.so-foundation-tabs-showcase--tone-inverse.so-foundation-tabs-showcase__action-3) {
		color: var(--so-color-on-inverse);
		--so-btn-fg: var(--so-color-on-inverse);
	}
	:global(.so-foundation-tabs-showcase--tone-inverse.so-foundation-tabs-showcase__action-4) {
		color: var(--so-color-on-inverse);
		--so-btn-fg: var(--so-color-on-inverse);
	}
	:global(.so-foundation-tabs-showcase--tone-inverse.so-foundation-tabs-showcase__action-5) {
		color: var(--so-color-on-inverse);
		--so-btn-fg: var(--so-color-on-inverse);
	}
	:global(.so-foundation-tabs-showcase--tone-inverse.so-foundation-tabs-showcase__action-6) {
		color: var(--so-color-on-inverse);
		--so-btn-fg: var(--so-color-on-inverse);
	}
	:global(.so-foundation-tabs-showcase--tone-inverse.so-foundation-tabs-showcase__copy-1) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-tabs-showcase--tone-inverse.so-foundation-tabs-showcase__copy-2) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-tabs-showcase--tone-inverse.so-foundation-tabs-showcase__copy-3) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-tabs-showcase--tone-inverse.so-foundation-tabs-showcase__copy-4) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-tabs-showcase--tone-inverse.so-foundation-tabs-showcase__copy-5) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-tabs-showcase--tone-inverse.so-foundation-tabs-showcase__copy-6) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-tabs-showcase--tone-inverse.so-foundation-tabs-showcase__eyebrow) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-tabs-showcase--tone-inverse.so-foundation-tabs-showcase__lead) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-tabs-showcase--tone-inverse.so-foundation-tabs-showcase__root) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-tabs-showcase--tone-inverse.so-foundation-tabs-showcase__tab-1) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
		--so-btn-fg: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}
	:global(.so-foundation-tabs-showcase--tone-inverse.so-foundation-tabs-showcase__tab-2) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
		--so-btn-fg: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}
	:global(.so-foundation-tabs-showcase--tone-inverse.so-foundation-tabs-showcase__tab-3) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
		--so-btn-fg: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}
	:global(.so-foundation-tabs-showcase--tone-inverse.so-foundation-tabs-showcase__tab-4) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
		--so-btn-fg: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}
	:global(.so-foundation-tabs-showcase--tone-inverse.so-foundation-tabs-showcase__tab-5) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
		--so-btn-fg: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}
	:global(.so-foundation-tabs-showcase--tone-inverse.so-foundation-tabs-showcase__tab-6) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
		--so-btn-fg: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}
	:global(.so-foundation-tabs-showcase--tone-muted.so-foundation-tabs-showcase__root) {
		background: var(--so-color-surface-alt);
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:global(.so-foundation-tabs-showcase__content-1) {
			padding-block-start: var(--so-space-xs);
		}
		:global(.so-foundation-tabs-showcase__content-2) {
			padding-block-start: var(--so-space-xs);
		}
		:global(.so-foundation-tabs-showcase__content-3) {
			padding-block-start: var(--so-space-xs);
		}
		:global(.so-foundation-tabs-showcase__content-4) {
			padding-block-start: var(--so-space-xs);
		}
		:global(.so-foundation-tabs-showcase__content-5) {
			padding-block-start: var(--so-space-xs);
		}
		:global(.so-foundation-tabs-showcase__content-6) {
			padding-block-start: var(--so-space-xs);
		}
		:global(.so-foundation-tabs-showcase__panel-1) {
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
		}
		:global(.so-foundation-tabs-showcase__panel-2) {
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
		}
		:global(.so-foundation-tabs-showcase__panel-3) {
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
		}
		:global(.so-foundation-tabs-showcase__panel-4) {
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
		}
		:global(.so-foundation-tabs-showcase__panel-5) {
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
		}
		:global(.so-foundation-tabs-showcase__panel-6) {
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
		}
		:global(.so-foundation-tabs-showcase__showcase) {
			gap: var(--so-space-2xl);
		}
		:global(.so-foundation-tabs-showcase__tab-list) {
			gap: var(--so-space-md);
		}
	}
	@media (min-width: 1024px) {
		:global(.so-foundation-tabs-showcase__content-1) {
			padding-block-start: var(--so-space-xs);
		}
		:global(.so-foundation-tabs-showcase__content-2) {
			padding-block-start: var(--so-space-xs);
		}
		:global(.so-foundation-tabs-showcase__content-3) {
			padding-block-start: var(--so-space-xs);
		}
		:global(.so-foundation-tabs-showcase__content-4) {
			padding-block-start: var(--so-space-xs);
		}
		:global(.so-foundation-tabs-showcase__content-5) {
			padding-block-start: var(--so-space-xs);
		}
		:global(.so-foundation-tabs-showcase__content-6) {
			padding-block-start: var(--so-space-xs);
		}
		:global(.so-foundation-tabs-showcase__lead) {
			margin-block-start: var(--so-space-md);
		}
		:global(.so-foundation-tabs-showcase__panel-1) {
			gap: var(--so-space-2xl);
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
		}
		:global(.so-foundation-tabs-showcase__panel-2) {
			gap: var(--so-space-2xl);
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
		}
		:global(.so-foundation-tabs-showcase__panel-3) {
			gap: var(--so-space-2xl);
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
		}
		:global(.so-foundation-tabs-showcase__panel-4) {
			gap: var(--so-space-2xl);
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
		}
		:global(.so-foundation-tabs-showcase__panel-5) {
			gap: var(--so-space-2xl);
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
		}
		:global(.so-foundation-tabs-showcase__panel-6) {
			gap: var(--so-space-2xl);
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
		}
		:global(.so-foundation-tabs-showcase__showcase) {
			gap: var(--so-space-2xl);
		}
		:global(.so-foundation-tabs-showcase__tab-list) {
			gap: var(--so-space-md);
		}
	}
</style>
