<script lang="ts">
	// Meja Perkalian: Kelompok Sama Banyak & Penjumlahan Berulang
	import IkonBenda from '#lib/components/common/IkonBenda.svelte';
	import Pemandu from '#lib/components/common/Pemandu.svelte';
	import type { NamaBenda } from '#lib/types';
	import { bisaDiseret, zonaJatuh } from '#lib/utils/dnd.svelte';
	import { mainkan } from '#lib/utils/sound';
	import { fly, scale } from 'svelte/transition';

	const BENDA: { id: NamaBenda; label: string; wadah: string }[] = [
		{ id: 'kue', label: 'Kue', wadah: 'piring' },
		{ id: 'pensil', label: 'Pensil', wadah: 'kotak pensil' },
		{ id: 'buku', label: 'Buku', wadah: 'rak' },
		{ id: 'penghapus', label: 'Penghapus', wadah: 'kotak' }
	];
	const UKURAN = [2, 3, 4, 5, 10];

	let benda = $state<NamaBenda>('kue');
	let banyakKelompok = $state(4);
	let isi = $state(3);
	let kelompok = $state<number[]>([0, 0, 0, 0]);
	let pesanKhusus = $state<string | null>(null);

	const infoBenda = $derived(BENDA.find((b) => b.id === benda)!);
	const penuh = $derived(kelompok.map((k) => k === isi));
	const jumlahPenuh = $derived(penuh.filter(Boolean).length);
	const total = $derived(kelompok.reduce((a, b) => a + b, 0));
	const selesai = $derived(jumlahPenuh === banyakKelompok);

	function aturUlang() {
		kelompok = Array(banyakKelompok).fill(0);
		pesanKhusus = null;
	}

	function ubahKelompok(n: number) {
		banyakKelompok = Math.min(6, Math.max(2, n));
		aturUlang();
		mainkan('klik');
	}

	function ubahIsi(n: number) {
		isi = n;
		aturUlang();
		mainkan('klik');
	}

	function tambahKe(i: number) {
		if (kelompok[i] >= isi) {
			pesanKhusus = `${infoBenda.wadah.charAt(0).toUpperCase() + infoBenda.wadah.slice(1)} ${i + 1} sudah berisi ${isi}. Semua kelompok harus SAMA BANYAK, isi ${infoBenda.wadah} lain!`;
			mainkan('salah');
			return;
		}
		kelompok[i] += 1;
		pesanKhusus = null;
		if (kelompok[i] === isi) {
			mainkan(jumlahPenuh === banyakKelompok ? 'menang' : 'bintang');
		} else mainkan('pop');
	}

	function ambilDari(i: number) {
		if (kelompok[i] === 0) return;
		kelompok[i] -= 1;
		mainkan('ambil');
	}

	function isiBerikutnya() {
		const i = kelompok.findIndex((k) => k < isi);
		if (i < 0) return;
		kelompok[i] = isi;
		mainkan(jumlahPenuh === banyakKelompok ? 'menang' : 'bintang');
	}

	const pesan = $derived.by(() => {
		if (pesanKhusus) return pesanKhusus;
		if (selesai)
			return `Luar biasa! ${banyakKelompok} kelompok, masing-masing ${isi}. ${Array(banyakKelompok).fill(isi).join(' + ')} = ${banyakKelompok * isi}, sama dengan ${banyakKelompok} × ${isi} = ${banyakKelompok * isi}!`;
		return `Seret ${infoBenda.label.toLowerCase()} ke setiap ${infoBenda.wadah} (atau ketuk ${infoBenda.wadah}nya). Setiap ${infoBenda.wadah} harus berisi ${isi}. Setiap ${infoBenda.wadah} yang penuh menambah lompatan +${isi}!`;
	});
</script>

