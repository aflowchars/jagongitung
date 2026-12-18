<script lang="ts">
	// Drag-and-drop pengelompokan benda ke wadah/keranjang (perkalian & pembagian)
	import IkonBenda from '#lib/components/common/IkonBenda.svelte';
	import type { SoalKelompok } from '#lib/types';
	import { bisaDiseret, zonaJatuh, type MuatanSeret } from '#lib/utils/dnd.svelte';
	import { mainkan } from '#lib/utils/sound';
	import { untrack } from 'svelte';
	import { flip } from 'svelte/animate';
	import { scale } from 'svelte/transition';

	interface Props {
		soal: SoalKelompok;
		terkunci?: boolean;
		onjawab: (nilai: number) => void;
		onsusun: (benar: boolean, pesan: string) => void;
	}

	let { soal, terkunci = false, onjawab, onsusun }: Props = $props();

	const s = untrack(() => soal);
	const total = s.banyakKelompok * s.isiPerKelompok;
	// jumlah wadah yang disediakan
	const jumlahWadah = s.mode === 'bagiKelompok' ? Math.max(s.banyakKelompok + 2, 5) : s.banyakKelompok;
	const MAKS_ISI = 12;

	let idBerikut = 0;
	interface Benda {
		id: number;
		tempat: number; // -1 = tumpukan/nampan
	}
	// mode kali: benda diambil dari nampan tanpa batas; mode bagi: tumpukan sebanyak total
	let daftar = $state<Benda[]>(s.mode === 'kali' ? [] : Array.from({ length: total }, () => ({ id: ++idBerikut, tempat: -1 })));
	let susunanBenar = $state(false);
	let jawaban = $state<number | null>(null);

	const tumpukan = $derived(daftar.filter((b) => b.tempat === -1));
	const isiWadah = $derived(Array.from({ length: jumlahWadah }, (_, i) => daftar.filter((b) => b.tempat === i)));

	function taruh(id: number | null, ke: number) {
		if (terkunci || susunanBenar) return;
		if (ke >= 0 && isiWadah[ke].length >= MAKS_ISI) {
			mainkan('salah');
			return;
		}
		if (id === null) {
			// dari nampan (mode kali)
			daftar = [...daftar, { id: ++idBerikut, tempat: ke }];
		} else {
			if (ke === -1 && s.mode === 'kali') {
				daftar = daftar.filter((b) => b.id !== id);
			} else {
				daftar = daftar.map((b) => (b.id === id ? { ...b, tempat: ke } : b));
			}
		}
		mainkan(ke === -1 ? 'ambil' : 'pop');
	}

	function ketukWadah(i: number) {
		if (s.mode === 'kali') taruh(null, i);
		else if (tumpukan[0]) taruh(tumpukan[0].id, i);
	}

	function ketukBenda(id: number) {
		taruh(id, -1);
	}

	function saatJatuh(ke: number, m: MuatanSeret) {
		taruh(m.data === null || m.data === undefined ? null : Number(m.data), ke);
	}

	function periksaSusunan() {
		const jumlah = isiWadah.map((w) => w.length);
		let pesan: string | null = null;
		if (s.mode === 'kali') {
			const kosong = jumlah.filter((n) => n === 0).length;
			const salahIdx = jumlah.findIndex((n) => n !== s.isiPerKelompok);
			if (kosong === jumlah.length) pesan = `Seret ${s.benda} ke setiap ${s.namaWadah} dulu, ya!`;
			else if (kosong > 0) pesan = `Masih ada ${kosong} ${s.namaWadah} yang kosong. Semua ${s.namaWadah} harus diisi!`;
			else if (salahIdx >= 0)
				pesan = `${s.namaWadah.charAt(0).toUpperCase() + s.namaWadah.slice(1)} ${salahIdx + 1} berisi ${jumlah[salahIdx]}. Setiap ${s.namaWadah} harus berisi ${s.isiPerKelompok} — SAMA BANYAK.`;
		} else if (s.mode === 'bagiRata') {
			if (tumpukan.length > 0) pesan = `Masih ada ${tumpukan.length} ${s.benda} di tumpukan. Bagikan semuanya sampai habis!`;
			else if (!jumlah.every((n) => n === jumlah[0])) pesan = `Isinya belum sama banyak (${jumlah.join(', ')}). Pindahkan supaya adil!`;
		} else {
			const terpakai = jumlah.filter((n) => n > 0);
			const salahIdx = jumlah.findIndex((n) => n > 0 && n !== s.isiPerKelompok);
			if (tumpukan.length > 0) pesan = `Masih ada ${tumpukan.length} ${s.benda} yang belum dikelompokkan.`;
			else if (salahIdx >= 0) pesan = `Kelompok ${salahIdx + 1} berisi ${jumlah[salahIdx]}. Setiap kelompok harus berisi tepat ${s.isiPerKelompok}.`;
			else if (terpakai.length !== s.banyakKelompok) pesan = 'Periksa lagi kelompoknya, ya.';
		}
		if (pesan) {
			mainkan('salah');
			onsusun(false, pesan);
		} else {
			susunanBenar = true;
			mainkan('bintang');
			onsusun(true, 'Susunanmu sudah tepat! Sekarang lengkapi kalimat jawabannya.');
		}
	}

	function kirim(e: SubmitEvent) {
		e.preventDefault();
		onjawab(jawaban ?? NaN);
	}

	const kalimat = $derived(s.kalimatJawaban.split('___'));
	const kalimatMat = $derived(
		s.mode === 'kali'
			? `${s.banyakKelompok} × ${s.isiPerKelompok} = ?`
			: s.mode === 'bagiRata'
				? `${total} ÷ ${s.banyakKelompok} = ?`
				: `${total} ÷ ${s.isiPerKelompok} = ?`
	);
