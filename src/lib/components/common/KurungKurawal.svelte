<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** arah kurung: 'bawah' (default) atau 'atas' */
		arah?: 'bawah' | 'atas';
		warna?: string;
		children?: Snippet;
	}

	let { arah = 'bawah', warna = '#1d3557', children }: Props = $props();
</script>

<div class="flex w-full flex-col items-center" class:flex-col-reverse={arah === 'atas'}>
	<svg viewBox="0 0 100 16" preserveAspectRatio="none" class="h-4 w-full" aria-hidden="true" style:transform={arah === 'atas' ? 'scaleY(-1)' : undefined}>
		<path
			d="M1 1 Q1 8 6 8 H44 Q50 8 50 15 Q50 8 56 8 H94 Q99 8 99 1"
			fill="none"
			stroke={warna}
			stroke-width="2"
			vector-effect="non-scaling-stroke"
			stroke-linecap="round"
		/>
	</svg>
	<div class="mt-0.5">
		{@render children?.()}
	</div>
</div>
