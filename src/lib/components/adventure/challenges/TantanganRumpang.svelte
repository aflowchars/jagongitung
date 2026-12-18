<script lang="ts">
	// Mengisi angka rumpang (termasuk tantangan membuka KUNCI PINTU ruangan berikutnya)
	import type { SoalRumpang } from '#lib/types';
	import { scale } from 'svelte/transition';

	interface Props {
		soal: SoalRumpang;
		terkunci?: boolean;
		/** true setelah dijawab benar (pintu terbuka) */
		terbuka?: boolean;
		onjawab: (nilai: number) => void;
	}

	let { soal, terkunci = false, terbuka = false, onjawab }: Props = $props();
	let jawaban = $state<number | null>(null);

	function kirim(e: SubmitEvent) {
		e.preventDefault();
		onjawab(jawaban ?? NaN);
	}

	const simbol = $derived(soal.operasi === '-' ? '−' : soal.operasi);
</script>

{#snippet suku(n: number | null)}
	{#if n === null}
		<input
			type="number"
			inputmode="numeric"
			bind:value={jawaban}
			class="kotak-angka !h-16 !w-24 !text-4xl"
			disabled={terkunci}
			aria-label="angka rumpang"
		/>
	{:else}
		<span>{n}</span>
	{/if}
{/snippet}

<form class="flex flex-col items-center gap-4" onsubmit={kirim}>
	{#if soal.kunciPintu}
		<!-- Pintu ruangan dengan gembok -->
		<div class="relative h-44 w-36">
			<div class="absolute inset-0 rounded-t-[3rem] border-8 border-kayu-tua bg-kayu/30"></div>
			<div
				class="absolute inset-2 origin-left rounded-t-[2.5rem] border-4 border-kayu-tua bg-kayu transition-transform duration-700"
				style:transform={terbuka ? 'perspective(400px) rotateY(-75deg)' : undefined}
			>
				<div class="absolute top-[45%] right-3 h-4 w-4 rounded-full bg-pensil"></div>
				<div class="absolute inset-x-4 top-6 h-12 rounded-t-2xl border-4 border-kayu-tua/50"></div>
			</div>
			{#if !terbuka}
				<div class="absolute top-[40%] left-1/2 -translate-x-1/2 text-5xl drop-shadow" out:scale={{ duration: 400 }}>🔒</div>
			{:else}
				<div class="absolute top-[40%] left-1/2 -translate-x-1/2 text-5xl" in:scale={{ start: 0.2, duration: 500 }}>✨</div>
			{/if}
		</div>
	{/if}
	<div class="papan-tulis flex flex-wrap items-center justify-center gap-3 rounded-3xl px-6 py-5 text-5xl font-extrabold">
		<span class="tulisan-kapur flex items-center gap-3">
			{@render suku(soal.suku[0])}
			<span>{simbol}</span>
			{@render suku(soal.suku[1])}
			<span>=</span>
			{@render suku(soal.suku[2])}
		</span>
	</div>
	<button type="submit" class="tombol-hijau" disabled={terkunci}>{soal.kunciPintu ? '🔑 Buka Gembok' : '✅ Periksa Jawaban'}</button>
</form>
