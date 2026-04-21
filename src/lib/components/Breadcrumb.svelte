<script lang="ts">
	import { resolve } from '$app/paths';
	import { SITE_URL, SITE_NAME } from '$lib/config.js';
	import type { GlossaryEntry } from '$lib/data/types.js';

	let { term }: { term: GlossaryEntry } = $props();
	let facet = $derived(term.category || term.type);
	let rootHref = resolve('/');
</script>

<div class="menuBar">
	<div class="breadcrumbs">
		<span class="hideSmall">
			<a href={rootHref}>all</a> <span>&gt;</span>
			<a href="{rootHref}?active={facet}">{facet}</a> <span>&gt;</span>
			{term.acronym || term.term}
		</span>
		<span class="hideLarge"><a href={rootHref}>View all</a></span>
	</div>
	<div class="rightSide">
		<a href={SITE_URL} target="new">by {SITE_NAME}</a>
	</div>
</div>
