<script lang="ts">
	import type { Skor, Tingkat } from '#lib/utils/assessment';
	import { INFO_TINGKAT } from '#lib/utils/assessment';

	interface Props {
		label: string;
		skor: Skor;
		tingkat: Tingkat;
		onlatih?: () => void;
	}

	let { label, skor, tingkat, onlatih }: Props = $props();
	const info = $derived(INFO_TINGKAT[tingkat]);
</script>

<div class="rounded-2xl border-2 border-tinta/10 bg-white p-3">
	<div class="mb-2 flex flex-wrap items-center justify-between gap-2">
		<p class="text-lg font-extrabold">{label}</p>
		<span class="rounded-full px-3 py-0.5 text-sm font-extrabold text-white" style:background={info.warna}>{info.ikon} {info.label}</span>
	</div>
	{#if skor.jumlah === 0}
		<p class="text-sm text-tinta/60">Belum ada soal yang dikerjakan untuk bagian ini.</p>
	{:else}
		<div class="space-y-1.5">
			<div class="flex items-center gap-2">
				<span class="w-24 shrink-0 text-sm font-bold">Ketepatan</span>
				<div class="h-4 flex-1 overflow-hidden rounded-full bg-tinta/10">
					<div class="h-full rounded-full bg-langit transition-[width] duration-700" style:width={`${skor.ketepatan}%`}></div>
				</div>
				<span class="w-12 text-right font-extrabold">{skor.ketepatan}%</span>
			</div>
			<div class="flex items-center gap-2">
				<span class="w-24 shrink-0 text-sm font-bold">Pemahaman</span>
				<div class="h-4 flex-1 overflow-hidden rounded-full bg-tinta/10">
					<div class="h-full rounded-full bg-ungu transition-[width] duration-700" style:width={`${skor.pemahaman}%`}></div>
				</div>
				<span class="w-12 text-right font-extrabold">{skor.pemahaman}%</span>
			</div>
		</div>
		<p class="mt-1.5 text-xs text-tinta/60">
			{skor.jumlah} soal · {skor.benarPertama} benar di percobaan pertama · {skor.mandiri} benar tanpa bantuan
		</p>
	{/if}
	{#if onlatih && tingkat !== 'dikuasai'}
		<button type="button" class="tidak-dicetak mt-2 text-sm font-bold text-puluhan underline" onclick={onlatih}>Latihan di Zona Pemahaman →</button>
	{/if}
</div>
