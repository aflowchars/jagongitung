<script lang="ts">
	// Soal cerita: WAJIB menyusun Model Batang dulu, lalu memilih operasi, lalu menghitung
	import ModelBatangPenyusun from '#lib/components/common/ModelBatangPenyusun.svelte';
	import ModelBatangStatis from '#lib/components/common/ModelBatangStatis.svelte';
	import type { SoalModel } from '#lib/types';
	import { mainkan } from '#lib/utils/sound';
	import { scale } from 'svelte/transition';

	interface Props {
		soal: SoalModel;
		terkunci?: boolean;
		selesai?: boolean;
		onjawab: (nilai: number) => void;
		onsusun: (benar: boolean, pesan: string) => void;
	}

	let { soal, terkunci = false, selesai = false, onjawab, onsusun }: Props = $props();

	let tahap = $state<1 | 2 | 3>(1);
	let jawaban = $state<number | null>(null);
	let operasiPilihan = $state<SoalModel['operasi'] | null>(null);

	const OPERASI: SoalModel['operasi'][] = ['+', '-', '×', '÷'];
	const LABEL_OP: Record<SoalModel['operasi'], string> = { '+': '+', '-': '−', '×': '×', '÷': '÷' };

	function saatPeriksaModel(benar: boolean, pesan: string) {
		onsusun(benar, pesan);
		if (benar) tahap = 2;
	}

	function pilihOperasi(op: SoalModel['operasi']) {
		operasiPilihan = op;
		if (op === soal.operasi) {
			mainkan('bintang');
			tahap = 3;
			onsusun(true, 'Operasinya tepat! Sekarang hitung dengan teliti.');
		} else {
			mainkan('salah');
			const saran =
				soal.model.kurung.teks === '?' && soal.model.kurung.jenis === 'keseluruhan'
					? soal.model.tipe === 'unitSama'
						? 'Ada beberapa batang yang SAMA PANJANG dan keseluruhannya ditanyakan.'
						: 'Tanda tanya ada di KESELURUHAN, jadi bagian-bagiannya digabung.'
					: soal.model.kurung.jenis === 'selisih'
						? 'Yang ditanyakan adalah SELISIH dua batang.'
						: soal.model.tipe === 'bagiRata' || soal.model.tipe === 'kelompokUnit'
							? 'Keseluruhan dibagi menjadi beberapa bagian yang SAMA PANJANG.'
							: 'Keseluruhan sudah diketahui, yang dicari adalah salah satu BAGIAN.';
			onsusun(false, `Hmm, lihat lagi model batangmu. ${saran} Operasi apa yang cocok?`);
		}
	}

	function kirim(e: SubmitEvent) {
		e.preventDefault();
		onjawab(jawaban ?? NaN);
	}
</script>

<div class="space-y-4">
	<ol class="flex flex-wrap justify-center gap-2 text-sm font-bold">
		{#each ['Susun Model Batang', 'Pilih Operasi', 'Hitung Jawaban'] as l, i (i)}
			<li class={['rounded-full px-3 py-1', tahap === i + 1 ? 'bg-ungu text-white' : tahap > i + 1 ? 'bg-daun/20 text-daun-tua' : 'bg-tinta/5 text-tinta/50']}>
				{tahap > i + 1 ? '✔' : i + 1}. {l}
			</li>
		{/each}
	</ol>

	{#if tahap === 1}
		<ModelBatangPenyusun spec={soal.model} terkunci={terkunci} onperiksa={saatPeriksaModel} />
	{:else}
		<div class="rounded-2xl bg-white p-3">
			<ModelBatangStatis spec={soal.model} jawaban={selesai ? soal.jawaban : null} />
		</div>
		{#if tahap === 2}
			<div in:scale={{ start: 0.9 }} class="flex flex-col items-center gap-3 rounded-2xl bg-langit/10 p-4">
				<p class="text-xl font-extrabold">Operasi apa yang kita pakai?</p>
				<div class="flex gap-3">
					{#each OPERASI as op (op)}
						<button
							type="button"
							class={['h-16 w-16 rounded-2xl border-4 text-4xl font-extrabold transition', operasiPilihan === op ? 'border-apel bg-apel/10' : 'border-tinta/15 bg-white hover:bg-pensil/30']}
							disabled={terkunci}
							onclick={() => pilihOperasi(op)}
							aria-label={`operasi ${LABEL_OP[op]}`}>{LABEL_OP[op]}</button
						>
					{/each}
				</div>
			</div>
		{:else}
			<form in:scale={{ start: 0.9 }} class="flex flex-col items-center gap-3 rounded-2xl bg-pensil/15 p-4" onsubmit={kirim}>
				<p class="flex flex-wrap items-center justify-center gap-2 text-3xl font-extrabold">
					<span>{soal.angka[0]} {LABEL_OP[soal.operasi]} {soal.angka[1]} =</span>
					<input type="number" inputmode="numeric" bind:value={jawaban} class="kotak-angka !w-28" disabled={terkunci} aria-label="jawaban" />
					<span class="text-xl">{soal.satuan}</span>
				</p>
				<button type="submit" class="tombol-hijau" disabled={terkunci}>✅ Periksa Jawaban</button>
			</form>
		{/if}
	{/if}
</div>
