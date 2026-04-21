<script lang="ts">
	import Header from '$lib/components/Header.svelte';
	import Breadcrumb from '$lib/components/Breadcrumb.svelte';
	import TermList from '$lib/components/TermList.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import { resolve } from '$app/paths';
	import { SITE_URL, SITE_NAME } from '$lib/config.js';
	import type { PageData } from './$types.js';
	import slugify from '@sindresorhus/slugify';

	let { data }: { data: PageData } = $props();

	let showAllParagraphs = $state(false);

	let entry = $derived(data.entry);
	let all = $derived(data.terms);
	let allSlugs = $derived(all.map((t) => t.slug));

	let paragraphs = $derived(entry.explanation.split('\n\n'));
	let firstParagraph = $derived(paragraphs[0]);
	let remainingParagraphs = $derived(paragraphs.slice(1));

	let metaDescription = $derived(
		(entry.short_description?.trim() ||
			firstParagraph.match(/^[^.!?]+[.!?]/)?.[0] ||
			firstParagraph.slice(0, 160)
		).trim()
	);
	let canonicalUrl = $derived(`${SITE_URL}/${entry.slug}`);

	let relatedTerms = $derived(
		entry.related
			.split(',')
			.map((item) => item.trim())
			.filter((item) => item && allSlugs.includes(slugify(item, { lowercase: true })))
	);
</script>

<svelte:head>
	<title>{entry.term} | Fashion-Tech Glossary</title>
	<meta name="description" content={metaDescription} />
	<meta property="og:title" content="{entry.term} | Fashion-Tech Glossary" />
	<meta property="og:description" content={metaDescription} />
	<meta property="og:type" content="article" />
	<meta property="og:url" content={canonicalUrl} />
	<meta property="og:image" content="{SITE_URL}/icon.png" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content="{entry.term} | Fashion-Tech Glossary" />
	<meta name="twitter:description" content={metaDescription} />
	<meta name="twitter:image" content="{SITE_URL}/icon.png" />
	<meta name="author" content={SITE_NAME} />
	<link rel="canonical" href={canonicalUrl} />
</svelte:head>

<div class="App">
	<Header />

	<div class="mainSection">
		<div>
			<Breadcrumb term={entry} />

			<div class="singleTerm">
				<div class="side">
					<strong class="backBtn">
						<a href={resolve('/')}>view all</a><br />
					</strong>
					<ul>
					{#if relatedTerms.length > 0}
						<li class="related">related:</li>
					{/if}
					{#each relatedTerms as item}
						<li>
							<a href={resolve('/[slug]', { slug: slugify(item, { lowercase: true }) })}>{item}</a>
						</li>
					{/each}
					</ul>
				</div>

				<div class="main">
					<div class="animated fadeIn">
						<div class="mainTitle">
							{#if entry.acronym}
								<h1>{entry.acronym}</h1>
							{:else}
								<h1>{entry.term}</h1>
							{/if}
						</div>

						{#if entry.link}
							<p><a href={entry.link} class="link" target="new">{entry.link}</a></p>
						{/if}

						{#if entry.acronym}
							<p class="acronym">{ entry.term }</p>
						{/if}

						<div class="definition">
							<p>{firstParagraph}</p>

							{#if remainingParagraphs.length > 0}
								{#if showAllParagraphs}
									{#each remainingParagraphs as paragraph}
										<p>{paragraph}</p>
									{/each}
								{/if}

								{#if !showAllParagraphs}
									<a
										href="#"
										onclick={(e) => {
											e.preventDefault();
											showAllParagraphs = true;
										}}
										class="more-button"
									>
										More...
									</a>
								{/if}
							{/if}
						</div>

						<p class="external">
							<span>ask: </span>
							<span>
								<a
									href="https://www.perplexity.ai/search?q={encodeURIComponent(
										'Could you explain: ' + entry.term
									)}"
									target="_blank"
									rel="noopener noreferrer">perplexity</a
								> |
							</span>
							<span>
								<a
									href="https://chatgpt.com/?q={encodeURIComponent(
										'Could you explain: ' + entry.term + ' - ' + entry.explanation
									)}"
									target="_blank"
									rel="noopener noreferrer">chatgpt</a
								> |
							</span>
							<span>
								<a
									href="https://claude.ai/new?q={encodeURIComponent(
										'Could you explain: ' + entry.term + ' - ' + entry.explanation
									)}"
									target="_blank"
									rel="noopener noreferrer">claude</a
								>
							</span>
						</p>
					</div>
				</div>
			</div>
		</div>
	</div>

	<div class="footerList">
		<TermList terms={all} />
	</div>

	<Footer variant="term" />
</div>
