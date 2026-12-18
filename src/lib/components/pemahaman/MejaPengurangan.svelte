<script lang="ts">
	// Meja Pengurangan: Metode Coret & Meminjam dengan blok nilai tempat
	import BlokNilaiTempat from '#lib/components/common/BlokNilaiTempat.svelte';
	import IkonBenda from '#lib/components/common/IkonBenda.svelte';
	import Pemandu from '#lib/components/common/Pemandu.svelte';
	import { bisaDiseret, zonaJatuh, type MuatanSeret } from '#lib/utils/dnd.svelte';
	import { acak, pecahNilaiTempat } from '#lib/utils/matematika';
	import { mainkan } from '#lib/utils/sound';
	import { fly, scale } from 'svelte/transition';
	import { flip } from 'svelte/animate';

	type Sub = 'coret' | 'pinjam';
	let sub = $state<Sub>('pinjam');

	// =========== METODE CORET ===========
	let coretA = $state(20);
	let coretB = $state(12);
	let dicoret = $state<number[]>([]);
	const sisaCoret = $derived(coretA - dicoret.length);
	const coretSelesai = $derived(dicoret.length === coretB);

	function coretBaru() {
		coretA = acak(11, 20);
		coretB = acak(3, coretA - 2);
		dicoret = [];
		mainkan('klik');
	}

	function toggleCoret(i: number) {
		if (dicoret.includes(i)) {
			dicoret = dicoret.filter((x) => x !== i);
			mainkan('ambil');
		} else {
			dicoret = [...dicoret, i];
			mainkan('pop');
		}
	}

	const pesanCoret = $derived.by(() => {
		if (dicoret.length < coretB) return `${coretA} − ${coretB} = ? Coret ${coretB} pensil (ketuk atau seret ke tong). Sudah dicoret: ${dicoret.length}.`;
		if (dicoret.length > coretB) return `Terlalu banyak! Kita hanya mengambil ${coretB}. Ketuk pensil yang dicoret untuk membatalkan.`;
		return `Hebat! Pensil yang tidak dicoret ada ${sisaCoret}. Jadi ${coretA} − ${coretB} = ${sisaCoret}.`;
	});

	// =========== METODE MEMINJAM ===========
	type Jenis = 'ratusan' | 'puluhan' | 'satuan';
	interface Blok {
		id: number;
		dicoret: boolean;
	}
	const JENIS: Jenis[] = ['ratusan', 'puluhan', 'satuan'];
	const LABEL: Record<Jenis, string> = { ratusan: 'Ratusan', puluhan: 'Puluhan', satuan: 'Satuan' };
	const WARNA: Record<Jenis, string> = { ratusan: 'bg-ratusan', puluhan: 'bg-puluhan', satuan: 'bg-satuan' };
	const KANAN: Record<Jenis, Jenis | null> = { ratusan: 'puluhan', puluhan: 'satuan', satuan: null };

	const SOAL_PINJAM = [
		{ a: 52, b: 27 },
		{ a: 581, b: 247 },
		{ a: 400, b: 205 },
		{ a: 734, b: 158 },
		{ a: 800, b: 593 },
		{ a: 739, b: 325 }
	];

	let idBerikut = 0;
	let soalIdx = $state(0);
	let kolom = $state<Record<Jenis, Blok[]>>({ ratusan: [], puluhan: [], satuan: [] });
	let pesanKhusus = $state<string | null>(null);
	let pecah = $state<number | null>(null);

	const soalPinjam = $derived(SOAL_PINJAM[soalIdx]);
	const dB = $derived(pecahNilaiTempat(soalPinjam.b));

	function buat(n: number): Blok[] {
		return Array.from({ length: n }, () => ({ id: ++idBerikut, dicoret: false }));
	}

	function mulaiPinjam(i: number) {
		soalIdx = i;
		const d = pecahNilaiTempat(SOAL_PINJAM[i].a);
		kolom = { ratusan: buat(d.ratusan), puluhan: buat(d.puluhan), satuan: buat(d.satuan) };
		pesanKhusus = null;
	}
	mulaiPinjam(0);

	const jumlahCoret = $derived<Record<Jenis, number>>({
		ratusan: kolom.ratusan.filter((b) => b.dicoret).length,
		puluhan: kolom.puluhan.filter((b) => b.dicoret).length,
		satuan: kolom.satuan.filter((b) => b.dicoret).length
	});
	const sisa = $derived(
		(kolom.ratusan.length - jumlahCoret.ratusan) * 100 +
			(kolom.puluhan.length - jumlahCoret.puluhan) * 10 +
			(kolom.satuan.length - jumlahCoret.satuan)
	);
	const selesaiPinjam = $derived(JENIS.every((j) => jumlahCoret[j] === dB[j]));

	const pesanPinjam = $derived.by(() => {
		if (pesanKhusus) return pesanKhusus;
		for (const j of ['satuan', 'puluhan', 'ratusan'] as Jenis[]) {
			const perlu = dB[j];
			const ada = kolom[j].length;
			const coret = jumlahCoret[j];
			if (coret > perlu) return `Di kolom ${LABEL[j]} kita hanya perlu mencoret ${perlu}. Ketuk blok yang dicoret untuk membatalkan.`;
			if (coret < perlu) {
				if (ada < perlu) {
					const kiri: Jenis | null = j === 'satuan' ? 'puluhan' : j === 'puluhan' ? 'ratusan' : null;
					if (kiri && kolom[kiri].filter((b) => !b.dicoret).length === 0) {
						return `${LABEL[j]} tidak cukup, dan kolom ${LABEL[kiri]} kosong! Pinjam dulu dari Ratusan: seret 1 blok ratusan ke kolom Puluhan.`;
					}
					return `Ada ${ada} ${j}, tidak cukup untuk dikurangi ${perlu}. MEMINJAM: seret 1 blok ${kiri} ke kolom ${LABEL[j]} supaya pecah menjadi 10 ${j}!`;
				}
				return `Kolom ${LABEL[j]}: coret ${perlu - coret} blok ${j} lagi (ketuk bloknya).`;
			}
		}
		return `Selesai! Blok yang tersisa: ${sisa}. Jadi ${soalPinjam.a} − ${soalPinjam.b} = ${sisa}.`;
	});

	function coretBlok(j: Jenis, id: number) {
		kolom[j] = kolom[j].map((b) => (b.id === id ? { ...b, dicoret: !b.dicoret } : b));
		pesanKhusus = null;
		mainkan('pop');
	}

	function pecahkan(dari: Jenis) {
		const ke = KANAN[dari];
		if (!ke) return;
		const blok = kolom[dari].find((b) => !b.dicoret);
		if (!blok) {
			pesanKhusus = `Tidak ada blok ${dari} yang bisa dipinjam.`;
			mainkan('salah');
			return;
		}
		if (kolom[ke].length > 9) {
			pesanKhusus = `Kolom ${LABEL[ke]} sudah punya cukup banyak blok. Coret dulu, baru pinjam lagi jika perlu.`;
			mainkan('salah');
			return;
		}
		pecah = blok.id;
		mainkan('tukar');
		setTimeout(() => {
			kolom[dari] = kolom[dari].filter((b) => b.id !== blok.id);
			kolom[ke] = [...buat(10), ...kolom[ke]];
			pecah = null;
			pesanKhusus = `1 ${dari} dipinjam dan PECAH menjadi 10 ${ke}! Sekarang ada ${kolom[ke].length} ${ke}.`;
		}, 600);
	}

	function saatJatuhPinjam(tujuan: Jenis, m: MuatanSeret) {
		const dari = m.data as Jenis;
		if (KANAN[dari] !== tujuan) {
			pesanKhusus =
				dari === tujuan
					? 'Blok itu sudah ada di kolomnya sendiri.'
					: `Meminjam hanya dari kolom tepat di sebelah kiri. Blok ${dari} dipinjam oleh kolom ${KANAN[dari] ? LABEL[KANAN[dari]!] : '-'}.`;
			mainkan('salah');
			return;
		}
		pecahkan(dari);
	}
