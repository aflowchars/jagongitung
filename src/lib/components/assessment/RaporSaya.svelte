<script lang="ts">
	// "Rapor Petualang Kelas 3" – dashboard penilaian akhir
	import Avatar from '#lib/components/common/Avatar.svelte';
	import { DAFTAR_POS } from '#lib/data/questions';
	import { game } from '#lib/state/game.svelte';
	import { ui } from '#lib/state/ui.svelte';
	import type { Keterampilan, MejaId, Topik } from '#lib/types';
	import {
		LABEL_KETERAMPILAN,
		LABEL_TOPIK,
		MEJA_KETERAMPILAN,
		MEJA_TOPIK,
		SARAN_KETERAMPILAN,
		SARAN_TOPIK,
		buatRapor,
		predikat
	} from '#lib/utils/assessment';
	import { scale } from 'svelte/transition';
	import BarisSkor from './BarisSkor.svelte';
	import LingkaranSkor from './LingkaranSkor.svelte';

	const rapor = $derived(buatRapor(game.catatan));
	const adaData = $derived(rapor.keseluruhan.jumlah > 0);
	let konfirmasiUlang = $state(false);
	let tampilDetail = $state(false);

	const tanggal = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

	interface Rekomendasi {
		label: string;
		saran: string;
		meja: MejaId;
	}

	const dikuasai = $derived([
		...rapor.perTopik.filter((t) => t.tingkat === 'dikuasai').map((t) => t.label),
		...rapor.perKeterampilan.filter((k) => k.tingkat === 'dikuasai').map((k) => k.label)
	]);

	const perluDiperkuat = $derived<Rekomendasi[]>([
		...rapor.perTopik
			.filter((t) => t.tingkat === 'perlu' || t.tingkat === 'hampir')
			.map((t) => ({ label: t.label, saran: SARAN_TOPIK[t.topik as Topik], meja: MEJA_TOPIK[t.topik as Topik] })),
		...rapor.perKeterampilan
			.filter((k) => k.tingkat === 'perlu' || k.tingkat === 'hampir')
			.map((k) => ({
				label: k.label,
				saran: SARAN_KETERAMPILAN[k.keterampilan as Keterampilan],
				meja: MEJA_KETERAMPILAN[k.keterampilan as Keterampilan]
			}))
	]);

	const belumDicoba = $derived(rapor.perTopik.filter((t) => t.tingkat === 'belum').map((t) => t.label));

	const catatanUrut = $derived(
		DAFTAR_POS.flatMap((p) =>
			p.soal
				.filter((s) => game.catatan[s.id])
				.map((s) => ({ pos: p, soal: s, c: game.catatan[s.id], bintang: game.bintangPerSoal[s.id] ?? 0 }))
		)
	);

	const pesanGuru = $derived.by(() => {
		if (!adaData) return '';
		const k = rapor.keseluruhan;
		if (k.ketepatan >= 85 && k.pemahaman >= 85)
			return 'Luar biasa! Jawabanmu tepat dan kamu memahami konsepnya dengan sangat baik. Pertahankan, ya!';
		if (k.ketepatan >= k.pemahaman + 15)
			return 'Jawaban akhirmu sudah banyak yang benar, tetapi kamu sering perlu mencoba lagi atau memakai bantuan. Latih konsepnya di Zona Pemahaman supaya makin mandiri!';
		if (k.pemahaman >= 70) return 'Pemahaman konsepmu sudah baik! Teruskan berlatih supaya semakin teliti.';
		return 'Kamu sudah berusaha dengan baik! Yuk, berlatih lagi dengan alat peraga di Zona Pemahaman, lalu coba petualangannya lagi.';
	});

	function ulangiSemua() {
		game.ulangDariAwal();
		konfirmasiUlang = false;
		ui.buka('petualangan');
	}
</script>

