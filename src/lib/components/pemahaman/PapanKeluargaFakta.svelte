<script lang="ts">
	// Papan Keluarga Fakta: 2 kalimat perkalian + 2 kalimat pembagian yang saling terhubung
	import { scale } from 'svelte/transition';

	interface Props {
		baris: number;
		kolom: number;
		judul?: string;
	}

	let { baris, kolom, judul = 'Keluarga Fakta' }: Props = $props();

	const total = $derived(baris * kolom);
	const kalimat = $derived([
		[baris, '×', kolom, '=', total],
		[kolom, '×', baris, '=', total],
		[total, '÷', baris, '=', kolom],
		[total, '÷', kolom, '=', baris]
	] as (number | string)[][]);

	function warna(n: number | string, posisi: number): string {
		if (typeof n === 'string') return 'text-tinta/60';
		if (n === total && (posisi === 0 || posisi === 4)) return 'text-ungu';
		if (n === baris && baris !== kolom) return 'text-oranye';
		if (n === kolom && baris !== kolom) return 'text-daun-tua';
		return 'text-langit';
	}
</script>

<div class="rounded-3xl border-4 border-ungu/40 bg-white p-4">
	<div class="mb-2 flex items-center justify-between gap-2">
		<p class="text-lg font-extrabold text-ungu">🏠 {judul}</p>
		<p class="text-sm font-bold text-tinta/60">angka: {baris}, {kolom}, {total}</p>
	</div>
	{#key `${baris}-${kolom}`}
		<div class="grid gap-2 sm:grid-cols-2">
			{#each kalimat as k, i (i)}
				<div
					in:scale={{ start: 0.7, duration: 300, delay: i * 80 }}
					class={['rounded-2xl px-3 py-2 text-center text-2xl font-extrabold', i < 2 ? 'bg-oranye/10' : 'bg-daun/10']}
				>
					{#each k as bagian, j (j)}
						<span class={['mx-0.5', warna(bagian, j)]}>{bagian}</span>
					{/each}
				</div>
			{/each}
		</div>
	{/key}
</div>
