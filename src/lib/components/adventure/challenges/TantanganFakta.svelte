<script lang="ts">
	// Keluarga Fakta: 2 kalimat perkalian + 2 kalimat pembagian dari satu susunan benda
	import IkonBenda from '#lib/components/common/IkonBenda.svelte';
	import type { SoalFakta } from '#lib/types';
	import { kalimatKeluargaFakta } from '#lib/utils/feedbackEngine';

	interface Props {
		soal: SoalFakta;
		terkunci?: boolean;
		onjawab: (nilai: number[]) => void;
	}

	let { soal, terkunci = false, onjawab }: Props = $props();

	const kalimat = $derived(kalimatKeluargaFakta(soal.baris, soal.kolom));
	let isian = $state<(number | null)[]>([null, null, null, null]);

	function kirim(e: SubmitEvent) {
		e.preventDefault();
		onjawab(isian.map((x) => (x === null ? NaN : x)));
	}
</script>

<form class="flex flex-col items-center gap-4" onsubmit={kirim}>
	<div class="inline-grid gap-1.5 rounded-2xl bg-daun/10 p-3" style:grid-template-columns={`repeat(${soal.kolom}, minmax(0, 1fr))`}>
		{#each Array(soal.baris * soal.kolom) as _, i (i)}
			<IkonBenda benda={soal.benda} ukuran={38} />
		{/each}
	</div>
	<p class="font-bold text-tinta/60">{soal.baris} baris, setiap baris {soal.kolom}</p>
	<div class="grid w-full max-w-xl gap-2 sm:grid-cols-2">
		{#each kalimat as k, i (i)}
			<div class={['flex items-center justify-center gap-2 rounded-2xl px-3 py-2 text-3xl font-extrabold', i < 2 ? 'bg-oranye/10' : 'bg-daun/10']}>
				<span class="mr-1 text-sm text-tinta/50">{i + 1}.</span>
				{#each k.bagian as b, j (j)}
					{#if b === null}
						<input
							type="number"
							inputmode="numeric"
							bind:value={isian[i]}
							class="kotak-angka !h-12 !w-16 !text-2xl"
							disabled={terkunci}
							aria-label={`isian kalimat ${i + 1}`}
						/>
					{:else}
						<span>{b}</span>
					{/if}
				{/each}
			</div>
		{/each}
	</div>
	<button type="submit" class="tombol-hijau" disabled={terkunci}>✅ Periksa Keluarga Fakta</button>
</form>
