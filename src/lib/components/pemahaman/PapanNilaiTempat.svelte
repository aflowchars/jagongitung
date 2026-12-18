<script lang="ts">
	// Meja Penjumlahan: Blok Nilai Tempat (R–P–S) + animasi MENYIMPAN (regrouping)
	import BlokNilaiTempat from '#lib/components/common/BlokNilaiTempat.svelte';
	import Pemandu from '#lib/components/common/Pemandu.svelte';
	import { bisaDiseret, zonaJatuh, type MuatanSeret } from '#lib/utils/dnd.svelte';
	import { pecahNilaiTempat } from '#lib/utils/matematika';
	import { mainkan } from '#lib/utils/sound';
	import { scale, fly } from 'svelte/transition';
	import { flip } from 'svelte/animate';

	type Jenis = 'ratusan' | 'puluhan' | 'satuan';
	interface Blok {
		id: number;
		jenis: Jenis;
	}

	const JENIS: Jenis[] = ['ratusan', 'puluhan', 'satuan'];
	const INFO: Record<Jenis, { label: string; singkat: string; nilai: number; warna: string }> = {
		ratusan: { label: 'Ratusan', singkat: 'R', nilai: 100, warna: 'bg-ratusan' },
		puluhan: { label: 'Puluhan', singkat: 'P', nilai: 10, warna: 'bg-puluhan' },
		satuan: { label: 'Satuan', singkat: 'S', nilai: 1, warna: 'bg-satuan' }
	};

	const MISI = [
		{ judul: 'Bebas Berkreasi', a: 0, b: 0 },
		{ judul: '321 + 568', a: 321, b: 568 },
		{ judul: '245 + 138', a: 245, b: 138 },
		{ judul: '492 + 153', a: 492, b: 153 },
		{ judul: '286 + 365', a: 286, b: 365 }
	];

	let idBerikut = 0;
	let kolom = $state<Record<Jenis, Blok[]>>({ ratusan: [], puluhan: [], satuan: [] });
	let terbang = $state<number[]>([]);
	let misiIdx = $state(0);
	let ditambah = $state<Record<Jenis, number>>({ ratusan: 0, puluhan: 0, satuan: 0 });
	let pesanKhusus = $state<string | null>(null);
	let sedangMenukar = $state(false);

	const misi = $derived(MISI[misiIdx]);
	const nilai = $derived(kolom.ratusan.length * 100 + kolom.puluhan.length * 10 + kolom.satuan.length);
	const digitB = $derived(pecahNilaiTempat(misi.b));
	const sisa = $derived<Record<Jenis, number>>({
		ratusan: digitB.ratusan - ditambah.ratusan,
		puluhan: digitB.puluhan - ditambah.puluhan,
		satuan: digitB.satuan - ditambah.satuan
	});
	const semuaDitambah = $derived(misiIdx > 0 && JENIS.every((j) => sisa[j] === 0));
	const kelebihan = $derived(misiIdx > 0 && JENIS.some((j) => sisa[j] < 0));
	const selesai = $derived(semuaDitambah && kolom.satuan.length < 10 && kolom.puluhan.length < 10);

	const pesanGuru = $derived.by(() => {
		if (pesanKhusus) return pesanKhusus;
		if (kolom.satuan.length >= 10)
			return `Wah, ada ${kolom.satuan.length} satuan! 10 satuan bisa DITUKAR menjadi 1 puluhan. Tekan tombol "Tukar 10 Satuan".`;
		if (kolom.puluhan.length >= 10)
			return `Ada ${kolom.puluhan.length} puluhan! 10 puluhan bisa DITUKAR menjadi 1 ratusan. Tekan tombol "Tukar 10 Puluhan".`;
		if (misiIdx === 0)
			return 'Seret blok Ratusan, Puluhan, dan Satuan ke papan nilai tempat. Ketuk blok di papan untuk mengambilnya kembali.';
		if (kelebihan) return 'Ups, blok yang kamu tambahkan terlalu banyak. Ketuk blok di papan untuk mengambilnya kembali.';
		if (!semuaDitambah) {
			const bagian = JENIS.filter((j) => sisa[j] > 0).map((j) => `${sisa[j]} ${INFO[j].label.toLowerCase()}`);
			return `Di papan sudah ada ${misi.a}. Sekarang tambahkan ${misi.b}: seret ${bagian.join(', ')} lagi.`;
		}
		return `Hebat! ${misi.a} + ${misi.b} = ${nilai}. Lihat, setiap 10 satuan disimpan menjadi 1 puluhan!`;
	});

	function buatBlok(jenis: Jenis, n: number): Blok[] {
		return Array.from({ length: n }, () => ({ id: ++idBerikut, jenis }));
	}

	function mulaiMisi(i: number) {
		misiIdx = i;
		const d = pecahNilaiTempat(MISI[i].a);
		kolom = { ratusan: buatBlok('ratusan', d.ratusan), puluhan: buatBlok('puluhan', d.puluhan), satuan: buatBlok('satuan', d.satuan) };
		ditambah = { ratusan: 0, puluhan: 0, satuan: 0 };
		pesanKhusus = null;
		mainkan('klik');
	}

	function tambah(jenis: Jenis) {
		if (kolom[jenis].length >= 18) {
			pesanKhusus = `Kolom ${INFO[jenis].label} sudah penuh. Coba tukar dulu, ya!`;
			return;
		}
		if (jenis === 'ratusan' && nilai + 100 > 999) {
			pesanKhusus = 'Papan ini hanya sampai 999. Ambil beberapa blok dulu.';
			mainkan('salah');
			return;
		}
		kolom[jenis] = [...kolom[jenis], ...buatBlok(jenis, 1)];
		if (misiIdx > 0) ditambah[jenis] += 1;
		pesanKhusus = null;
		mainkan('pop');
	}

	function ambil(jenis: Jenis, id: number) {
		if (sedangMenukar) return;
		kolom[jenis] = kolom[jenis].filter((b) => b.id !== id);
		if (misiIdx > 0 && ditambah[jenis] > 0) ditambah[jenis] -= 1;
		pesanKhusus = null;
		mainkan('ambil');
	}

	function saatJatuh(kolomTujuan: Jenis, m: MuatanSeret) {
		const jenis = m.data as Jenis;
		if (jenis !== kolomTujuan) {
			pesanKhusus = `Blok ${INFO[jenis].label.toLowerCase()} (${INFO[jenis].nilai}) tempatnya di kolom ${INFO[jenis].label}, bukan di kolom ${INFO[kolomTujuan].label}.`;
			mainkan('salah');
			return;
		}
		tambah(jenis);
	}

	function tukar(dari: 'satuan' | 'puluhan') {
		if (kolom[dari].length < 10 || sedangMenukar) return;
		const ke: Jenis = dari === 'satuan' ? 'puluhan' : 'ratusan';
		if (ke === 'ratusan' && kolom.ratusan.length >= 9) {
			pesanKhusus = 'Papan ini hanya sampai 999.';
			return;
		}
		sedangMenukar = true;
		terbang = kolom[dari].slice(0, 10).map((b) => b.id);
		mainkan('tukar');
		setTimeout(() => {
			const idTerbang = new Set(terbang);
			kolom[dari] = kolom[dari].filter((b) => !idTerbang.has(b.id));
			kolom[ke] = [...kolom[ke], ...buatBlok(ke, 1)];
			terbang = [];
			sedangMenukar = false;
			pesanKhusus = `10 ${dari} = 1 ${ke}. Blok ${ke} baru sudah melompat ke kolom ${INFO[ke].label}!`;
			mainkan('bintang');
		}, 750);
	}

	function kosongkan() {
		kolom = { ratusan: [], puluhan: [], satuan: [] };
		ditambah = { ratusan: 0, puluhan: 0, satuan: 0 };
		misiIdx = 0;
		pesanKhusus = null;
	}