<div class="space-y-4">
	<div class="kartu p-4">
		<Pemandu nama="Bu Rina" pesan={pesan} warna="#f3722c" ekspresi={selesai ? 'kagum' : 'senang'} kecil />
	</div>

	<div class="kartu flex flex-wrap items-center gap-x-6 gap-y-3 p-4">
		<div class="flex items-center gap-2">
			<span class="font-bold">Banyak {infoBenda.wadah}:</span>
			<button type="button" class="tombol-putih !px-3 !py-1" onclick={() => ubahKelompok(banyakKelompok - 1)} aria-label="kurangi kelompok">−</button>
			<span class="w-8 text-center text-2xl font-extrabold">{banyakKelompok}</span>
			<button type="button" class="tombol-putih !px-3 !py-1" onclick={() => ubahKelompok(banyakKelompok + 1)} aria-label="tambah kelompok">+</button>
		</div>
		<div class="flex flex-wrap items-center gap-2">
			<span class="font-bold">Isi tiap {infoBenda.wadah}:</span>
			{#each UKURAN as u (u)}
				<button type="button" class={['h-10 w-10 rounded-xl border-2 text-lg font-extrabold', isi === u ? 'border-oranye bg-oranye text-white' : 'border-tinta/10 bg-white']} onclick={() => ubahIsi(u)}>{u}</button>
			{/each}
		</div>
		<div class="flex flex-wrap items-center gap-2">
			<span class="font-bold">Benda:</span>
			{#each BENDA as b (b.id)}
				<button
					type="button"
					class={['rounded-xl border-2 p-1', benda === b.id ? 'border-oranye bg-oranye/15' : 'border-tinta/10 bg-white']}
					onclick={() => {
						benda = b.id;
						aturUlang();
					}}
					aria-label={b.label}
				>
					<IkonBenda benda={b.id} ukuran={30} />
				</button>
			{/each}
		</div>
	</div>

	<!-- Rantai penjumlahan berulang -->
	<div class="papan-tulis flex min-h-20 flex-wrap items-center justify-center gap-2 rounded-3xl px-4 py-3 text-3xl font-extrabold">
		{#if jumlahPenuh === 0}
			<span class="tulisan-kapur text-xl opacity-70">Penjumlahan berulang akan muncul di sini…</span>
		{:else}
			{#each Array(jumlahPenuh) as _, i (i)}
				<span in:fly={{ y: -40, duration: 450 }} class="tulisan-kapur">{i > 0 ? '+ ' : ''}{isi}</span>
			{/each}
			<span class="tulisan-kapur">= {jumlahPenuh * isi}</span>
			{#if selesai}
				<span in:scale={{ start: 0.3, duration: 500 }} class="ml-3 rounded-2xl bg-pensil px-4 py-1 text-tinta">
					{banyakKelompok} × {isi} = {banyakKelompok * isi}
				</span>
			{/if}
		{/if}
	</div>

	<div class="grid gap-4 lg:grid-cols-[1fr_200px]">
		<div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
			{#each kelompok as k, i (i)}
				<div
					use:zonaJatuh={{ terima: (m) => m.jenis === 'bendaKali', saatJatuh: () => tambahKe(i) }}
					class={[
						'relative flex min-h-36 flex-col items-center rounded-[2rem] border-4 p-3 transition',
						penuh[i] ? 'border-daun bg-daun/10' : 'border-kayu/50 bg-white'
					]}
					role="button"
					tabindex="0"
					onclick={() => tambahKe(i)}
					onkeydown={(e) => {
						if (e.key === 'Enter') tambahKe(i);
					}}
					aria-label={`${infoBenda.wadah} ${i + 1}, berisi ${k}`}
				>
					<span class="text-sm font-bold text-tinta/60">{infoBenda.wadah} {i + 1}</span>
					<div class="flex flex-1 flex-wrap content-center items-center justify-center gap-1">
						{#each Array(k) as _, j (j)}
							<button
								type="button"
								in:scale={{ start: 0.2, duration: 250 }}
								onclick={(e) => {
									e.stopPropagation();
									ambilDari(i);
								}}
								aria-label="ambil satu"
							>
								<IkonBenda benda={benda} ukuran={isi === 10 ? 24 : 32} />
							</button>
						{/each}
					</div>
					<span class={['mt-1 rounded-full px-3 text-lg font-extrabold', penuh[i] ? 'bg-daun text-white' : 'bg-kertas']}>{k} / {isi}</span>
					{#if penuh[i]}
						<span in:scale class="absolute -top-3 -right-2 rounded-full bg-pensil px-2 text-lg font-extrabold shadow">+{isi}</span>
					{/if}
				</div>
			{/each}
		</div>
		<aside class="kartu flex flex-col items-center gap-3 p-4">
			<p class="label-kecil text-center">Nampan {infoBenda.label}</p>
			<div class="flex flex-wrap justify-center gap-1 rounded-2xl bg-kayu/20 p-3">
				{#each Array(6) as _, i (i)}
					<div use:bisaDiseret={{ muatan: { jenis: 'bendaKali' } }} class="rounded-lg p-0.5 hover:bg-white/50">
						<IkonBenda benda={benda} ukuran={38} />
					</div>
				{/each}
			</div>
			<p class="text-center text-sm text-tinta/70">Seret dari nampan. Bendanya tidak akan habis!</p>
			<p class="text-xl font-extrabold">Total: {total}</p>
			<button type="button" class="tombol-putih w-full !text-base" onclick={isiBerikutnya} disabled={selesai}>⚡ Isi 1 {infoBenda.wadah}</button>
			<button type="button" class="tombol-putih w-full !text-base" onclick={aturUlang}>↺ Ulangi</button>
		</aside>
	</div>
</div>
