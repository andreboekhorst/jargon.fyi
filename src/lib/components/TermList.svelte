<script lang="ts">
	import { resolve } from '$app/paths';
	import type { GlossaryEntry } from '$lib/data/types.js';
	import { sortedGlossary } from '$lib/data/helpers.js';

	let { terms }: { terms: GlossaryEntry[] } = $props();

	let sorted = $derived(sortedGlossary(terms.filter((t) => t.term !== '')));
</script>

<div class="termList">
	{#each sorted as item, i}
		{@const prevLetter = i > 0 ? sorted[i - 1].slug.charAt(0) : ''}
		{@const currentLetter = item.slug.charAt(0)}
		{#if currentLetter !== prevLetter}
			<h1>{currentLetter}</h1>
		{/if}
		<div>
			<a
				href={resolve('/[slug]', { slug: item.slug })}
				class="{item.type} {item.acronym ? 'abbreviation' : ''}"
			>
				{item.acronym || item.term}
			</a>
			{#if item.link}
				<a href={item.link} class="link" target="new"><span>{item.link}</span></a>
			{/if}
		</div>
	{/each}
</div>
