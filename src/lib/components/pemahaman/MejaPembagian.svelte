<script lang="ts">
	// Meja Pembagian: Berbagi Rata, Mengelompokkan, & Keluarga Fakta
	import IkonBenda from '#lib/components/common/IkonBenda.svelte';
	import Pemandu from '#lib/components/common/Pemandu.svelte';
	import type { NamaBenda } from '#lib/types';
	import { bisaDiseret, zonaJatuh, type MuatanSeret } from '#lib/utils/dnd.svelte';
	import { acak } from '#lib/utils/matematika';
	import { mainkan } from '#lib/utils/sound';
	import { flip } from 'svelte/animate';
	import { scale } from 'svelte/transition';
	import PapanKeluargaFakta from './PapanKeluargaFakta.svelte';

	type Mode = 'rata' | 'kelompok' | 'susunan';
	let mode = $state<Mode>('rata');

	// ---------- Berbagi Rata & Mengelompokkan ----------
	interface Benda {
		id: number;
		tempat: number; // -1 = di tumpukan, 0..n = keranjang
	}
	let idBerikut = 0;
	let benda = $state<NamaBenda>('bola');
	let total = $state(12);
	let banyakKeranjang = $state(3); // mode rata
	let ukuranKelompok = $state(4); // mode kelompok
	let daftar = $state<Benda[]>([]);
	let pesanKhusus = $state<string | null>(null);

	function soalBaru(m: Mode = mode) {
		if (m === 'rata') {
			banyakKeranjang = acak(2, 5);
			total = banyakKeranjang * acak(2, 5);
		} else if (m === 'kelompok') {
			ukuranKelompok = acak(2, 5);
			total = ukuranKelompok * acak(2, 5);
		}
		daftar = Array.from({ length: total }, () => ({ id: ++idBerikut, tempat: -1 }));
		pesanKhusus = null;
	}
	soalBaru('rata');

	function gantiMode(m: Mode) {
		mode = m;
		if (m !== 'susunan') soalBaru(m);
		mainkan('klik');
	}

	const tumpukan = $derived(daftar.filter((b) => b.tempat === -1));
	const jumlahWadah = $derived.by(() => {
		if (mode === 'rata') return banyakKeranjang;
		const maks = Math.ceil(total / ukuranKelompok);
		let n = 1;
		while (n < maks && daftar.filter((b) => b.tempat === n - 1).length >= ukuranKelompok) n++;
		const tertinggi = Math.max(-1, ...daftar.map((b) => b.tempat)) + 1;
		return Math.max(n, tertinggi);
	});
	const isiWadah = $derived(Array.from({ length: jumlahWadah }, (_, i) => daftar.filter((b) => b.tempat === i)));
	const semuaSama = $derived(isiWadah.length > 0 && isiWadah.every((w) => w.length === isiWadah[0].length));
	const selesai = $derived(
		tumpukan.length === 0 &&
			(mode === 'rata' ? semuaSama : isiWadah.every((w) => w.length === ukuranKelompok))
	);

	function pindahkan(id: number, ke: number) {
		const b = daftar.find((x) => x.id === id);
		if (!b) return;
		if (mode === 'kelompok' && ke >= 0 && isiWadah[ke]?.length >= ukuranKelompok && b.tempat !== ke) {
			pesanKhusus = `Kelompok ${ke + 1} sudah berisi ${ukuranKelompok}. Masukkan ke kelompok berikutnya!`;
			mainkan('salah');
			return;
		}
		daftar = daftar.map((x) => (x.id === id ? { ...x, tempat: ke } : x));
		pesanKhusus = null;
		mainkan(ke === -1 ? 'ambil' : 'pop');
	}

	function ketukWadah(i: number) {
		const b = tumpukan[0];
		if (b) pindahkan(b.id, i);
	}

	function saatJatuh(ke: number, m: MuatanSeret) {
		pindahkan(Number(m.data), ke);
	}

	const pesan = $derived.by(() => {
		if (pesanKhusus) return pesanKhusus;
		if (mode === 'rata') {
			if (tumpukan.length > 0)
				return `BERBAGI RATA: Bagikan ${total} bola ke ${banyakKeranjang} keranjang regu, satu per satu bergiliran. Sisa di tumpukan: ${tumpukan.length}.`;
			if (!semuaSama) return 'Bolanya sudah habis, tapi isi keranjang belum sama banyak. Pindahkan bola supaya adil!';
			return `Adil! ${total} ÷ ${banyakKeranjang} = ${isiWadah[0].length}. Setiap regu mendapat ${isiWadah[0].length} bola.`;
		}
		if (tumpukan.length > 0)
			return `MENGELOMPOKKAN: Masukkan ${ukuranKelompok} bola ke setiap kelompok. Kelompok baru muncul saat kelompok sebelumnya penuh. Sisa: ${tumpukan.length}.`;
		return `Hebat! ${total} ÷ ${ukuranKelompok} = ${jumlahWadah}. Ada ${jumlahWadah} kelompok berisi ${ukuranKelompok} bola.`;
	});

	// ---------- Penjelajah Susunan (array) ----------
	let barisSusun = $state(3);
	let kolomSusun = $state(4);

	const faktaAktif = $derived.by(() => {
		if (mode === 'susunan') return { baris: barisSusun, kolom: kolomSusun };
		if (!selesai) return null;
		return mode === 'rata'
			? { baris: banyakKeranjang, kolom: total / banyakKeranjang }
			: { baris: jumlahWadah, kolom: ukuranKelompok };
	});
