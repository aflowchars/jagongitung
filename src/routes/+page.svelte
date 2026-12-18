<script lang="ts">
	import Beranda from '#lib/components/common/Beranda.svelte';
	import PemahamanZone from '#lib/components/pemahaman/PemahamanZone.svelte';
	import PetualanganZone from '#lib/components/adventure/PetualanganZone.svelte';
	import RaporSaya from '#lib/components/assessment/RaporSaya.svelte';
	import { ui } from '#lib/state/ui.svelte.ts';
	import { fade } from 'svelte/transition';
</script>

{#key ui.tampilan}
	<div in:fade={{ duration: 200 }}>
		{#if ui.tampilan === 'beranda'}
			<Beranda />
		{:else if ui.tampilan === 'pemahaman'}
			<PemahamanZone />
		{:else if ui.tampilan === 'petualangan'}
			<PetualanganZone />
		{:else}
			<RaporSaya />
		{/if}
	</div>
{/key}
