<script lang="ts">
	// Hitung Cepat Mental (Unit 10)
	import type { SoalMental } from '#lib/types';

	interface Props {
		soal: SoalMental;
		terkunci?: boolean;
		onjawab: (nilai: number) => void;
	}

	let { soal, terkunci = false, onjawab }: Props = $props();
	let jawaban = $state<number | null>(null);

	function kirim(e: SubmitEvent) {
		e.preventDefault();
		onjawab(jawaban ?? NaN);
	}
</script>

<form class="flex flex-col items-center gap-4" onsubmit={kirim}>
	<div class="papan-tulis flex flex-wrap items-center justify-center gap-3 rounded-3xl px-6 py-5">
		<span class="tulisan-kapur text-5xl font-extrabold">{soal.a} {soal.operasi === '+' ? '+' : '−'} {soal.b} =</span>
		<input
			type="number"
			inputmode="numeric"
			bind:value={jawaban}
			class="kotak-angka !h-16 !w-32 !text-4xl"
			disabled={terkunci}
			aria-label="jawaban hitung cepat"
		/>
	</div>
	<p class="rounded-full bg-ungu/10 px-4 py-1 font-bold text-ungu">
		⚡ Strategi: {soal.strategi === 'bulatkan' ? `bulatkan ${soal.b} ke ${soal.pembulatan ?? 'puluhan terdekat'} dulu` : 'pecah bilangan menurut nilai tempat'}
	</p>
	<button type="submit" class="tombol-hijau" disabled={terkunci}>✅ Periksa Jawaban</button>
</form>
