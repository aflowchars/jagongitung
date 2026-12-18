<script lang="ts">
	import { DAFTAR_POS } from '#lib/data/questions';
	import { ui } from '#lib/state/ui.svelte';
	import MainPos from './MainPos.svelte';
	import PetaSekolah from './PetaSekolah.svelte';

	const posAktif = $derived(ui.posAktif ? DAFTAR_POS.find((p) => p.id === ui.posAktif) : undefined);
</script>

{#if posAktif}
	{#key posAktif.id}
		<MainPos pos={posAktif} />
	{/key}
{:else}
	<PetaSekolah />
{/if}