<div class="space-y-5">
	<!-- KEPALA RAPOR -->
	<div class="papan-tulis flex flex-wrap items-center gap-4 rounded-3xl p-5">
		<Avatar jenis={game.avatar} warnaTas={game.warnaBaju} ukuran={70} />
		<div class="min-w-0 flex-1">
			<p class="tulisan-kapur text-sm opacity-80">Rapor Petualang Kelas 3 · Sekolah Pintar</p>
			<h1 class="tulisan-kapur text-3xl font-extrabold">{game.namaPemain || 'Petualang'}</h1>
			<p class="tulisan-kapur text-sm opacity-80">{tanggal}</p>
		</div>
		<div class="grid grid-cols-3 gap-2 text-center">
			<div class="rounded-2xl bg-white/10 px-3 py-2">
				<p class="text-2xl font-extrabold text-pensil">⭐ {game.totalBintang}</p>
				<p class="text-xs text-kapur/80">dari {game.bintangMaks}</p>
			</div>
			<div class="rounded-2xl bg-white/10 px-3 py-2">
				<p class="text-2xl font-extrabold text-pensil">🏅 {game.posSelesai.length}</p>
				<p class="text-xs text-kapur/80">lencana</p>
			</div>
			<div class="rounded-2xl bg-white/10 px-3 py-2">
				<p class="text-2xl font-extrabold text-pensil">📝 {game.jumlahDijawab}</p>
				<p class="text-xs text-kapur/80">soal</p>
			</div>
		</div>
	</div>

	{#if !adaData}
		<div class="kartu flex flex-col items-center gap-3 p-8 text-center">
			<p class="text-5xl">📒</p>
			<h2 class="text-2xl font-extrabold">Rapormu masih kosong</h2>
			<p class="max-w-md text-lg">Mainkan Petualangan Sehari di Sekolah Pintar dulu. Setiap jawabanmu akan dicatat di sini.</p>
			<button type="button" class="tombol-utama" onclick={() => ui.buka('petualangan')}>🗺️ Mulai Petualangan</button>
		</div>
	{:else}
		<!-- SKOR UTAMA -->
		<div class="grid gap-4 md:grid-cols-2">
			<div class="kartu flex flex-col items-center gap-2 p-5" in:scale={{ start: 0.9 }}>
				<LingkaranSkor nilai={rapor.keseluruhan.ketepatan} label="Skor Ketepatan Jawaban" warna="#118ab2" />
				<p class="rounded-full bg-langit/20 px-3 font-extrabold">{predikat(rapor.keseluruhan.ketepatan)}</p>
				<p class="text-center text-sm text-tinta/70">Persentase soal yang jawaban akhirnya benar (maksimal 3 kali mencoba).</p>
			</div>
			<div class="kartu flex flex-col items-center gap-2 p-5" in:scale={{ start: 0.9, delay: 100 }}>
				<LingkaranSkor nilai={rapor.keseluruhan.pemahaman} label="Skor Pemahaman Konsep" warna="#7b5ea7" />
				<p class="rounded-full bg-ungu/15 px-3 font-extrabold">{predikat(rapor.keseluruhan.pemahaman)}</p>
				<p class="text-center text-sm text-tinta/70">
					Dihitung dari benar di percobaan pertama (40%), kemandirian tanpa bantuan visual (30%), dan ketepatan menyusun Model Batang / pengelompokan (30%).
				</p>
			</div>
		</div>

		<div class="kartu flex items-start gap-3 p-4">
			<span class="text-4xl">👩‍🏫</span>
			<div>
				<p class="font-extrabold text-ratusan">Catatan Bu Sari (Wali Kelas)</p>
				<p class="text-lg">{pesanGuru}</p>
			</div>
		</div>

		<!-- RINCIAN -->
		<div class="grid gap-5 lg:grid-cols-2">
			<section class="space-y-3">
				<h2 class="text-2xl font-extrabold">📚 Rincian per Topik</h2>
				{#each rapor.perTopik as t (t.topik)}
					<BarisSkor label={LABEL_TOPIK[t.topik]} skor={t.skor} tingkat={t.tingkat} onlatih={() => ui.bukaMeja(MEJA_TOPIK[t.topik])} />
				{/each}
			</section>
			<section class="space-y-3">
				<h2 class="text-2xl font-extrabold">🧠 Keterampilan Konsep</h2>
				{#each rapor.perKeterampilan as k (k.keterampilan)}
					<BarisSkor label={LABEL_KETERAMPILAN[k.keterampilan]} skor={k.skor} tingkat={k.tingkat} onlatih={() => ui.bukaMeja(MEJA_KETERAMPILAN[k.keterampilan])} />
				{/each}
			</section>
		</div>

		<!-- REKOMENDASI -->
		<section class="kartu kertas-buku p-5 pl-12">
			<h2 class="text-2xl font-extrabold">🎯 Rekomendasi Belajar untukmu</h2>
			<div class="mt-3 grid gap-5 md:grid-cols-2">
				<div>
					<p class="text-lg font-extrabold text-daun-tua">🌟 Sudah Dikuasai</p>
					{#if dikuasai.length}
						<ul class="mt-1 space-y-1 text-lg leading-8">
							{#each dikuasai as d (d)}
								<li>✔ {d}</li>
							{/each}
						</ul>
					{:else}
						<p class="text-lg leading-8 text-tinta/70">Belum ada. Terus berlatih, kamu pasti bisa!</p>
					{/if}
				</div>
				<div>
					<p class="text-lg font-extrabold text-apel">💪 Perlu Diperkuat</p>
					{#if perluDiperkuat.length}
						<ul class="mt-1 space-y-2">
							{#each perluDiperkuat as r (r.label)}
								<li class="rounded-xl bg-white/80 p-2">
									<p class="font-extrabold">{r.label}</p>
									<p class="text-base">{r.saran}</p>
									<button type="button" class="tombol-biru tidak-dicetak mt-1 !px-3 !py-1 !text-sm" onclick={() => ui.bukaMeja(r.meja)}>
										🧮 Buka Meja Latihan
									</button>
								</li>
							{/each}
						</ul>
					{:else}
						<p class="text-lg leading-8 text-tinta/70">Hebat, tidak ada topik yang perlu diperkuat saat ini!</p>
					{/if}
					{#if belumDicoba.length}
						<p class="mt-3 text-base text-tinta/70">Belum dicoba: {belumDicoba.join(', ')}. Lanjutkan petualanganmu!</p>
					{/if}
				</div>
			</div>
		</section>

		<!-- DETAIL -->
		<section class="kartu p-4">
			<button type="button" class="flex w-full items-center justify-between text-xl font-extrabold" onclick={() => (tampilDetail = !tampilDetail)} aria-expanded={tampilDetail}>
				<span>🔎 Detail Jawaban per Soal ({catatanUrut.length})</span>
				<span>{tampilDetail ? '▲' : '▼'}</span>
			</button>
			{#if tampilDetail}
				<div class="mt-3 overflow-x-auto">
					<table class="w-full min-w-[640px] text-left text-sm">
						<thead>
							<tr class="border-b-2 border-tinta/10 text-tinta/60">
								<th class="py-1">Pos</th>
								<th>Soal</th>
								<th class="text-center">Percobaan</th>
								<th class="text-center">Benar</th>
								<th class="text-center">Bantuan</th>
								<th class="text-center">Bintang</th>
							</tr>
						</thead>
						<tbody>
							{#each catatanUrut as r (r.soal.id)}
								<tr class="border-b border-tinta/5">
									<td class="py-1.5 pr-2 font-bold whitespace-nowrap" style:color={r.pos.warna}>{r.pos.nomor}. {r.pos.nama}</td>
									<td class="max-w-xs truncate pr-2" title={r.soal.cerita}>{r.soal.cerita}</td>
									<td class="text-center">{r.c.percobaan}</td>
									<td class="text-center">{r.c.benarAkhir ? (r.c.benarPertama ? '✅' : '☑️') : '❌'}</td>
									<td class="text-center">{r.c.pakaiBantuan ? '💡' : '—'}</td>
									<td class="text-center">{'⭐'.repeat(r.bintang) || '—'}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{/if}
		</section>
	{/if}

	<div class="tidak-dicetak flex flex-wrap gap-3">
		{#if adaData}
			<button type="button" class="tombol-putih" onclick={() => window.print()}>🖨️ Cetak Rapor</button>
		{/if}
		<button type="button" class="tombol-merah" onclick={() => (konfirmasiUlang = true)}>↺ Mulai Ulang Petualangan</button>
	</div>
</div>

{#if konfirmasiUlang}
	<div class="fixed inset-0 z-50 flex items-center justify-center bg-tinta/60 p-4" role="dialog" aria-modal="true" aria-labelledby="judul-ulang">
		<div in:scale={{ start: 0.85 }} class="kartu max-w-md space-y-3 p-6 text-center">
			<p class="text-5xl">🤔</p>
			<h2 id="judul-ulang" class="text-2xl font-extrabold">Mulai ulang dari awal?</h2>
			<p class="text-lg">Semua bintang, lencana, dan isi rapor akan dihapus. Nama dan tokohmu tetap disimpan.</p>
			<div class="flex justify-center gap-3">
				<button type="button" class="tombol-putih" onclick={() => (konfirmasiUlang = false)}>Batal</button>
				<button type="button" class="tombol-merah" onclick={ulangiSemua}>Ya, mulai ulang</button>
			</div>
		</div>
	</div>
{/if}
