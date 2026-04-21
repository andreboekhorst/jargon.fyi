<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { asset, resolve } from '$app/paths';
	import Fuse from 'fuse.js';
	import type { GlossaryEntry } from '$lib/data/types.js';

	const section = $derived(
		page.data.section as { slug: string; title: string } | null | undefined
	);
	const sectionTitle = $derived(section?.title ?? 'Glossary');

	const termArr = $derived(
		((page.data.terms as GlossaryEntry[] | undefined) ?? []).filter((t) => t.term !== '')
	);

	const fuse = $derived(
		new Fuse<GlossaryEntry>(termArr, {
			shouldSort: true,
			threshold: 0.2,
			location: 0,
			distance: 100,
			minMatchCharLength: 2,
			keys: ['term', 'acronym']
		})
	);

	let searchQuery = $state('');
	let searchActive = $state(false);
	let searchInput: HTMLInputElement | undefined = $state();

	let searchResults = $derived(
		searchQuery.length >= 2
			? fuse.search(searchQuery).filter((x) => x.item.term !== '')
			: []
	);

	function onSubmit(e: Event) {
		e.preventDefault();
		if (searchResults.length > 0) {
			onSearchClick(searchResults[0].item);
		} else {
			searchQuery = '';
			searchInput?.blur();
		}
	}

	function onSearchClick(term: GlossaryEntry) {
		searchQuery = '';
		goto(resolve('/[slug]', { slug: term.slug }));
		searchInput?.blur();
	}

	function setSearch(e: Event, val: boolean) {
		e.preventDefault();
		if (val) {
			searchInput?.focus();
		} else {
			searchQuery = '';
			searchInput?.blur();
		}
	}

	function onFocus() {
		searchActive = true;
	}

	function onBlur() {
		searchActive = false;
		if (searchResults.length === 0) {
			searchQuery = '';
		}
	}

	onMount(() => {
		const handleKeyPress = () => {
			if (searchQuery.length === 0) {
				searchInput?.focus();
			}
		};
		document.addEventListener('keypress', handleKeyPress);
		return () => {
			document.removeEventListener('keypress', handleKeyPress);
		};
	});
</script>

<header>
	<div class="wrapper">
		<div class="title">{sectionTitle} Jargon</div>
		<div class="searchHolder">
			<div class="buttons">
				{#if !(searchActive || searchQuery.length > 0)}
					<a href="" class="btnSearch" onclick={(e) => setSearch(e, true)}>
						<img src={asset('/search.svg')} alt="Search" />
					</a>
				{:else}
					<a href="" class="btnClose" onclick={(e) => setSearch(e, false)}>
						<img src={asset('/x.svg')} alt="Close" />
					</a>
				{/if}
			</div>
			<form onsubmit={onSubmit}>
				<input
					type="search"
					bind:value={searchQuery}
					onfocus={onFocus}
					onblur={onBlur}
					bind:this={searchInput}
					maxlength="40"
				/>
			</form>
		</div>
		{#if searchResults.length > 0}
			<div class="searchResults">
				{#each searchResults as result, i}
					<div class="searchItem">
						<a
							role="button"
							tabindex="0"
							onmousedown={() => onSearchClick(result.item)}
							onkeypress={(e) => e.key === 'Enter' && onSearchClick(result.item)}
						>
							{result.item.term}
						</a>
					</div>
				{/each}
			</div>
		{/if}
	</div>
</header>