</script>

<div class="space-y-4">
	<div class="grid gap-3 md:grid-cols-[180px_1fr]">
		<!-- nampan / tumpukan -->
		<div
			use:zonaJatuh={{ terima: (m) => m.jenis === 'bendaTantangan' && m.data !== null, saatJatuh: (m) => saatJatuh(-1, m), nonaktif: terkunci || susunanBenar }}
			class="kartu flex flex-col items-center gap-2 bg-kayu/10 p-3"
		>
			<p class="label-kecil text-center">{s.mode === 'kali' ? 'Nampan (tidak habis)' : `Tumpukan (${tumpukan.length})`}</p>
			<div class="flex flex-wrap justify-center gap-1">
				{#if s.mode === 'kali'}
					{#each Array(6) as _, i (i)}
						<div use:bisaDiseret={{ muatan: { jenis: 'bendaTantangan', data: null }, nonaktif: terkunci || susunanBenar }}>
							<IkonBenda benda={s.benda} ukuran={36} />
						</div>
					{/each}
				{:else}
					{#each tumpukan as b (b.id)}
						<div animate:flip={{ duration: 200 }} use:bisaDiseret={{ muatan: { jenis: 'bendaTantangan', data: b.id }, nonaktif: terkunci || susunanBenar }}>
							<IkonBenda benda={s.benda} ukuran={32} />
						</div>
					{/each}
				{/if}
			</div>
		</div>

		<!-- wadah -->
		<div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
			{#each isiWadah as isi, i (i)}
				<div
					use:zonaJatuh={{ terima: (m) => m.jenis === 'bendaTantangan', saatJatuh: (m) => saatJatuh(i, m), nonaktif: terkunci || susunanBenar }}
					class={[
						'flex min-h-32 flex-col items-center rounded-b-[2rem] rounded-t-xl border-4 p-2',
						susunanBenar && isi.length > 0 ? 'border-daun bg-daun/10' : 'border-kayu/50 bg-white'
					]}
					role="button"
					tabindex="0"
					onclick={() => ketukWadah(i)}
					onkeydown={(e) => {
						if (e.key === 'Enter') ketukWadah(i);
					}}
					aria-label={`${s.namaWadah} ${i + 1} berisi ${isi.length}`}
				>
					<span class="text-xs font-bold text-tinta/60 capitalize">{s.namaWadah} {i + 1}</span>
					<div class="flex flex-1 flex-wrap content-center justify-center gap-0.5">
						{#each isi as b (b.id)}
							<button
								type="button"
								animate:flip={{ duration: 200 }}
								in:scale={{ start: 0.3, duration: 200 }}
								use:bisaDiseret={{ muatan: { jenis: 'bendaTantangan', data: b.id }, nonaktif: terkunci || susunanBenar }}
								onclick={(e) => {
									e.stopPropagation();
									ketukBenda(b.id);
								}}
								aria-label="keluarkan benda"
							>
								<IkonBenda benda={s.benda} ukuran={28} />
							</button>
						{/each}
					</div>
					<span class="rounded-full bg-kertas px-3 text-lg font-extrabold">{isi.length}</span>
				</div>
			{/each}
		</div>
	</div>

	{#if !susunanBenar}
		<div class="flex justify-center">
			<button type="button" class="tombol-biru" onclick={periksaSusunan} disabled={terkunci}>🔍 Periksa Susunan</button>
		</div>
	{:else}
		<form in:scale={{ start: 0.9 }} class="flex flex-col items-center gap-3 rounded-2xl bg-pensil/15 p-4" onsubmit={kirim}>
			<p class="text-2xl font-extrabold text-tinta/70">{kalimatMat}</p>
			<p class="flex flex-wrap items-center justify-center gap-2 text-2xl font-bold">
				<span>{kalimat[0]}</span>
				<input type="number" inputmode="numeric" bind:value={jawaban} class="kotak-angka !w-24" disabled={terkunci} aria-label="jawaban" />
				<span>{kalimat[1] ?? ''}</span>
			</p>
			<button type="submit" class="tombol-hijau" disabled={terkunci}>✅ Periksa Jawaban</button>
		</form>
	{/if}
</div>
