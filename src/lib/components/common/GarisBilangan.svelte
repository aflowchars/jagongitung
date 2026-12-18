<script lang="ts">
	import { untrack } from 'svelte';
	import { Tween } from 'svelte/motion';
	import { cubicInOut } from 'svelte/easing';
	import { draw } from 'svelte/transition';
	import { mainkan } from '#lib/utils/sound';

	interface Props {
		mulai: number;
		/** daftar lompatan, mis. [10, -3] */
		lompatan: number[];
		/** mulai melompat otomatis saat komponen tampil */
		otomatis?: boolean;
		judul?: string;
	}

	let { mulai, lompatan, otomatis = false, judul }: Props = $props();

	let tahap = $state(0);
	let bermain = $state(false);
	let pengatur: ReturnType<typeof setTimeout> | null = null;

	const titik = $derived.by(() => {
		const hasil = [mulai];
		for (const l of lompatan) hasil.push(hasil[hasil.length - 1] + l);
		return hasil;
	});

	const batas = $derived.by(() => {
		const kecil = Math.min(...titik);
		const besar = Math.max(...titik);
		const rentang = Math.max(besar - kecil, 4);
		const langkah = pilihLangkah(rentang);
		const min = Math.floor((kecil - rentang * 0.08) / langkah) * langkah;
		const max = Math.ceil((besar + rentang * 0.08) / langkah) * langkah;
		return { min: Math.max(0, min), max: max === min ? min + langkah : max, langkah };
	});

	function pilihLangkah(r: number): number {
		const pilihan = [1, 2, 5, 10, 20, 50, 100, 200];
		return pilihan.find((p) => r / p <= 14) ?? 200;
	}

	const LEBAR = 600;
	const KIRI = 30;
	const KANAN = 570;
	const GARIS_Y = 90;

	function keX(v: number): number {
		const { min, max } = batas;
		return KIRI + ((v - min) / (max - min)) * (KANAN - KIRI);
	}

	const centang = $derived.by(() => {
		const arr: number[] = [];
		for (let v = batas.min; v <= batas.max + 0.001; v += batas.langkah) arr.push(v);
		return arr;
	});

	const posisi = new Tween(0, { duration: 450, easing: cubicInOut });
	const tinggiLompat = new Tween(0, { duration: 225, easing: cubicInOut });

	$effect(() => {
		// atur ulang bila soal berubah
		const awal = mulai;
		void lompatan;
		untrack(() => {
			hentikan();
			tahap = 0;
			void posisi.set(keX(awal), { duration: 0 });
			if (otomatis) pengatur = setTimeout(putar, 400);
		});
	});

	function hentikan() {
		if (pengatur) clearTimeout(pengatur);
		pengatur = null;
		bermain = false;
	}

	function lompatSatu() {
		if (tahap >= lompatan.length) {
			bermain = false;
			return;
		}
		tahap += 1;
		mainkan('pop');
		void posisi.set(keX(titik[tahap]));
		void tinggiLompat.set(1).then(() => tinggiLompat.set(0));
		pengatur = setTimeout(lompatSatu, 750);
	}

	function putar() {
		hentikan();
		tahap = 0;
		void posisi.set(keX(mulai), { duration: 0 });
		bermain = true;
		pengatur = setTimeout(lompatSatu, 300);
	}

	$effect(() => () => hentikan());

	function busur(dari: number, ke: number): string {
		const x1 = keX(dari);
		const x2 = keX(ke);
		const naik = ke >= dari;
		const tinggi = Math.min(55, Math.max(22, Math.abs(x2 - x1) * 0.6));
		const cy = naik ? GARIS_Y - tinggi : GARIS_Y + tinggi;
		return `M ${x1} ${GARIS_Y} Q ${(x1 + x2) / 2} ${cy} ${x2} ${GARIS_Y}`;
	}
</script>

<div class="rounded-2xl bg-white p-3">
	{#if judul}
		<p class="mb-1 text-center font-bold">{judul}</p>
	{/if}
	<svg viewBox={`0 0 ${LEBAR} 160`} class="w-full" role="img" aria-label="Garis bilangan">
		<line x1={KIRI - 15} y1={GARIS_Y} x2={KANAN + 15} y2={GARIS_Y} stroke="#1d3557" stroke-width="3" stroke-linecap="round" />
		<path d={`M ${KANAN + 15} ${GARIS_Y} l -10 -6 v 12 z`} fill="#1d3557" />
		{#each centang as v (v)}
			<line x1={keX(v)} x2={keX(v)} y1={GARIS_Y - 7} y2={GARIS_Y + 7} stroke="#1d3557" stroke-width="2" />
			<text x={keX(v)} y={GARIS_Y + 26} text-anchor="middle" font-size="15" font-weight="700" fill="#1d3557">{v}</text>
		{/each}
		{#each lompatan as l, i (i)}
			{#if i < tahap}
				<path d={busur(titik[i], titik[i + 1])} fill="none" stroke={l >= 0 ? '#2d8a5f' : '#e63946'} stroke-width="3" stroke-dasharray={l >= 0 ? undefined : '6 4'} in:draw={{ duration: 400 }} />
				<text
					x={(keX(titik[i]) + keX(titik[i + 1])) / 2}
					y={l >= 0 ? GARIS_Y - Math.min(55, Math.max(22, Math.abs(keX(titik[i + 1]) - keX(titik[i])) * 0.6)) / 2 - 12 : GARIS_Y + 52}
					text-anchor="middle"
					font-size="17"
					font-weight="800"
					fill={l >= 0 ? '#2d8a5f' : '#e63946'}>{l >= 0 ? `+${l}` : `−${-l}`}</text
				>
			{/if}
		{/each}
		{#each titik as t, i (i)}
			{#if i <= tahap}
				<circle cx={keX(t)} cy={GARIS_Y} r="6" fill={i === 0 ? '#7b5ea7' : '#f9c74f'} stroke="#1d3557" stroke-width="2" />
			{/if}
		{/each}
		<!-- penanda melompat -->
		<g transform={`translate(${posisi.current} ${GARIS_Y - 22 - tinggiLompat.current * 30})`}>
			<circle r="13" fill="#f9c74f" stroke="#1d3557" stroke-width="2.5" />
			<circle cx="-4" cy="-3" r="2" fill="#1d3557" />
			<circle cx="4" cy="-3" r="2" fill="#1d3557" />
			<path d="M -5 4 Q 0 8 5 4" fill="none" stroke="#1d3557" stroke-width="2" stroke-linecap="round" />
		</g>
	</svg>
	<div class="mt-2 flex flex-wrap items-center justify-center gap-3">
		<button type="button" class="tombol-hijau" onclick={putar} disabled={bermain}>
			{tahap > 0 ? '🔁 Lompat Lagi' : '🐸 Lompat!'}
		</button>
		<p class="text-xl font-extrabold">
			{mulai}
			{#each lompatan as l, i (i)}
				<span class={i < tahap ? '' : 'opacity-30'}> {l >= 0 ? '+' : '−'} {Math.abs(l)}</span>
			{/each}
			= <span class="rounded-lg bg-pensil/50 px-2">{tahap >= lompatan.length ? titik[titik.length - 1] : '?'}</span>
		</p>
	</div>
</div>