</script>

<div class="grid gap-4 lg:grid-cols-[1fr_280px]">
	<div class="space-y-4">
		<div class="kartu p-4">
			<Pemandu nama="Bu Sari" pesan={pesanGuru} warna="#ef476f" ekspresi={selesai ? 'kagum' : 'senang'} kecil />
		</div>

		<!-- PAPAN NILAI TEMPAT -->
		<div class="papan-tulis rounded-3xl p-3 sm:p-4">
			<div class="mb-3 flex flex-wrap items-center justify-between gap-2">
				<p class="tulisan-kapur text-xl font-extrabold">Papan Nilai Tempat</p>
				{#if misiIdx > 0}
					<p class="tulisan-kapur rounded-xl bg-white/10 px-3 py-1 text-2xl font-extrabold">
						{misi.a} + {misi.b} = {selesai ? nilai : '?'}
					</p>
				{/if}
			</div>
			<div class="grid grid-cols-3 gap-2 sm:gap-3">
				{#each JENIS as j (j)}
					<div class="flex flex-col">
						<div class={['rounded-t-xl py-1 text-center text-lg font-extrabold text-white', INFO[j].warna]}>
							{INFO[j].label} ({INFO[j].singkat})
						</div>
						<div
							use:zonaJatuh={{ terima: (m) => m.jenis === 'blokPT', saatJatuh: (m) => saatJatuh(j, m) }}
							class="flex min-h-56 flex-1 flex-wrap content-start items-start justify-center gap-1 rounded-b-xl border-2 border-t-0 border-white/20 bg-black/15 p-2 sm:min-h-64"
						>
							{#each kolom[j] as b (b.id)}
								<button
									type="button"
									animate:flip={{ duration: 300 }}
									in:scale={{ duration: 350, start: 0.2 }}
									out:fly={{ y: -20, duration: 200 }}
									class={['rounded-sm', terbang.includes(b.id) && 'terbang']}
									onclick={() => ambil(j, b.id)}
									aria-label={`ambil blok ${j}`}
								>
									<BlokNilaiTempat jenis={j} sel={j === 'satuan' ? 15 : 7} />
								</button>
							{/each}
						</div>
						<div class="mt-2 rounded-xl bg-white/90 py-1 text-center text-4xl font-extrabold text-tinta">
							{kolom[j].length}
						</div>
						{#if j !== 'ratusan' && kolom[j].length >= 10}
							<button
								type="button"
								in:scale
								class="tombol-utama mt-2 animate-berkedip !px-2 text-base"
								disabled={sedangMenukar}
								onclick={() => tukar(j as 'satuan' | 'puluhan')}
							>
								🔄 Tukar 10 {INFO[j].label}
							</button>
						{/if}
					</div>
				{/each}
			</div>
			<p class="tulisan-kapur mt-3 text-center text-2xl font-extrabold">
				{kolom.ratusan.length} ratusan + {kolom.puluhan.length} puluhan + {kolom.satuan.length} satuan =
				<span class="text-pensil">{nilai}</span>
			</p>
		</div>
	</div>

	<!-- KOTAK BLOK & MISI -->
	<aside class="space-y-4">
		<div class="kartu p-4">
			<p class="label-kecil mb-2">Kotak Blok (seret ke papan / ketuk)</p>
			<div class="flex items-end justify-around gap-2">
				{#each JENIS as j (j)}
					<div class="flex flex-col items-center gap-1">
						<button
							type="button"
							use:bisaDiseret={{ muatan: { jenis: 'blokPT', data: j } }}
							onclick={() => tambah(j)}
							class="rounded-lg p-1 hover:bg-kertas"
							aria-label={`tambah blok ${j}`}
						>
							<BlokNilaiTempat jenis={j} sel={j === 'satuan' ? 15 : 7} />
						</button>
						<span class="text-sm font-bold">{INFO[j].nilai}</span>
					</div>
				{/each}
			</div>
		</div>

		<div class="kartu p-4">
			<p class="label-kecil mb-2">Pilih Misi</p>
			<div class="flex flex-col gap-2">
				{#each MISI as m, i (i)}
					<button
						type="button"
						class={['rounded-xl border-2 px-3 py-1.5 text-left font-bold', misiIdx === i ? 'border-ratusan bg-ratusan/15' : 'border-tinta/10 hover:bg-kertas']}
						onclick={() => (i === 0 ? kosongkan() : mulaiMisi(i))}
					>
						{i === 0 ? '✏️' : '🎯'} {m.judul}
					</button>
				{/each}
			</div>
			<button type="button" class="tombol-putih mt-3 w-full" onclick={kosongkan}>🧽 Hapus Papan</button>
		</div>
	</aside>
</div>

<style>
	:global(.terbang) {
		animation: terbang-kiri 0.75s ease-in forwards;
		z-index: 10;
		position: relative;
	}
	@keyframes terbang-kiri {
		0% {
			transform: translate(0, 0) scale(1);
		}
		40% {
			transform: translate(-30px, -30px) scale(1.1);
		}
		100% {
			transform: translate(-140px, -10px) scale(0.3);
			opacity: 0;
		}
	}
</style>
