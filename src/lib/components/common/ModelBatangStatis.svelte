<script lang="ts">
	import type { SpesifikasiModel } from '#lib/types';
	import KurungKurawal from './KurungKurawal.svelte';

	interface Props {
		spec: SpesifikasiModel;
		/** ganti "?" dengan jawaban (setelah benar) */
		jawaban?: number | null;
	}

	let { spec, jawaban = null }: Props = $props();

	const totalBaris = $derived(spec.baris.map((b) => b.segmen.reduce((a, s) => a + s.nilai, 0)));
	const skala = $derived(Math.max(...totalBaris, 1));

	const WARNA_BARIS = ['#bde0fe', '#ffd6a5', '#caffbf'];

	function teks(t: string): string {
		return t === '?' && jawaban !== null ? `${jawaban}` : t;
	}
</script>

<div class="space-y-1">
	{#each spec.baris as baris, i (i)}
		<div class="flex items-center gap-2">
			<div class="w-24 shrink-0 text-right text-sm leading-tight font-bold sm:w-28">{baris.label}</div>
			<div class="relative flex-1">
				<div class="flex h-11" style:width={`${(totalBaris[i] / skala) * 100}%`}>
					{#each baris.segmen as s (s.id)}
						<div
							class="flex min-w-0 items-center justify-center border-2 border-tinta text-base font-extrabold first:rounded-l-md last:rounded-r-md not-first:-ml-0.5"
							style:width={`${(s.nilai / totalBaris[i]) * 100}%`}
							style:background={WARNA_BARIS[i % 3]}
						>
							<span class="truncate px-0.5">{teks(s.teks)}</span>
						</div>
					{/each}
				</div>
				{#if spec.kurung.jenis === 'keseluruhan' && (spec.kurung.baris ?? 0) === i}
					<div style:width={`${(totalBaris[i] / skala) * 100}%`}>
						<KurungKurawal>
							<span class="rounded-md bg-pensil/60 px-2 text-lg font-extrabold">{teks(spec.kurung.teks)}</span>
						</KurungKurawal>
					</div>
				{/if}
				{#if spec.kurung.jenis === 'selisih' && i === 1}
					<div
						class="absolute top-0 h-11 rounded-r-md border-2 border-dashed border-apel/70 bg-apel/10"
						style:left={`${(totalBaris[1] / skala) * 100}%`}
						style:width={`${((totalBaris[0] - totalBaris[1]) / skala) * 100}%`}
					></div>
					<div
						class="relative"
						style:margin-left={`${(totalBaris[1] / skala) * 100}%`}
						style:width={`${((totalBaris[0] - totalBaris[1]) / skala) * 100}%`}
					>
						<KurungKurawal warna="#e63946">
							<span class="rounded-md bg-pensil/60 px-2 text-lg font-extrabold">{teks(spec.kurung.teks)}</span>
						</KurungKurawal>
					</div>
				{/if}
			</div>
		</div>
	{/each}
</div>
