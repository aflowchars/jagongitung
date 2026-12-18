<script lang="ts">
	import { game } from '#lib/state/game.svelte';
	import { ui } from '#lib/state/ui.svelte';
	import { DAFTAR_POS } from '#lib/data/questions';
	import { mainkan } from '#lib/utils/sound';
	import Avatar from './Avatar.svelte';
	import Pemandu from './Pemandu.svelte';

	const WARNA_TAS = ['#4cc9f0', '#f9c74f', '#52b788', '#7b5ea7', '#f3722c', '#ef476f'];

	let namaSementara = $state(game.namaPemain);

	const sapaan = $derived(
		game.namaPemain
			? `Halo, ${game.namaPemain}! Siap belajar matematika di Sekolah Pintar hari ini? Mulailah dari Zona Pemahaman, lalu lanjutkan Petualangan!`
			: 'Selamat pagi! Aku Bu Sari. Siapa namamu? Tulis namamu, pilih tokohmu, lalu kita mulai petualangan di sekolah!'
	);

	function simpanNama(e: SubmitEvent) {
		e.preventDefault();
		const bersih = namaSementara.trim().slice(0, 20);
		if (!bersih) return;
		game.namaPemain = bersih;
		mainkan('benar');
	}

	const KARTU = [
		{
			id: 'pemahaman' as const,
			judul: 'Zona Pemahaman',
			sub: 'Laboratorium Alat Peraga Kelas',
			isi: 'Main dengan blok nilai tempat, ikatan bilangan, kelompok benda, dan model batang.',
			ikon: '🧮',
			warna: 'bg-langit/25 border-langit'
		},
		{
			id: 'petualangan' as const,
			judul: 'Petualangan',
			sub: 'Sehari di Sekolah Pintar',
			isi: 'Jelajahi 5 ruangan sekolah, selesaikan misi, kumpulkan bintang & lencana!',
			ikon: '🗺️',
			warna: 'bg-pensil/30 border-pensil-tua'
		},
		{
			id: 'rapor' as const,
			judul: 'Rapor Saya',
			sub: 'Rapor Petualang Kelas 3',
			isi: 'Lihat skor ketepatan, pemahaman konsep, dan saran belajarmu.',
			ikon: '📒',
			warna: 'bg-daun/20 border-daun'
		}
	];
</script>

<section class="papan-tulis relative overflow-hidden rounded-3xl p-5 sm:p-8">
	<div class="grid items-center gap-6 md:grid-cols-[1fr_auto]">
		<div>
			<p class="tulisan-kapur text-lg opacity-90">Matematika Singapura · Kelas 3 SD</p>
			<h1 class="tulisan-kapur mt-1 text-4xl leading-tight font-extrabold sm:text-5xl">
				Petualangan Sehari di <span class="text-pensil">Sekolah Pintar</span>
			</h1>
			<p class="tulisan-kapur mt-3 max-w-xl text-lg opacity-90">
				Belajar penjumlahan, pengurangan, perkalian, pembagian, dan Model Batang dengan cara Konkret → Gambar → Abstrak.
			</p>
			<div class="mt-4 flex flex-wrap gap-2 text-sm font-bold">
				{#each ['Ikatan Bilangan', 'Nilai Tempat R–P–S', 'Menyimpan & Meminjam', 'Kelompok Sama Banyak', 'Keluarga Fakta', 'Model Batang'] as t (t)}
					<span class="rounded-full border-2 border-kapur/40 px-3 py-0.5 text-kapur">{t}</span>
				{/each}
			</div>
		</div>
		<div class="flex items-end justify-center gap-2">
			<Avatar jenis={game.avatar} warnaTas={game.warnaBaju} ukuran={110} melompat />
		</div>
	</div>
</section>

<section class="mt-6 grid gap-5 lg:grid-cols-[1.1fr_1fr]">
	<div class="kartu p-5">
		<Pemandu nama="Bu Sari (Wali Kelas 3)" pesan={sapaan} jenis="ibu" warna="#ef476f" />
	</div>

	<form class="kartu space-y-4 p-5" onsubmit={simpanNama}>
		<div>
			<label for="nama" class="label-kecil">Nama Petualang</label>
			<div class="mt-1 flex gap-2">
				<input
					id="nama"
					bind:value={namaSementara}
					maxlength="20"
					placeholder="Tulis namamu…"
					class="min-w-0 flex-1 rounded-xl border-4 border-tinta/15 px-3 py-2 text-xl font-bold outline-none focus:border-langit"
				/>
				<button class="tombol-utama" type="submit">Simpan</button>
			</div>
		</div>
		<div>
			<p class="label-kecil">Pilih tokohmu</p>
			<div class="mt-1 flex gap-3">
				{#each [{ j: 'putri', l: 'Siswi' }, { j: 'putra', l: 'Siswa' }] as a (a.j)}
					<button
						type="button"
						class={[
							'flex flex-col items-center rounded-2xl border-4 px-4 pt-2 pb-1 transition',
							game.avatar === a.j ? 'border-pensil bg-pensil/20' : 'border-tinta/10 bg-white hover:bg-kertas'
						]}
						onclick={() => {
							game.avatar = a.j as 'putri' | 'putra';
							mainkan('klik');
						}}
						aria-pressed={game.avatar === a.j}
					>
						<Avatar jenis={a.j as 'putri' | 'putra'} warnaTas={game.warnaBaju} ukuran={52} />
						<span class="font-bold">{a.l}</span>
					</button>
				{/each}
			</div>
		</div>
		<div>
			<p class="label-kecil">Warna tas sekolah</p>
			<div class="mt-1 flex flex-wrap gap-2">
				{#each WARNA_TAS as w (w)}
					<button
						type="button"
						class={['h-9 w-9 rounded-full border-4 transition', game.warnaBaju === w ? 'scale-110 border-tinta' : 'border-white shadow']}
						style:background={w}
						aria-label={`warna tas ${w}`}
						onclick={() => (game.warnaBaju = w)}
					></button>
				{/each}
			</div>
		</div>
	</form>
</section>

<section class="mt-6 grid gap-4 md:grid-cols-3">
	{#each KARTU as k (k.id)}
		<button
			type="button"
			class={['group rounded-3xl border-4 p-5 text-left shadow-[0_6px_0_rgb(29_53_87/0.12)] transition hover:-translate-y-1', k.warna]}
			onclick={() => {
				mainkan('klik');
				ui.buka(k.id);
			}}
		>
			<span class="text-5xl transition group-hover:scale-110" aria-hidden="true">{k.ikon}</span>
			<h2 class="mt-2 text-2xl font-extrabold">{k.judul}</h2>
			<p class="text-sm font-bold text-tinta/60">{k.sub}</p>
			<p class="mt-2 text-base">{k.isi}</p>
		</button>
	{/each}
</section>

<section class="kartu kertas-buku mt-6 p-5 pl-14">
	<h2 class="text-2xl font-extrabold">Peta Belajar Hari Ini</h2>
	<ol class="mt-2 space-y-1 text-lg">
		{#each DAFTAR_POS as p (p.id)}
			<li class="flex items-center gap-2">
				<span class="flex h-7 w-7 items-center justify-center rounded-full text-sm font-extrabold text-white" style:background={p.warna}>{p.nomor}</span>
				<span class="font-bold">{p.nama}</span>
				<span class="text-tinta/70">– {p.misi}</span>
				{#if game.posSelesai.includes(p.id)}<span title="Selesai">{p.ikonLencana}</span>{/if}
			</li>
		{/each}
	</ol>
</section>
