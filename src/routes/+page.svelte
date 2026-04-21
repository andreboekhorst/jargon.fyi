<script lang="ts">
	import Header from '$lib/components/Header.svelte';
	import Menu from '$lib/components/Menu.svelte';
	import TermList from '$lib/components/TermList.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import { filterByCategories } from '$lib/data/helpers.js';
	import { page } from '$app/state';
	import { SITE_URL, SITE_NAME } from '$lib/config.js';
	import type { PageData } from './$types.js';

	let { data }: { data: PageData } = $props();

	let allFilters: string[] = $derived(
		[...new Set(data.terms.map((t) => t.category).filter(Boolean))].sort()
	);
	let activeParam = $derived(page.url.searchParams.get('active'));
	let active: string[] = $state([]);

	$effect(() => {
		const requested = (activeParam ?? '')
			.split(',')
			.map((s) => s.trim())
			.filter((s) => allFilters.includes(s));
		active = requested.length > 0 ? requested : [...allFilters];
	});

	let filteredTerms = $derived(filterByCategories(data.terms, active));
</script>

<svelte:head>
	<title>Fashion-Tech Glossary - {SITE_NAME}</title>
	<meta
		name="description"
		content="Glossary of fashion-tech terms, covering production, merchandising, supply chain, retail and the software that powers them. - {SITE_NAME}"
	/>
	<meta property="og:title" content="Fashion-Tech Glossary - {SITE_NAME}" />
	<meta
		property="og:description"
		content="Glossary of fashion-tech terms, covering production, merchandising, supply chain, retail and the software that powers them. - {SITE_NAME}"
	/>
	<meta property="og:type" content="website" />
	<meta property="og:url" content={SITE_URL} />
	<meta property="og:image" content="{SITE_URL}/icon.png" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content="Fashion-Tech Glossary - {SITE_NAME}" />
	<meta
		name="twitter:description"
		content="Glossary of fashion-tech terms, covering production, merchandising, supply chain, retail and the software that powers them. - {SITE_NAME}"
	/>
	<meta name="twitter:image" content="{SITE_URL}/icon.png" />
	<meta
		name="keywords"
		content="fashion, fashion-tech, glossary, merchandising, supply chain, retail, apparel, production"
	/>
	<meta name="author" content={SITE_NAME} />
	<link rel="canonical" href={SITE_URL} />
</svelte:head>

<div class="App">
	<Header />
	<Menu filters={allFilters} bind:active />

	<div class="mainSection">
		<TermList terms={filteredTerms} />
	</div>

	<Footer />
</div>