</script>

<div class="mb-4 flex flex-wrap gap-2">
	<button type="button" class={['rounded-full border-2 px-4 py-1.5 font-bold', sub === 'pinjam' ? 'border-puluhan bg-puluhan text-white' : 'border-puluhan/40 bg-white']} onclick={() => (sub = 'pinjam')}>
		🧱 Meminjam dengan Blok
	</button>
	<button type="button" class={['rounded-full border-2 px-4 py-1.5 font-bold', sub === 'coret' ? 'border-puluhan bg-puluhan text-white' : 'border-puluhan/40 bg-white']} onclick={() => (sub = 'coret')}>
		✏️ Metode Coret
	</button>
</div>

{#if sub === 'coret'}
	<div class="space-y-4">
		<div class="kartu p-4">
			<Pemandu nama="Pak Budi" jenis="bapak" pesan={pesanCoret} warna="#118ab2" ekspresi={coretSelesai ? 'kagum' : 'senang'} kecil />
		</div>
		<div class="kartu p-4">
			<div class="mb-3 flex flex-wrap items-center justify-between gap-2">
				<p class="text-3xl font-extrabold">{coretA} − {coretB} = {coretSelesai ? sisaCoret : '?'}</p>
				<button type="button" class="tombol-biru" onclick={coretBaru}>🎲 Soal Baru</button>
			</div>
			<div class="grid gap-4 md:grid-cols-[1fr_auto]">
				<div class="grid grid-cols-5 gap-2 sm:grid-cols-10">
					{#each Array(coretA) as _, i (i)}
						<button
							type="button"
							class="flex aspect-square items-center justify-center rounded-xl border-2 border-tinta/10 bg-kertas hover:bg-pensil/20"
							use:bisaDiseret={{ muatan: { jenis: 'coret', data: i }, nonaktif: dicoret.includes(i) }}
							onclick={() => toggleCoret(i)}
							aria-label={dicoret.includes(i) ? 'batalkan coretan' : 'coret pensil'}
						>
							<IkonBenda benda="pensil" ukuran={40} dicoret={dicoret.includes(i)} />
						</button>
					{/each}
				</div>
				<div
					use:zonaJatuh={{
						terima: (m) => m.jenis === 'coret',
						saatJatuh: (m) => {
							const i = Number(m.data);
							if (!dicoret.includes(i)) toggleCoret(i);
						}
					}}
					class="flex min-h-32 min-w-36 flex-col items-center justify-center rounded-3xl border-4 border-dashed border-apel/50 bg-apel/5 p-3"
				>
					<span class="text-5xl" aria-hidden="true">🗑️</span>
					<span class="text-center text-sm font-bold">Seret ke sini untuk mencoret</span>
					<span class="mt-1 text-2xl font-extrabold text-apel">{dicoret.length}</span>
				</div>
			</div>
		</div>
	</div>
{:else}
	<div class="grid gap-4 lg:grid-cols-[1fr_260px]">
		<div class="space-y-4">
			<div class="kartu p-4">
				<Pemandu nama="Pak Budi" jenis="bapak" pesan={pesanPinjam} warna="#118ab2" ekspresi={selesaiPinjam ? 'kagum' : 'berpikir'} kecil />
			</div>
			<div class="papan-tulis rounded-3xl p-3 sm:p-4">
				<div class="mb-3 flex flex-wrap items-center justify-between gap-2">
					<p class="tulisan-kapur text-xl font-extrabold">Papan Meminjam</p>
					<p class="tulisan-kapur rounded-xl bg-white/10 px-3 py-1 text-2xl font-extrabold">
						{soalPinjam.a} − {soalPinjam.b} = {selesaiPinjam ? sisa : '?'}
					</p>
				</div>
				<div class="grid grid-cols-3 gap-2 sm:gap-3">
					{#each JENIS as j (j)}
						<div class="flex flex-col">
							<div class={['rounded-t-xl py-1 text-center text-lg font-extrabold text-white', WARNA[j]]}>
								{LABEL[j]}
								<span class="ml-1 rounded bg-black/20 px-1.5 text-sm">− {dB[j]}</span>
							</div>
							<div
								use:zonaJatuh={{ terima: (m) => m.jenis === 'pinjam', saatJatuh: (m) => saatJatuhPinjam(j, m) }}
								class="flex min-h-56 flex-1 flex-wrap content-start items-start justify-center gap-1 rounded-b-xl border-2 border-t-0 border-white/20 bg-black/15 p-2 sm:min-h-64"
							>
								{#each kolom[j] as b, idx (b.id)}
									<button
										type="button"
										animate:flip={{ duration: 300 }}
										in:fly={{ x: -60, y: -10, duration: 400, delay: (idx % 10) * 40 }}
										out:scale={{ duration: 250 }}
										class={['rounded-sm', pecah === b.id && 'animate-goyang']}
										use:bisaDiseret={{ muatan: { jenis: 'pinjam', data: j }, nonaktif: b.dicoret || j === 'satuan' }}
										onclick={() => coretBlok(j, b.id)}
										aria-label={b.dicoret ? `batalkan coretan ${j}` : `coret ${j}`}
									>
										<BlokNilaiTempat jenis={j} sel={j === 'satuan' ? 15 : 7} dicoret={b.dicoret} redup={b.dicoret} />
									</button>
								{/each}
							</div>
							<div class="mt-2 rounded-xl bg-white/90 py-1 text-center text-tinta">
								<span class="text-3xl font-extrabold">{kolom[j].length - jumlahCoret[j]}</span>
								<span class="text-sm font-bold opacity-60">tersisa</span>
							</div>
							{#if j !== 'satuan'}
								<button
									type="button"
									class="tombol-putih mt-2 !px-2 !py-1 text-sm"
									onclick={() => pecahkan(j)}
									disabled={!kolom[j].some((b) => !b.dicoret)}
								>
									↘ Pinjam 1 {j}
								</button>
							{/if}
						</div>
					{/each}
				</div>
				<p class="tulisan-kapur mt-3 text-center text-base opacity-80">
					Ketuk blok untuk MENCORET. Seret blok ke kolom kanannya untuk MEMINJAM (blok pecah menjadi 10).
				</p>
			</div>
		</div>
		<aside class="kartu h-fit p-4">
			<p class="label-kecil mb-2">Pilih Soal</p>
			<div class="flex flex-col gap-2">
				{#each SOAL_PINJAM as s, i (i)}
					<button
						type="button"
						class={['rounded-xl border-2 px-3 py-1.5 text-left font-bold', soalIdx === i ? 'border-puluhan bg-puluhan/15' : 'border-tinta/10 hover:bg-kertas']}
						onclick={() => mulaiPinjam(i)}
					>
						🎯 {s.a} − {s.b}
						{#if s.a % 100 < 10 && Math.floor(s.a / 10) % 10 === 0}<span class="text-xs text-apel">(melewati nol)</span>{/if}
					</button>
				{/each}
			</div>
		</aside>
	</div>
{/if}
