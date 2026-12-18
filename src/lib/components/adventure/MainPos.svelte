<script lang="ts">
	// Bermain di satu Pos (ruangan) – mengatur soal, umpan balik, nyawa, bintang & lencana
	import BantuanVisual from '#lib/components/common/BantuanVisual.svelte';
	import PanelUmpanBalik from '#lib/components/common/PanelUmpanBalik.svelte';
	import Pemandu from '#lib/components/common/Pemandu.svelte';
	import Avatar from '#lib/components/common/Avatar.svelte';
	import { game, NYAWA_MAKS } from '#lib/state/game.svelte.ts';
	import { ui } from '#lib/state/ui.svelte.ts';
	import type { HasilUmpanBalik, JenisBantuan, NilaiJawaban, Pos } from '#lib/types.ts';
	import { MEJA_TOPIK } from '#lib/utils/assessment.ts';
	import { bantuanUntuk, kunciJawaban, nilaiJawaban } from '#lib/utils/feedbackEngine.ts';
	import { mainkan } from '#lib/utils/sound.ts';
	import { untrack } from 'svelte';
	import { fly, scale } from 'svelte/transition';
	import TantanganFakta from './challenges/TantanganFakta.svelte';
	import TantanganIkatan from './challenges/TantanganIkatan.svelte';
	import TantanganKelompok from './challenges/TantanganKelompok.svelte';
	import TantanganKolom from './challenges/TantanganKolom.svelte';
	import TantanganMental from './challenges/TantanganMental.svelte';
	import TantanganModel from './challenges/TantanganModel.svelte';
	import TantanganRumpang from './challenges/TantanganRumpang.svelte';

	interface Props {
		pos: Pos;
	}

	let { pos }: Props = $props();

	const MAKS_PERCOBAAN = 3;

	const awal = untrack(() => Math.min(game.progresPos[pos.id] ?? 0, pos.soal.length - 1));
	// Energi terisi penuh setiap kali memasuki ruangan
	game.isiNyawa();
	let indeks = $state(awal);
	let sudahMenyapa = $state(awal > 0);
	let selesaiPos = $state(false);

	// state per soal
	let percobaan = $state(0);
	let hasil = $state<HasilUmpanBalik | null>(null);
	let tampilBantuan = $state(false);
	let jenisBantuan = $state<JenisBantuan | null>(null);
	let pakaiBantuan = $state(false);
	let selesaiSoal = $state(false);
	let benarAkhir = $state(false);
	let percobaanSusun = $state(0);
	let susunPertamaBenar = $state<boolean | null>(null);
	let pesanSusun = $state<{ benar: boolean; pesan: string } | null>(null);
	let bintangDidapat = $state(0);
	let tampilPetunjuk = $state(false);

	const soal = $derived(pos.soal[indeks]);
	const energiHabis = $derived(game.nyawa <= 0 && !selesaiSoal);
	const jenisPemandu = $derived(pos.pemandu.startsWith('Pak') ? 'bapak' : 'ibu');

	const pesanPemandu = $derived.by(() => {
		if (!sudahMenyapa) return pos.sapaan;
		if (selesaiSoal && benarAkhir) return soal.kunciPintu ? 'Gemboknya terbuka! Ayo lanjut ke ruangan berikutnya!' : 'Kerja bagus! Tekan "Lanjut" untuk misi berikutnya.';
		if (selesaiSoal && !benarAkhir) return 'Tidak apa-apa, kita belajar dari kesalahan. Lihat jawaban yang benar, lalu lanjutkan.';
		return soal.cerita;
	});

	function resetSoal() {
		percobaan = 0;
		hasil = null;
		tampilBantuan = false;
		jenisBantuan = null;
		pakaiBantuan = false;
		selesaiSoal = false;
		benarAkhir = false;
		percobaanSusun = 0;
		susunPertamaBenar = null;
		pesanSusun = null;
		bintangDidapat = 0;
		tampilPetunjuk = false;
	}

	function catat(benar: boolean) {
		const bintang = benar ? Math.max(1, (percobaan === 1 ? 3 : percobaan === 2 ? 2 : 1) - (pakaiBantuan && percobaan === 1 ? 1 : 0)) : 0;
		bintangDidapat = bintang;
		game.catatHasil(
			{
				idSoal: soal.id,
				pos: pos.id,
				topik: soal.topik,
				keterampilan: [...soal.keterampilan],
				percobaan,
				benarPertama: benar && percobaan === 1,
				benarAkhir: benar,
				pakaiBantuan,
				percobaanSusun,
				susunPertamaBenar,
				waktu: Date.now()
			},
			bintang
		);
	}

	function jawab(nilai: NilaiJawaban) {
		if (selesaiSoal || energiHabis) return;
		const h = nilaiJawaban(soal, nilai);
		hasil = h;
		if (h.jenis === 'kosong') {
			mainkan('klik');
			return;
		}
		percobaan += 1;
		if (h.benar) {
			selesaiSoal = true;
			benarAkhir = true;
			catat(true);
			mainkan(soal.kunciPintu ? 'buka' : 'benar');
			setTimeout(() => mainkan('bintang'), 450);
			return;
		}
		mainkan('salah');
		game.kurangiNyawa();
		// Scaffolding CPA otomatis setelah salah 1 kali
		tampilBantuan = true;
		pakaiBantuan = true;
		jenisBantuan = h.bantuan ?? bantuanUntuk(soal);
		if (percobaan >= MAKS_PERCOBAAN) {
			selesaiSoal = true;
			benarAkhir = false;
			catat(false);
			hasil = {
				benar: false,
				jenis: h.jenis,
				judul: 'Ayo pelajari bersama',
				pesan: `${h.pesan} Jawaban yang benar: ${kunciJawaban(soal)}.`,
				bantuan: h.bantuan
			};
		}
	}

	function susun(benar: boolean, pesan: string) {
		percobaanSusun += 1;
		if (susunPertamaBenar === null) susunPertamaBenar = benar;
		pesanSusun = { benar, pesan };
		if (!benar && percobaanSusun >= 2 && !tampilBantuan) {
			tampilBantuan = true;
			pakaiBantuan = true;
			jenisBantuan = bantuanUntuk(soal);
		}
	}

	function mintaPetunjuk() {
		tampilPetunjuk = true;
		pakaiBantuan = true;
		tampilBantuan = true;
		jenisBantuan = bantuanUntuk(soal);
		mainkan('klik');
	}

	function lanjut() {
		if (indeks + 1 >= pos.soal.length) {
			game.selesaikanPos(pos.id);
			selesaiPos = true;
			mainkan('menang');
			return;
		}
		indeks += 1;
		game.aturProgres(pos.id, indeks);
		resetSoal();
		mainkan('langkah');
		if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
	}

	function isiEnergi() {
		game.isiNyawa();
		resetSoal();
		mainkan('bintang');
	}

	function keMeja() {
		const topik = soal.topik;
		ui.bukaMeja(soal.jenis === 'model' ? 'modelBatang' : MEJA_TOPIK[topik]);
	}

	const bintangPos = $derived(pos.soal.reduce((a, s) => a + (game.bintangPerSoal[s.id] ?? 0), 0));
