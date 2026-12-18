<script lang="ts">
	// Melengkapi Ikatan Bilangan (Bagian–Bagian–Keseluruhan)
	import DiagramIkatan from '#lib/components/common/DiagramIkatan.svelte';
	import type { SoalIkatan } from '#lib/types';

	interface Props {
		soal: SoalIkatan;
		terkunci?: boolean;
		onjawab: (nilai: number) => void;
	}

	let { soal, terkunci = false, onjawab }: Props = $props();
	let jawaban = $state<number | null>(null);

	function kirim(e: SubmitEvent) {
		e.preventDefault();
		onjawab(jawaban ?? NaN);
	}

	const kalimat = $derived(
		soal.dicari === 'keseluruhan'
			? `${soal.bagian1} + ${soal.bagian2} = ?`
			: `${soal.keseluruhan} − ${soal.dicari === 'bagian1' ? soal.bagian2 : soal.bagian1} = ?`
	);
</script>

<form class="flex flex-col items-center gap-4" onsubmit={kirim}>
	<DiagramIkatan keseluruhan={soal.keseluruhan} bagian1={soal.bagian1} bagian2={soal.bagian2} kosong={soal.dicari} sorot={soal.dicari}>
		{#snippet isian()}
			<input
				type="number"
				inputmode="numeric"
				bind:value={jawaban}
				class="h-14 w-16 rounded-full bg-pensil/30 text-center text-3xl font-extrabold outline-none focus:bg-pensil/50"
				disabled={terkunci}
				aria-label="angka yang hilang"
			/>
		{/snippet}
	</DiagramIkatan>
	<p class="text-2xl font-extrabold text-tinta/70">{kalimat}</p>
	<button type="submit" class="tombol-hijau" disabled={terkunci}>✅ Periksa Jawaban</button>
</form>
