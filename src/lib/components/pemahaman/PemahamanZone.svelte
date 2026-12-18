<script lang="ts">
	import { game } from '#lib/state/game.svelte';
	import { ui } from '#lib/state/ui.svelte';
	import type { MejaId } from '#lib/types';
	import { mainkan } from '#lib/utils/sound';
	import { untrack } from 'svelte';
	import MejaPenjumlahan from './MejaPenjumlahan.svelte';
	import MejaPengurangan from './MejaPengurangan.svelte';
	import MejaPerkalian from './MejaPerkalian.svelte';
	import MejaPembagian from './MejaPembagian.svelte';
	import PapanModelBatang from './PapanModelBatang.svelte';

	const MEJA: { id: MejaId; label: string; ikon: string; warna: string }[] = [
		{ id: 'penjumlahan', label: 'Meja Penjumlahan', ikon: '➕', warna: '#ef476f' },
		{ id: 'pengurangan', label: 'Meja Pengurangan', ikon: '➖', warna: '#118ab2' },
		{ id: 'perkalian', label: 'Meja Perkalian', ikon: '✖️', warna: '#f3722c' },
		{ id: 'pembagian', label: 'Meja Pembagian & Keluarga Fakta', ikon: '➗', warna: '#2d8a5f' },
		{ id: 'modelBatang', label: 'Papan Model Batang', ikon: '📊', warna: '#7b5ea7' }
	];

	$effect(() => {
		const meja = ui.mejaAktif;
		untrack(() => game.tandaiMeja(meja));
	});

	function pilih(id: MejaId) {
		mainkan('klik');
		ui.mejaAktif = id;
	}
</script>

<div class="mb-4">
	<h1 class="text-3xl font-extrabold">🧮 Zona Pemahaman</h1>
	<p class="text-lg text-tinta/70">Laboratorium Alat Peraga Kelas – pegang, geser, gabung, dan pecah benda untuk memahami konsep!</p>
</div>

<div class="mb-5 flex gap-2 overflow-x-auto pb-2" role="tablist" aria-label="Meja alat peraga">
	{#each MEJA as m (m.id)}
		<button
			type="button"
			role="tab"
			aria-selected={ui.mejaAktif === m.id}
			onclick={() => pilih(m.id)}
			class={[
				'flex shrink-0 items-center gap-2 rounded-2xl border-4 px-4 py-2 text-base font-extrabold whitespace-nowrap transition',
				ui.mejaAktif === m.id ? 'text-white shadow-md' : 'border-tinta/10 bg-white hover:bg-kertas'
			]}
			style:background={ui.mejaAktif === m.id ? m.warna : undefined}
			style:border-color={ui.mejaAktif === m.id ? m.warna : undefined}
		>
			<span aria-hidden="true">{m.ikon}</span>{m.label}
		</button>
	{/each}
</div>

{#key ui.mejaAktif}
	<div role="tabpanel">
		{#if ui.mejaAktif === 'penjumlahan'}
			<MejaPenjumlahan />
		{:else if ui.mejaAktif === 'pengurangan'}
			<MejaPengurangan />
		{:else if ui.mejaAktif === 'perkalian'}
			<MejaPerkalian />
		{:else if ui.mejaAktif === 'pembagian'}
			<MejaPembagian />
		{:else}
			<PapanModelBatang />
		{/if}
	</div>
{/key}
