<script lang="ts">
	import PapanNilaiTempat from './PapanNilaiTempat.svelte';
	import IkatanBilanganLab from './IkatanBilanganLab.svelte';
	import GarisBilanganLab from './GarisBilanganLab.svelte';

	type Sub = 'blok' | 'ikatan' | 'garis';
	let sub = $state<Sub>('blok');

	const SUB: { id: Sub; label: string }[] = [
		{ id: 'blok', label: '🧱 Blok Nilai Tempat & Menyimpan' },
		{ id: 'ikatan', label: '🔗 Ikatan Bilangan & Buat Sepuluh' },
		{ id: 'garis', label: '🐸 Garis Bilangan & Hitung Cepat' }
	];
</script>

<div class="mb-4 flex flex-wrap gap-2">
	{#each SUB as s (s.id)}
		<button
			type="button"
			class={['rounded-full border-2 px-4 py-1.5 font-bold', sub === s.id ? 'border-ratusan bg-ratusan text-white' : 'border-ratusan/40 bg-white']}
			onclick={() => (sub = s.id)}>{s.label}</button
		>
	{/each}
</div>

{#if sub === 'blok'}
	<PapanNilaiTempat />
{:else if sub === 'ikatan'}
	<IkatanBilanganLab />
{:else}
	<GarisBilanganLab />
{/if}
