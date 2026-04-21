<script lang="ts">
	let { variant = 'home' }: { variant?: 'home' | 'about' | 'term' } = $props();
</script>

<footer>
	{#if variant === 'about' || variant === 'term'}
		<a href="https://www.latent.nu" target="_new">Brought to you by LatentSpace</a>
	{:else}
		Design and Development by <a href="https://www.andreboekhorst.nl" target="_new">André Boekhorst</a>
	{/if}
</footer>
