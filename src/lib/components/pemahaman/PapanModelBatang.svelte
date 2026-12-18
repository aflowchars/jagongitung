<script lang="ts">
	// Papan Model Batang interaktif (Zona Pemahaman)
	import ModelBatangPenyusun from '#lib/components/common/ModelBatangPenyusun.svelte';
	import ModelBatangStatis from '#lib/components/common/ModelBatangStatis.svelte';
	import PanelUmpanBalik from '#lib/components/common/PanelUmpanBalik.svelte';
	import Pemandu from '#lib/components/common/Pemandu.svelte';
	import {
		modelBagiRata,
		modelBagian,
		modelGabung,
		modelKali,
		modelKelompokUnit,
		modelLebihBanyak,
		modelSelisih
	} from '#lib/data/questions';
	import type { HasilUmpanBalik, SoalModel } from '#lib/types';
	import { nilaiJawaban } from '#lib/utils/feedbackEngine';
	import { acak, pilihAcak } from '#lib/utils/matematika';
	import { mainkan } from '#lib/utils/sound';

	type Tipe = 'gabung' | 'bagian' | 'selisih' | 'lebih' | 'kali' | 'bagiRata' | 'kelompok';

	const TIPE: { id: Tipe; label: string; jenis: string }[] = [
		{ id: 'gabung', label: 'Mencari Keseluruhan', jenis: 'Bagian–Keseluruhan' },
		{ id: 'bagian', label: 'Mencari Bagian', jenis: 'Bagian–Keseluruhan' },
		{ id: 'selisih', label: 'Berapa Lebih Banyak?', jenis: 'Perbandingan' },
		{ id: 'lebih', label: 'Lebih Banyak dari…', jenis: 'Perbandingan' },
		{ id: 'kali', label: 'Unit Sama Besar (×)', jenis: 'Unit Sama Besar' },
		{ id: 'bagiRata', label: 'Berbagi Rata (÷)', jenis: 'Unit Sama Besar' },
		{ id: 'kelompok', label: 'Mengelompokkan (÷)', jenis: 'Unit Sama Besar' }
	];

	let nomor = 0;
	function buatSoal(t: Tipe): SoalModel {
		const id = `latihan-${++nomor}`;
		switch (t) {
			case 'gabung': {
				const a = acak(120, 480);
				const b = acak(60, 400);
				const benda = pilihAcak(['buku tulis', 'pensil warna', 'stiker bintang']);
				return modelGabung({ id, cerita: `Koperasi sekolah punya ${a} ${benda}. Datang lagi ${b} ${benda}. Berapa ${benda} seluruhnya?`, label: benda, a, b, pengecoh: Math.abs(a - b), satuan: benda });
			}
			case 'bagian': {
				const total = acak(300, 900);
				const bagian = acak(100, total - 50);
				return modelBagian({ id, cerita: `Ada ${total} siswa di lapangan upacara. Sebanyak ${bagian} siswa memakai topi. Berapa siswa yang tidak memakai topi?`, label: 'Siswa', keseluruhan: total, bagian, pengecoh: total + bagian, satuan: 'siswa' });
			}
			case 'selisih': {
				const a = acak(150, 600);
				const b = acak(50, a - 30);
				return modelSelisih({ id, cerita: `Kelas 3A membaca ${a} halaman buku. Kelas 3B membaca ${b} halaman. Berapa halaman lebih banyak yang dibaca Kelas 3A?`, labelA: 'Kelas 3A', labelB: 'Kelas 3B', a, b, satuan: 'halaman' });
			}
			case 'lebih': {
				const a = acak(100, 400);
				const lebih = acak(50, 300);
				return modelLebihBanyak({ id, cerita: `Rina mengumpulkan ${a} tutup botol. Doni mengumpulkan ${lebih} tutup botol LEBIH BANYAK daripada Rina. Berapa tutup botol Doni?`, labelA: 'Rina', labelB: 'Doni', a, lebih, satuan: 'tutup botol' });
			}
			case 'kali': {
				const unit = acak(3, 6);
				const isi = pilihAcak([2, 3, 4, 5, 10]);
				return modelKali({ id, cerita: `Ada ${unit} meja di kelas. Di setiap meja ada ${isi} buku. Berapa buku seluruhnya?`, label: 'Meja', unit, isi, satuan: 'buku' });
			}
			case 'bagiRata': {
				const unit = pilihAcak([2, 3, 4, 5]);
				const isi = acak(3, 9);
				return modelBagiRata({ id, cerita: `Bu Guru membagi ${unit * isi} spidol sama banyak kepada ${unit} kelompok. Berapa spidol yang didapat setiap kelompok?`, label: `${unit} kelompok`, total: unit * isi, unit, satuan: 'spidol' });
			}
			case 'kelompok': {
				const isi = pilihAcak([2, 3, 4, 5]);
				const banyak = acak(3, 6);
				return modelKelompokUnit({ id, cerita: `Ada ${isi * banyak} kue di kantin. Setiap kotak diisi ${isi} kue. Berapa kotak yang diperlukan?`, label: 'Kue', total: isi * banyak, isi, satuan: 'kotak' });
			}
		}
	}

	let tipe = $state<Tipe>('gabung');
	let soal = $state.raw<SoalModel>(buatSoal('gabung'));
	let modelBenar = $state(false);
	let pesanModel = $state<string | null>(null);
	let jawaban = $state<number | null>(null);
	let hasil = $state<HasilUmpanBalik | null>(null);

	function baru(t: Tipe = tipe) {
		tipe = t;
		soal = buatSoal(t);
		modelBenar = false;
		pesanModel = null;
		jawaban = null;
		hasil = null;
		mainkan('klik');
	}

	function saatPeriksa(benar: boolean, pesan: string) {
		modelBenar = benar;
		pesanModel = pesan;
	}

	function cekJawaban(e: SubmitEvent) {
		e.preventDefault();
		hasil = nilaiJawaban(soal, jawaban ?? NaN);
		mainkan(hasil.benar ? 'menang' : 'salah');
	}

	const kalimatSoal = $derived(
		soal.operasi === '+'
			? `${soal.angka[0]} + ${soal.angka[1]}`
			: soal.operasi === '-'
				? `${soal.angka[0]} − ${soal.angka[1]}`
				: soal.operasi === '×'
					? `${soal.angka[0]} × ${soal.angka[1]}`
					: `${soal.angka[0]} ÷ ${soal.angka[1]}`
	);
