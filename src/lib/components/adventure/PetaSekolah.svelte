<script lang="ts">
	// Denah sekolah interaktif dengan avatar siswa yang BERJALAN antar ruangan
	import Avatar from '#lib/components/common/Avatar.svelte';
	import Pemandu from '#lib/components/common/Pemandu.svelte';
	import { DAFTAR_POS } from '#lib/data/questions';
	import { game } from '#lib/state/game.svelte';
	import { ui } from '#lib/state/ui.svelte';
	import type { Pos, PosId } from '#lib/types';
	import { mainkan } from '#lib/utils/sound';
	import { Tween } from 'svelte/motion';
	import { linear } from 'svelte/easing';
	import { onDestroy, onMount, untrack } from 'svelte';

	const IKON_RUANG: Record<PosId, string> = {
		kelas: '📝',
		perpustakaan: '📚',
		kantin: '🍱',
		lapangan: '⚽',
		aula: '🎓'
	};

	const GERBANG = { x: 50, y: 94 };
	const TENGAH = { x: 50, y: 52 };

	// Tata letak khusus layar HP (peta lebih tinggi, ruangan disusun zig-zag agar tidak bertumpuk)
	const KOORDINAT_HP: Record<PosId, { x: number; y: number }> = {
		kelas: { x: 26, y: 13 },
		perpustakaan: { x: 74, y: 26 },
		kantin: { x: 26, y: 42 },
		lapangan: { x: 74, y: 64 },
		aula: { x: 26, y: 72 }
	};

	let layarHp = $state(typeof window !== 'undefined' && window.matchMedia('(max-width: 639px)').matches);

	onMount(() => {
		const mq = window.matchMedia('(max-width: 639px)');
		const ubah = () => (layarHp = mq.matches);
		mq.addEventListener('change', ubah);
		return () => mq.removeEventListener('change', ubah);
	});

	function koordinat(p: Pos) {
		return layarHp ? KOORDINAT_HP[p.id] : { x: p.x, y: p.y };
	}

	function pintu(id: PosId | 'gerbang') {
		if (id === 'gerbang') return GERBANG;
		const p = DAFTAR_POS.find((x) => x.id === id)!;
		const k = koordinat(p);
		return { x: k.x, y: Math.min(k.y + 14, 92) };
	}

	const mulai = untrack(() => pintu(game.posisiAvatar));
	const posX = new Tween(mulai.x, { easing: linear });
	const posY = new Tween(mulai.y, { easing: linear });

	let berjalan = $state(false);

	// Saat ukuran layar berubah, pindahkan avatar ke pintu ruangan yang sesuai tata letak baru
	$effect(() => {
		void layarHp;
		untrack(() => {
			if (berjalan) return;
			const t = pintu(game.posisiAvatar);
			void posX.set(t.x, { duration: 0 });
			void posY.set(t.y, { duration: 0 });
		});
	});
	let menghadap = $state<'kiri' | 'kanan'>('kanan');
	let pesanKhusus = $state<string | null>(null);
	let detak: ReturnType<typeof setInterval> | null = null;

	onDestroy(() => {
		if (detak) clearInterval(detak);
	});

	const bintangPos = (p: Pos) => p.soal.reduce((a, s) => a + (game.bintangPerSoal[s.id] ?? 0), 0);
	const posBerikutnya = $derived(DAFTAR_POS.find((p) => game.posTerbuka.includes(p.id) && !game.posSelesai.includes(p.id)));

	const pesan = $derived.by(() => {
		if (pesanKhusus) return pesanKhusus;
		const nama = game.namaPemain || 'Petualang';
		if (game.semuaSelesai)
			return `Hore, ${nama}! Semua ruangan sudah kamu taklukkan. Kamu boleh bermain ulang di ruangan mana pun, atau lihat Rapor Saya.`;
		if (game.posSelesai.length === 0)
			return `Halo, ${nama}! Ini denah Sekolah Pintar. Klik Ruang Kelas 3 dan tokohmu akan berjalan ke sana. Selesaikan misi untuk membuka pintu ruangan berikutnya!`;
		return `Mantap! Ruangan berikutnya: ${posBerikutnya?.nama ?? '-'}. Klik ruangannya untuk berjalan ke sana.`;
	});

	async function jalanKe(p: Pos) {
		if (berjalan) return;
		if (!game.posTerbuka.includes(p.id)) {
			const sebelum = DAFTAR_POS[p.nomor - 2];
			pesanKhusus = `Pintu ${p.nama} masih terkunci 🔒. Selesaikan misi di ${sebelum?.nama ?? 'ruangan sebelumnya'} dan buka gemboknya dulu!`;
			mainkan('salah');
			return;
		}
		pesanKhusus = null;
		const tujuan = pintu(p.id);
		if (game.posisiAvatar === p.id) {
			masuk(p.id);
			return;
		}
		const rute = [TENGAH, tujuan];
		berjalan = true;
		detak = setInterval(() => mainkan('langkah'), 280);
		for (const titik of rute) {
			const dx = titik.x - posX.current;
			const dy = titik.y - posY.current;
			if (Math.abs(dx) > 0.5) menghadap = dx < 0 ? 'kiri' : 'kanan';
			const durasi = Math.max(250, Math.hypot(dx, dy) * 28);
			await Promise.all([posX.set(titik.x, { duration: durasi }), posY.set(titik.y, { duration: durasi })]);
		}
		if (detak) clearInterval(detak);
		detak = null;
		berjalan = false;
		game.posisiAvatar = p.id;
		masuk(p.id);
	}

	function masuk(id: PosId) {
		mainkan('buka');
		setTimeout(() => {
			ui.posAktif = id;
			if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
		}, 380);
	}
