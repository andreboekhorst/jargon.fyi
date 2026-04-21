<script lang="ts">
	import { SITE_URL, SITE_NAME } from '$lib/config.js';

	let {
		filters,
		active = $bindable()
	}: { filters: string[]; active: string[] } = $props();

	function toggleFilter(e: Event, filter: string) {
		e.preventDefault();

		if (filters.length <= active.length) {
			// All filters active → solo this one
			active = [filter];
		} else if (active.length === 1 && active.includes(filter)) {
			// Only one active and it's this one → do nothing
		} else if (active.includes(filter)) {
			// Remove it
			active = active.filter((f) => f !== filter);
		} else {
			// Add it
			active = [...active, filter];
		}
	}

	function isActive(filter: string): boolean {
		return active.includes(filter);
	}
</script>

<div class="menuBar">
	<div class="filters">
		{#each filters as filter}
			<span>
				<a
					href=""
					onclick={(e) => toggleFilter(e, filter)}
					class={isActive(filter) ? '' : 'disabled'}
				>
					{filter}
				</a>
			</span>
		{/each}
	</div>
	<div class="rightSide">
		<a href={SITE_URL} target="new">by {SITE_NAME}</a>
	</div>
</div>