</script>

<div class="space-y-4">
	<div class="flex flex-wrap gap-2">
		{#each TIPE as t (t.id)}
			<button
				type="button"
				class={['rounded-xl border-2 px-3 py-1.5 text-left leading-tight font-bold', tipe === t.id ? 'border-ungu bg-ungu text-white' : 'border-tinta/10 bg-white hover:bg-kertas']}
				onclick={() => baru(t.id)}
			>
				<span class="block text-xs opacity-75">{t.jenis}</span>
				{t.label}
			</button>
		{/each}
	</div>

	<div class="kartu kertas-buku p-4 pl-12">
		<div class="flex flex-wrap items-start justify-between gap-2">
			<p class="text-xl leading-8 font-bold">📖 {soal.cerita}</p>
			<button type="button" class="tombol-biru !py-1.5 !text-base" onclick={() => baru()}>🎲 Cerita Baru</button>
		</div>
	</div>

	<div class="kartu p-4">
		<Pemandu
			nama="Ibu Ratna"
			pesan={pesanModel ?? (soal.petunjuk ?? 'Seret batang dari rak ke papan untuk menggambar ceritanya.')}
			warna="#7b5ea7"
			ekspresi={modelBenar ? 'kagum' : pesanModel ? 'berpikir' : 'senang'}
			kecil
		/>
	</div>

	{#key soal.id}
		<div class="kartu p-4">
			{#if !modelBenar}
				<ModelBatangPenyusun spec={soal.model} onperiksa={saatPeriksa} />
			{:else}
				<ModelBatangStatis spec={soal.model} jawaban={hasil?.benar ? soal.jawaban : null} />
				<form class="mt-5 flex flex-wrap items-center gap-3" onsubmit={cekJawaban}>
					<span class="text-2xl font-extrabold">{kalimatSoal} =</span>
					<input
						type="number"
						inputmode="numeric"
						bind:value={jawaban}
						class="kotak-angka !w-28"
						aria-label="jawaban"
						disabled={hasil?.benar}
					/>
					<span class="text-lg font-bold">{soal.satuan}</span>
					{#if !hasil?.benar}
						<button type="submit" class="tombol-hijau">Periksa</button>
					{:else}
						<button type="button" class="tombol-utama" onclick={() => baru()}>Cerita Berikutnya ➜</button>
					{/if}
				</form>
				<div class="mt-3">
					<PanelUmpanBalik {hasil} />
				</div>
			{/if}
		</div>
	{/key}
</div>