</script>

<div class="space-y-4">
	<div class="flex flex-wrap gap-2">
		{#each [{ id: 'rata', l: '🤝 Berbagi Rata' }, { id: 'kelompok', l: '📦 Mengelompokkan' }, { id: 'susunan', l: '🧩 Susunan & Keluarga Fakta' }] as m (m.id)}
			<button
				type="button"
				class={['rounded-full border-2 px-4 py-1.5 font-bold', mode === m.id ? 'border-daun-tua bg-daun-tua text-white' : 'border-daun/40 bg-white']}
				onclick={() => gantiMode(m.id as Mode)}>{m.l}</button
			>
		{/each}
	</div>

	{#if mode !== 'susunan'}
		<div class="kartu p-4">
			<Pemandu nama="Pak Andi" jenis="bapak" pesan={pesan} warna="#2d8a5f" ekspresi={selesai ? 'kagum' : 'senang'} kecil />
		</div>

		<div class="grid gap-4 lg:grid-cols-[220px_1fr]">
			<!-- tumpukan -->
			<div
				use:zonaJatuh={{ terima: (m) => m.jenis === 'bendaBagi', saatJatuh: (m) => saatJatuh(-1, m) }}
				class="kartu flex flex-col items-center gap-2 p-4"
			>
				<p class="label-kecil">Tumpukan ({tumpukan.length})</p>
				<div class="flex flex-wrap justify-center gap-1">
					{#each tumpukan as b (b.id)}
						<div animate:flip={{ duration: 250 }} use:bisaDiseret={{ muatan: { jenis: 'bendaBagi', data: b.id } }}>
							<IkonBenda benda={benda} ukuran={34} />
						</div>
					{/each}
				</div>
				<div class="mt-auto flex w-full flex-col gap-2">
					<div class="flex justify-center gap-1">
						{#each ['bola', 'cone', 'tali'] as const as bd (bd)}
							<button type="button" class={['rounded-lg border-2 p-1', benda === bd ? 'border-daun bg-daun/15' : 'border-tinta/10']} onclick={() => (benda = bd)} aria-label={bd}>
								<IkonBenda benda={bd} ukuran={26} />
							</button>
						{/each}
					</div>
					<button type="button" class="tombol-biru !text-base" onclick={() => soalBaru()}>🎲 Soal Baru</button>
				</div>
			</div>

			<!-- keranjang -->
			<div>
				<p class="mb-2 text-2xl font-extrabold">
					{total} ÷ {mode === 'rata' ? banyakKeranjang : ukuranKelompok} =
					<span class="rounded-lg bg-pensil/50 px-2">{selesai ? (mode === 'rata' ? total / banyakKeranjang : jumlahWadah) : '?'}</span>
				</p>
				<div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
					{#each isiWadah as isi, i (i)}
						<div
							in:scale={{ duration: 300 }}
							use:zonaJatuh={{ terima: (m) => m.jenis === 'bendaBagi', saatJatuh: (m) => saatJatuh(i, m) }}
							class={[
								'flex min-h-36 flex-col items-center rounded-b-[2.5rem] rounded-t-xl border-4 p-2',
								selesai ? 'border-daun bg-daun/10' : 'border-kayu/60 bg-white'
							]}
							role="button"
							tabindex="0"
							onclick={() => ketukWadah(i)}
							onkeydown={(e) => {
								if (e.key === 'Enter') ketukWadah(i);
							}}
							aria-label={`${mode === 'rata' ? 'keranjang regu' : 'kelompok'} ${i + 1}`}
						>
							<span class="text-sm font-bold text-tinta/60">{mode === 'rata' ? `Regu ${i + 1}` : `Kelompok ${i + 1}`}</span>
							<div class="flex flex-1 flex-wrap content-center justify-center gap-1">
								{#each isi as b (b.id)}
									<div
										animate:flip={{ duration: 250 }}
										in:scale={{ start: 0.3, duration: 250 }}
										use:bisaDiseret={{ muatan: { jenis: 'bendaBagi', data: b.id } }}
									>
										<IkonBenda benda={benda} ukuran={30} />
									</div>
								{/each}
							</div>
							<span class="rounded-full bg-kertas px-3 text-xl font-extrabold">{isi.length}</span>
						</div>
					{/each}
				</div>
			</div>
		</div>
	{:else}
		<div class="kartu p-4">
			<Pemandu
				nama="Pak Andi"
				jenis="bapak"
				pesan={`Ubah susunan tali lompat. Ada ${barisSusun} baris, setiap baris ${kolomSusun}. Lihat bagaimana 4 kalimat keluarga fakta ikut berubah!`}
				warna="#2d8a5f"
				kecil
			/>
		</div>
		<div class="grid gap-4 lg:grid-cols-2">
			<div class="kartu p-4">
				<div class="mb-3 flex flex-wrap gap-4">
					<div class="flex items-center gap-2">
						<span class="font-bold text-oranye">Baris:</span>
						<button type="button" class="tombol-putih !px-3 !py-1" onclick={() => (barisSusun = Math.max(1, barisSusun - 1))}>−</button>
						<span class="w-6 text-center text-2xl font-extrabold">{barisSusun}</span>
						<button type="button" class="tombol-putih !px-3 !py-1" onclick={() => (barisSusun = Math.min(10, barisSusun + 1))}>+</button>
					</div>
					<div class="flex items-center gap-2">
						<span class="font-bold text-daun-tua">Isi tiap baris:</span>
						<button type="button" class="tombol-putih !px-3 !py-1" onclick={() => (kolomSusun = Math.max(1, kolomSusun - 1))}>−</button>
						<span class="w-6 text-center text-2xl font-extrabold">{kolomSusun}</span>
						<button type="button" class="tombol-putih !px-3 !py-1" onclick={() => (kolomSusun = Math.min(10, kolomSusun + 1))}>+</button>
					</div>
				</div>
				<div class="overflow-x-auto">
					<div class="inline-grid gap-1 rounded-2xl bg-daun/10 p-3" style:grid-template-columns={`repeat(${kolomSusun}, minmax(0, 1fr))`}>
						{#each Array(barisSusun * kolomSusun) as _, i (i)}
							<div in:scale={{ duration: 200 }}>
								<IkonBenda benda="tali" ukuran={30} />
							</div>
						{/each}
					</div>
				</div>
			</div>
			<div class="space-y-3">
				<PapanKeluargaFakta baris={barisSusun} kolom={kolomSusun} />
			</div>
		</div>
	{/if}

	{#if faktaAktif && mode !== 'susunan'}
		<PapanKeluargaFakta baris={faktaAktif.baris} kolom={faktaAktif.kolom} judul="Keluarga Fakta dari susunanmu" />
	{/if}
</div>
