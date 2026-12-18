<script lang="ts">
	interface Props {
		jenis: 'ratusan' | 'puluhan' | 'satuan';
		/** ukuran satu kotak kecil (px) */
		sel?: number;
		dicoret?: boolean;
		redup?: boolean;
	}

	let { jenis, sel = 12, dicoret = false, redup = false }: Props = $props();

	const WARNA = {
		ratusan: { isi: '#ef476f', garis: '#9b1d3d' },
		puluhan: { isi: '#118ab2', garis: '#0b4f66' },
		satuan: { isi: '#f4a261', garis: '#a85c1c' }
	} as const;

	const lebar = $derived(jenis === 'ratusan' ? sel * 10 : sel);
	const tinggi = $derived(jenis === 'satuan' ? sel : sel * 10);
	const w = $derived(WARNA[jenis]);
	const label = $derived(jenis === 'ratusan' ? '100' : jenis === 'puluhan' ? '10' : '1');
</script>

<svg
	width={lebar + 2}
	height={tinggi + 2}
	viewBox={`-1 -1 ${lebar + 2} ${tinggi + 2}`}
	role="img"
	aria-label={`blok ${jenis} bernilai ${label}`}
	class="block shrink-0 transition-opacity"
	class:opacity-40={redup}
>
	<rect x="0" y="0" width={lebar} height={tinggi} rx="2" fill={w.isi} stroke={w.garis} stroke-width="1.5" />
	{#if jenis !== 'satuan'}
		{#each Array(9) as _, i (i)}
			<line x1="0" x2={lebar} y1={(i + 1) * sel} y2={(i + 1) * sel} stroke={w.garis} stroke-width="0.8" opacity="0.7" />
		{/each}
	{/if}
	{#if jenis === 'ratusan'}
		{#each Array(9) as _, i (i)}
			<line y1="0" y2={tinggi} x1={(i + 1) * sel} x2={(i + 1) * sel} stroke={w.garis} stroke-width="0.8" opacity="0.7" />
		{/each}
	{/if}
	<rect x="1.5" y="1.5" width={Math.max(0, lebar - 3)} height={Math.min(4, tinggi / 4)} fill="white" opacity="0.3" rx="1" />
	{#if dicoret}
		<line x1="0" y1="0" x2={lebar} y2={tinggi} stroke="#1d3557" stroke-width="2.5" />
		<line x1={lebar} y1="0" x2="0" y2={tinggi} stroke="#1d3557" stroke-width="2.5" />
	{/if}
</svg>
