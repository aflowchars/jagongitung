<script lang="ts">
	import type { Snippet } from 'svelte';

	type Posisi = 'keseluruhan' | 'bagian1' | 'bagian2';

	interface Props {
		keseluruhan: string | number;
		bagian1: string | number;
		bagian2: string | number;
		/** posisi lingkaran yang diganti dengan isian (snippet) */
		kosong?: Posisi | null;
		isian?: Snippet;
		sorot?: Posisi | null;
	}

	let { keseluruhan, bagian1, bagian2, kosong = null, isian, sorot = null }: Props = $props();

	const nilai = $derived<Record<Posisi, string | number>>({ keseluruhan, bagian1, bagian2 });
</script>

{#snippet lingkaran(pos: Posisi, label: string)}
	<div class={['flex items-center gap-1', pos === 'keseluruhan' ? 'flex-col-reverse' : 'flex-col']}>
		<div
			class={[
				'flex h-20 w-20 items-center justify-center rounded-full border-4 bg-white text-3xl font-extrabold shadow-sm sm:h-24 sm:w-24',
				pos === 'keseluruhan' ? 'border-ungu text-ungu' : 'border-langit text-tinta',
				sorot === pos && 'ring-4 ring-pensil'
			]}
		>
			{#if kosong === pos && isian}
				{@render isian()}
			{:else}
				{nilai[pos]}
			{/if}
		</div>
		<span class="text-xs font-bold text-tinta/60 uppercase">{label}</span>
	</div>
{/snippet}

<div class="relative mx-auto w-64 sm:w-72">
	<svg class="absolute inset-0 h-full w-full" viewBox="0 0 280 210" preserveAspectRatio="none" aria-hidden="true">
		<line x1="140" y1="70" x2="62" y2="140" stroke="#1d3557" stroke-width="4" stroke-linecap="round" />
		<line x1="140" y1="70" x2="218" y2="140" stroke="#1d3557" stroke-width="4" stroke-linecap="round" />
	</svg>
	<div class="relative flex flex-col items-center gap-8">
		{@render lingkaran('keseluruhan', 'Keseluruhan')}
		<div class="flex w-full justify-between">
			{@render lingkaran('bagian1', 'Bagian')}
			{@render lingkaran('bagian2', 'Bagian')}
		</div>
	</div>
</div>