</script>

<div class="space-y-4">
	<!-- Kepala pos -->
	<div class="flex flex-wrap items-center gap-3 rounded-3xl p-3 text-white shadow-md sm:p-4" style:background={pos.warna}>
		<button type="button" class="rounded-xl bg-black/20 px-3 py-1.5 font-bold hover:bg-black/30" onclick={() => (ui.posAktif = null)}>← Peta</button>
		<div class="min-w-0 flex-1">
			<p class="text-sm font-bold opacity-90">Pos {pos.nomor}</p>
			<h1 class="text-2xl leading-tight font-extrabold">{pos.nama}</h1>
		</div>
		<div class="flex items-center gap-1 rounded-xl bg-black/20 px-3 py-1 font-extrabold">⭐ {bintangPos}/{pos.soal.length * 3}</div>
	</div>

	{#if selesaiPos}
		<!-- Layar pos selesai -->
		<div in:scale={{ start: 0.8, duration: 500 }} class="kartu flex flex-col items-center gap-4 p-6 text-center">
			<div class="relative">
				<div class="flex h-36 w-36 items-center justify-center rounded-full border-8 text-7xl shadow-lg" style:border-color={pos.warna} style:background="#fffaf0">
					{pos.ikonLencana}
				</div>
				<span class="absolute -top-2 -right-4 animate-bounce text-4xl">🎉</span>
			</div>
			<h2 class="text-3xl font-extrabold">Kamu mendapat {pos.lencana}!</h2>
			<p class="text-xl">⭐ {bintangPos} dari {pos.soal.length * 3} bintang di {pos.nama}.</p>
			<Avatar jenis={game.avatar} warnaTas={game.warnaBaju} ukuran={80} melompat />
			{#if pos.id === 'aula'}
				<p class="max-w-lg text-lg">
					Selamat, {game.namaPemain || 'Petualang'}! Kamu sudah menyelesaikan semua tantangan di Sekolah Pintar. Lihat Rapor Petualang-mu sekarang!
				</p>
				<button type="button" class="tombol-utama" onclick={() => ui.buka('rapor')}>📒 Lihat Rapor Saya</button>
			{:else}
				<p class="text-lg">Pintu ruangan berikutnya sudah terbuka. Ayo kembali ke peta!</p>
			{/if}
			<button type="button" class="tombol-hijau" onclick={() => (ui.posAktif = null)}>🗺️ Kembali ke Peta</button>
		</div>
	{:else}
		<!-- Progres soal -->
		<div class="flex items-center gap-2" aria-label={`Soal ${indeks + 1} dari ${pos.soal.length}`}>
			{#each pos.soal as s, i (s.id)}
				<div
					class={[
						'h-3 flex-1 rounded-full transition',
						i < indeks ? 'bg-daun' : i === indeks ? 'animate-berkedip' : 'bg-tinta/10'
					]}
					style:background={i === indeks ? pos.warna : undefined}
				></div>
			{/each}
			<span class="ml-1 text-sm font-bold whitespace-nowrap">{indeks + 1}/{pos.soal.length}</span>
		</div>

		<div class="kartu p-4">
			<Pemandu nama={pos.pemandu} pesan={pesanPemandu} jenis={jenisPemandu} warna={pos.warna} ekspresi={selesaiSoal && benarAkhir ? 'kagum' : hasil && !hasil.benar ? 'berpikir' : 'senang'} />
			{#if !sudahMenyapa}
				<div class="mt-3 flex justify-end">
					<button type="button" class="tombol-utama" onclick={() => (sudahMenyapa = true)}>Siap, mulai misi! ➜</button>
				</div>
			{/if}
		</div>

		{#if sudahMenyapa}
			{#key soal.id}
				<div in:fly={{ x: 40, duration: 300 }} class="kartu relative space-y-4 p-4 sm:p-5">
					{#if soal.kunciPintu}
						<p class="text-center text-lg font-extrabold text-kayu-tua">🔐 Tantangan Kunci Pintu</p>
					{/if}
					<p class="text-xl leading-snug font-bold">{soal.cerita}</p>

					{#if soal.jenis === 'kolom'}
						<TantanganKolom {soal} terkunci={selesaiSoal || energiHabis} onjawab={jawab} />
					{:else if soal.jenis === 'mental'}
						<TantanganMental {soal} terkunci={selesaiSoal || energiHabis} onjawab={jawab} />
					{:else if soal.jenis === 'ikatan'}
						<TantanganIkatan {soal} terkunci={selesaiSoal || energiHabis} onjawab={jawab} />
					{:else if soal.jenis === 'rumpang'}
						<TantanganRumpang {soal} terkunci={selesaiSoal || energiHabis} terbuka={selesaiSoal && benarAkhir} onjawab={jawab} />
					{:else if soal.jenis === 'kelompok'}
						<TantanganKelompok {soal} terkunci={selesaiSoal || energiHabis} onjawab={jawab} onsusun={susun} />
					{:else if soal.jenis === 'fakta'}
						<TantanganFakta {soal} terkunci={selesaiSoal || energiHabis} onjawab={(n) => jawab(n)} />
					{:else if soal.jenis === 'model'}
						<TantanganModel {soal} terkunci={selesaiSoal || energiHabis} selesai={selesaiSoal && benarAkhir} onjawab={jawab} onsusun={susun} />
					{/if}

					{#if pesanSusun && !hasil}
						{#key pesanSusun}
							<div
								in:scale={{ start: 0.9, duration: 200 }}
								class={['rounded-2xl border-4 px-4 py-2 text-lg font-semibold', pesanSusun.benar ? 'border-daun bg-daun/10' : 'animate-goyang border-pensil-tua bg-pensil/20']}
								role="status"
							>
								{pesanSusun.benar ? '👍' : '🧐'} {pesanSusun.pesan}
							</div>
						{/key}
					{/if}

					<PanelUmpanBalik {hasil} sisaKesempatan={selesaiSoal ? undefined : MAKS_PERCOBAAN - percobaan} />

					{#if selesaiSoal}
						<div in:scale class="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-kertas p-3">
							<div class="flex items-center gap-1 text-3xl" aria-label={`${bintangDidapat} bintang`}>
								{#each Array(3) as _, i (i)}
									<span class={['transition', i < bintangDidapat ? 'animate-muncul' : 'opacity-20 grayscale']} style:animation-delay={`${i * 150}ms`}>⭐</span>
								{/each}
							</div>
							<button type="button" class="tombol-utama" onclick={lanjut}>
								{indeks + 1 >= pos.soal.length ? '🏅 Ambil Lencana' : 'Lanjut ➜'}
							</button>
						</div>
					{:else}
						<div class="flex flex-wrap gap-2">
							<button type="button" class="tombol-putih !py-1.5 !text-base" onclick={mintaPetunjuk} disabled={tampilPetunjuk}>💡 Minta Petunjuk</button>
						</div>
						{#if tampilPetunjuk && soal.petunjuk}
							<p in:fly={{ y: -6 }} class="rounded-xl bg-langit/15 px-3 py-2 text-lg font-semibold">💡 {soal.petunjuk}</p>
						{/if}
					{/if}

					{#if tampilBantuan && jenisBantuan}
						<BantuanVisual {soal} jenis={jenisBantuan} />
					{/if}

					{#if energiHabis}
						<div class="absolute inset-0 z-20 flex items-center justify-center rounded-3xl bg-tinta/60 p-4 backdrop-blur-sm" in:fly={{ y: 20 }}>
							<div class="kartu max-w-md space-y-3 p-5 text-center">
								<p class="text-5xl">😴</p>
								<h3 class="text-2xl font-extrabold">Energimu habis!</h3>
								<p class="text-lg">Istirahat sebentar, lalu coba lagi. Kamu juga bisa berlatih dulu di Zona Pemahaman supaya makin paham.</p>
								<div class="flex flex-col gap-2">
									<button type="button" class="tombol-utama" onclick={isiEnergi}>❤️ Isi Energi ({NYAWA_MAKS}) & Ulangi Soal</button>
									<button type="button" class="tombol-biru" onclick={keMeja}>🧮 Belajar di Zona Pemahaman</button>
								</div>
							</div>
						</div>
					{/if}
				</div>
			{/key}
		{/if}
	{/if}
</div>
