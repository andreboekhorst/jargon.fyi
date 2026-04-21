<script lang="ts">
	import type { GlossaryEntry } from '$lib/data/types.js';

	let { term }: { term: GlossaryEntry } = $props();
	let facet = $derived(term.category || term.type);
</script>

<div class="menuBar">
	<div class="breadcrumbs">
		<span class="hideSmall">
			<a href="/">all</a> <span>&gt;</span>
			<a href="/?active={facet}">{facet}</a> <span>&gt;</span>
			{term.acronym || term.term}
		</span>
		<span class="hideLarge"><a href="/">View all</a></span>
	</div>
	<div class="rightSide">
		<a href="/" target="new">by jargon.fyi</a>
	</div>
</div>