</script>

<div class="space-y-4">
	<div class="flex flex-wrap items-end justify-between gap-2">
		<div>
			<h1 class="text-3xl font-extrabold">🗺️ Petualangan Sehari di Sekolah Pintar</h1>
			<p class="text-lg text-tinta/70">Jelajahi 5 ruangan, selesaikan misi, dan kumpulkan lencana!</p>
		</div>
	</div>

	<div class="kartu p-4">
		<Pemandu nama="Bu Sari" pesan={pesan} warna="#ef476f" ekspresi={game.semuaSelesai ? 'kagum' : 'senang'} kecil />
	</div>

	<!-- DENAH SEKOLAH -->
	<div class="relative aspect-[3/4] w-full overflow-hidden rounded-3xl border-8 border-kayu shadow-lg sm:aspect-[16/10]" style="background: radial-gradient(circle at 30% 20%, #8fd694, #5fb36a 70%);">
		<!-- pola rumput -->
		<div class="pointer-events-none absolute inset-0 opacity-20" style="background-image: radial-gradient(#2d8a5f 1.2px, transparent 1.2px); background-size: 18px 18px;"></div>

		<!-- koridor / jalan setapak -->
		<svg class="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
			{#each [...DAFTAR_POS.map((p) => pintu(p.id)), GERBANG] as t, i (i)}
				<line x1={TENGAH.x} y1={TENGAH.y} x2={t.x} y2={t.y} stroke="#e9d7b5" stroke-width="34" stroke-linecap="round" vector-effect="non-scaling-stroke" />
			{/each}
			{#each [...DAFTAR_POS.map((p) => pintu(p.id)), GERBANG] as t, i (i)}
				<line x1={TENGAH.x} y1={TENGAH.y} x2={t.x} y2={t.y} stroke="#c9b48c" stroke-width="2" stroke-dasharray="8 8" vector-effect="non-scaling-stroke" />
			{/each}
		</svg>

		<!-- tiang bendera di tengah halaman -->
		<div class="pointer-events-none absolute flex flex-col items-start" style="left: 53%; top: 38%;">
			<div class="ml-1 h-3 w-6 overflow-hidden rounded-sm shadow sm:h-4 sm:w-8">
				<div class="h-1/2 bg-[#d62828]"></div>
				<div class="h-1/2 bg-white"></div>
			</div>
			<div class="ml-1 h-10 w-0.5 bg-tinta/60 sm:h-14"></div>
		</div>

		<!-- pepohonan -->
		{#each [{ x: 4, y: 6 }, { x: 93, y: 8 }, { x: 4, y: 52 }, { x: 94, y: 55 }, { x: 88, y: 92 }, { x: 8, y: 92 }, { x: 36, y: 50 }] as p, i (i)}
			<span class="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-2xl sm:text-4xl" style:left={`${p.x}%`} style:top={`${p.y}%`} aria-hidden="true">🌳</span>
		{/each}

		<!-- gerbang -->
		<div class="absolute -translate-x-1/2 -translate-y-1/2 rounded-xl border-4 border-kayu-tua bg-kayu px-3 py-0.5 text-sm font-extrabold text-white shadow sm:text-base" style:left={`${GERBANG.x}%`} style:top={`${GERBANG.y + 2}%`}>
			🚪 Gerbang Sekolah
		</div>

		<!-- RUANGAN -->
		{#each DAFTAR_POS as p (p.id)}
			{@const terbuka = game.posTerbuka.includes(p.id)}
			{@const selesai = game.posSelesai.includes(p.id)}
			<button
				type="button"
				class={[
					'group absolute w-[44%] -translate-x-1/2 -translate-y-1/2 text-left transition sm:w-[24%]',
					terbuka ? 'hover:-translate-y-[54%]' : 'cursor-not-allowed'
				]}
				style:left={`${koordinat(p).x}%`}
				style:top={`${koordinat(p).y}%`}
				onclick={() => jalanKe(p)}
				aria-label={`${p.nama}${terbuka ? '' : ' (terkunci)'}${selesai ? ' (selesai)' : ''}`}
			>
				<!-- atap -->
				<svg viewBox="0 0 100 20" preserveAspectRatio="none" class="block h-5 w-full sm:h-7" aria-hidden="true">
					<path d="M2 20 L50 1 L98 20 Z" fill={terbuka ? p.warna : '#8d99ae'} stroke="rgb(0 0 0 / 0.2)" stroke-width="1" vector-effect="non-scaling-stroke" />
				</svg>
				<div class={['relative rounded-b-xl border-4 bg-kertas px-2 py-1.5 shadow-md sm:py-2', terbuka ? '' : 'grayscale']} style:border-color={terbuka ? p.warna : '#8d99ae'}>
					<div class="flex items-center gap-1.5">
						<span class="text-2xl sm:text-3xl" aria-hidden="true">{IKON_RUANG[p.id]}</span>
						<div class="min-w-0">
							<p class="text-[10px] font-extrabold uppercase opacity-60 sm:text-xs">Pos {p.nomor}</p>
							<p class="text-xs leading-tight font-extrabold sm:text-sm">{p.nama}</p>
						</div>
					</div>
					<div class="mt-1 flex items-center justify-between text-xs font-bold">
						{#if !terbuka}
							<span>🔒 Terkunci</span>
						{:else if selesai}
							<span>{p.ikonLencana} Selesai</span>
						{:else}
							<span class="animate-berkedip" style:color={p.warna}>● Misi baru!</span>
						{/if}
						{#if terbuka}<span>⭐{bintangPos(p)}</span>{/if}
					</div>
				</div>
			</button>
		{/each}

		<!-- AVATAR -->
		<div
			class="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[85%]"
			style:left={`${posX.current}%`}
			style:top={`${posY.current}%`}
		>
			<Avatar jenis={game.avatar} warnaTas={game.warnaBaju} {berjalan} {menghadap} ukuran={46} />
			{#if game.namaPemain}
				<p class="-mt-1 rounded-full bg-white/90 px-2 text-center text-xs font-extrabold whitespace-nowrap shadow">{game.namaPemain}</p>
			{/if}
		</div>
	</div>

	<!-- RAK LENCANA -->
	<div class="kartu p-4">
		<p class="mb-3 text-xl font-extrabold">🏅 Lencana Ruangan</p>
		<div class="grid grid-cols-2 gap-3 sm:grid-cols-5">
			{#each DAFTAR_POS as p (p.id)}
				{@const dapat = game.posSelesai.includes(p.id)}
				<div class={['flex flex-col items-center rounded-2xl border-4 p-3 text-center', dapat ? 'bg-kertas' : 'border-dashed border-tinta/15 opacity-60']} style:border-color={dapat ? p.warna : undefined}>
					<span class={['text-4xl', !dapat && 'grayscale']}>{dapat ? p.ikonLencana : '❔'}</span>
					<span class="mt-1 text-sm leading-tight font-bold">{p.lencana}</span>
				</div>
			{/each}
		</div>
	</div>
</div>
