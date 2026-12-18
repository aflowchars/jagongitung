<script lang="ts">
	import type { HasilUmpanBalik } from '#lib/types';
	import { scale } from 'svelte/transition';

	interface Props {
		hasil: HasilUmpanBalik | null;
		/** sisa kesempatan (opsional) */
		sisaKesempatan?: number;
	}

	let { hasil, sisaKesempatan }: Props = $props();
</script>

{#if hasil}
	{#key hasil}
		<div
			in:scale={{ start: 0.85, duration: 260 }}
			role="status"
			aria-live="polite"
			class={[
				'flex items-start gap-3 rounded-2xl border-4 px-4 py-3',
				hasil.benar ? 'border-daun bg-daun/10' : 'animate-goyang border-pensil-tua bg-pensil/20'
			]}
		>
			<span class="text-4xl leading-none" aria-hidden="true">{hasil.benar ? '🎉' : '🤔'}</span>
			<div class="min-w-0">
				<p class={['text-xl font-extrabold', hasil.benar ? 'text-daun-tua' : 'text-kayu-tua']}>{hasil.judul}</p>
				<p class="text-lg leading-snug">{hasil.pesan}</p>
				{#if !hasil.benar && sisaKesempatan !== undefined && sisaKesempatan > 0}
					<p class="mt-1 text-sm font-bold text-tinta/60">Kesempatan mencoba lagi: {sisaKesempatan}</p>
				{/if}
			</div>
		</div>
	{/key}
{/if}
