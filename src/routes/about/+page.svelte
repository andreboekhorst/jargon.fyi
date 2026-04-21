<script lang="ts">
	import Header from '$lib/components/Header.svelte';
	import Menu from '$lib/components/Menu.svelte';
	import TermList from '$lib/components/TermList.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import { filterByTypes } from '$lib/data/helpers.js';
	import type { TermType } from '$lib/data/types.js';
	import type { PageData } from './$types.js';

	let { data }: { data: PageData } = $props();

	let allFilters: TermType[] = $derived(
		[...new Set(data.terms.map((t) => t.type))].sort()
	);
	let active: TermType[] = $state([]);

	$effect(() => {
		if (active.length === 0) active = [...allFilters];
	});

	let filteredTerms = $derived(filterByTypes(data.terms, active));
</script>

<svelte:head>
	<title>About - AI Engineering Glossary</title>
</svelte:head>

<div class="App">
	<Header />
	<Menu filters={allFilters} bind:active />

	<div class="mainSection">
		<TermList terms={filteredTerms} />
	</div>

	<Footer variant="about" />
</div>
