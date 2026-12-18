<script lang="ts">
	import { Tween } from 'svelte/motion';
	import { cubicOut } from 'svelte/easing';

	interface Props {
		nilai: number; // 0–100
		label: string;
		warna?: string;
		ukuran?: number;
	}

	let { nilai, label, warna = '#2d8a5f', ukuran = 150 }: Props = $props();

	const animasi = new Tween(0, { duration: 1100, easing: cubicOut });
	$effect(() => {
		void animasi.set(nilai);
	});

	const R = 52;
	const KELILING = 2 * Math.PI * R;
</script>

<div class="flex flex-col items-center">
	<svg width={ukuran} height={ukuran} viewBox="0 0 120 120" role="img" aria-label={`${label}: ${nilai} persen`}>
		<circle cx="60" cy="60" r={R} fill="none" stroke="#e9edf2" stroke-width="12" />
		<circle
			cx="60"
			cy="60"
			r={R}
			fill="none"
			stroke={warna}
			stroke-width="12"
			stroke-linecap="round"
			stroke-dasharray={KELILING}
			stroke-dashoffset={KELILING * (1 - animasi.current / 100)}
			transform="rotate(-90 60 60)"
		/>
		<text x="60" y="66" text-anchor="middle" font-size="28" font-weight="800" fill="#1d3557">{Math.round(animasi.current)}%</text>
	</svg>
	<p class="mt-1 text-center text-lg font-extrabold">{label}</p>
</div>
