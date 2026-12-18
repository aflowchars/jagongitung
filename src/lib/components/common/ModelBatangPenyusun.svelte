<script lang="ts">
	// Papan interaktif untuk MENYUSUN Model Batang dengan drag-and-drop.
	// Dipakai di Zona Pemahaman (Papan Model Batang) dan di Game Adventure.
	import type { SegmenBatang, SpesifikasiModel } from '#lib/types';
	import { bisaDiseret, zonaJatuh, type MuatanSeret } from '#lib/utils/dnd.svelte';
	import { acakUrutan } from '#lib/utils/matematika';
	import { mainkan } from '#lib/utils/sound';
	import { flip } from 'svelte/animate';
	import { scale } from 'svelte/transition';
	import { untrack } from 'svelte';
	import KurungKurawal from './KurungKurawal.svelte';

	interface Props {
		spec: SpesifikasiModel;
		terkunci?: boolean;
		/** dipanggil saat tombol "Periksa Model" ditekan */
		onperiksa?: (benar: boolean, pesan: string) => void;
	}

	let { spec, terkunci = false, onperiksa }: Props = $props();

	const WARNA_BARIS = ['#bde0fe', '#ffd6a5', '#caffbf'];

	// Semua kepingan (batang yang benar + pengecoh), diacak sekali di awal
	// Komponen ini dibuat ulang (dengan {#key}) setiap kali soal berganti,
	// jadi nilai awal spec cukup dibaca sekali.
	const awal = untrack(() => spec);
	const semuaKeping: SegmenBatang[] = acakUrutan([...awal.baris.flatMap((b) => b.segmen), ...awal.pengecoh]);
	const pilihanLabel: string[] = acakUrutan(awal.pilihanKurung);

	let penempatan = $state<Record<number, string[]>>(Object.fromEntries(awal.baris.map((_, i) => [i, []])));
	let labelKurung = $state<string | null>(null);
	let terpilih = $state<string | null>(null);

	const petaKeping = new Map(semuaKeping.map((k) => [k.id, k]));
	const idTerpakai = $derived(new Set(Object.values(penempatan).flat()));
	const rak = $derived(semuaKeping.filter((k) => !idTerpakai.has(k.id)));

	const totalHarapan = awal.baris.map((b) => b.segmen.reduce((a, s) => a + s.nilai, 0));
	const totalSekarang = $derived(
		spec.baris.map((_, i) => (penempatan[i] ?? []).reduce((a, id) => a + (petaKeping.get(id)?.nilai ?? 0), 0))
	);
	const skala = $derived(
		Math.max(...totalHarapan, ...totalSekarang, ...semuaKeping.map((k) => k.nilai), 1)
	);

	function lepasDariBaris(id: string) {
		for (const k of Object.keys(penempatan)) {
			const i = Number(k);
			penempatan[i] = penempatan[i].filter((x) => x !== id);
		}
	}

	function taruhDiBaris(id: string, baris: number) {
		if (terkunci) return;
		lepasDariBaris(id);
		penempatan[baris] = [...penempatan[baris], id];
		terpilih = null;
		mainkan('pop');
	}

	function kembalikanKeRak(id: string) {
		if (terkunci) return;
		lepasDariBaris(id);
		mainkan('ambil');
	}

	function ketukKepingRak(id: string) {
		if (terkunci) return;
		if (spec.baris.length === 1) {
			taruhDiBaris(id, 0);
		} else {
			terpilih = terpilih === id ? null : id;
			mainkan('klik');
		}
	}

	function ketukBaris(baris: number) {
		if (terpilih) taruhDiBaris(terpilih, baris);
	}

	function terimaKeping(m: MuatanSeret) {
		return m.jenis === 'keping';
	}

	function hitungTeks(daftar: string[]): Map<string, number> {
		const peta = new Map<string, number>();
		for (const t of daftar) peta.set(t, (peta.get(t) ?? 0) + 1);
		return peta;
	}

	function periksa() {
		const pesan = evaluasi();
		const benar = pesan === null;
		if (benar) mainkan('benar');
		else mainkan('salah');
		onperiksa?.(benar, pesan ?? 'Model batangmu sudah tepat! Sekarang hitung jawabannya.');
	}

	/** null = benar, string = pesan kesalahan spesifik */
	function evaluasi(): string | null {
		for (let i = 0; i < spec.baris.length; i++) {
			const harapan = spec.baris[i];
			const isi = (penempatan[i] ?? []).map((id) => petaKeping.get(id)!);
			const tHarap = harapan.segmen.map((s) => s.teks);
			const tIsi = isi.map((s) => s.teks);
			const asing = tIsi.find((t) => !tHarap.includes(t));
			if (isi.length === 0) return `Baris "${harapan.label}" masih kosong. Seret batang dari rak ke baris itu, ya!`;
			if (asing) {
				return asing === '?'
					? `Di baris "${harapan.label}" tidak ada bagian yang ditanyakan. Bilangan apa saja yang diketahui untuk ${harapan.label}?`
					: `Batang "${asing}" tidak cocok untuk baris "${harapan.label}". Baca lagi ceritanya, lalu kembalikan batang itu ke rak.`;
			}
			const unitSama = spec.tipe === 'unitSama' || spec.tipe === 'bagiRata' || spec.tipe === 'kelompokUnit';
			if (tIsi.length < tHarap.length) {
				return unitSama && spec.tipe !== 'kelompokUnit'
					? `Perlu ${tHarap.length} batang yang sama panjang, sekarang baru ${tIsi.length}. Tambah lagi!`
					: spec.tipe === 'kelompokUnit'
						? `Batangnya belum sepanjang ${spec.kurung.teks}. Tambah batang lagi sampai pas!`
						: `Baris "${harapan.label}" masih kurang ${tHarap.length - tIsi.length} batang.`;
			}
			if (tIsi.length > tHarap.length) {
				return spec.tipe === 'kelompokUnit'
					? `Batangnya terlalu panjang, melebihi ${spec.kurung.teks}. Kurangi batangnya!`
					: `Baris "${harapan.label}" kelebihan ${tIsi.length - tHarap.length} batang. Kembalikan ke rak, ya.`;
			}
			const h = hitungTeks(tHarap);
			const s = hitungTeks(tIsi);
			for (const [t, n] of h) {
				if (s.get(t) !== n) return `Periksa lagi batang di baris "${harapan.label}". Bacalah ceritanya sekali lagi.`;
			}
		}
		if (labelKurung === null) return 'Batangnya sudah pas! Sekarang seret label ke kurung kurawal.';
		if (labelKurung !== spec.kurung.teks) {
			if (spec.kurung.teks === '?')
				return spec.kurung.jenis === 'selisih'
					? 'Kurung kurawal menunjukkan SELISIH, yaitu bagian yang ditanyakan. Label apa yang cocok?'
					: 'Kurung kurawal menunjukkan KESELURUHAN. Apakah keseluruhannya sudah diketahui, atau justru yang ditanyakan?';
			return 'Keseluruhannya sudah diketahui dari cerita. Bilangan berapa yang menunjukkan keseluruhan?';
		}
		return null;
	}

	function aturUlang() {
		if (terkunci) return;
		penempatan = Object.fromEntries(spec.baris.map((_, i) => [i, []]));
		labelKurung = null;
		terpilih = null;
	}

	const bisaDiperiksa = $derived(Object.values(penempatan).some((x) => x.length > 0));
</script>

{#snippet keping(k: SegmenBatang, warna: string, diBaris: boolean)}
	<div
		use:bisaDiseret={{ muatan: { jenis: 'keping', data: k.id }, nonaktif: terkunci }}
		class={[
			'flex h-11 min-w-9 items-center justify-center rounded-md border-2 border-tinta text-base font-extrabold shadow-sm',
			'w-full',
			terpilih === k.id && 'ring-4 ring-pensil'
		]}
		style:background={warna}
		role="button"
		tabindex="0"
		aria-label={`batang ${k.teks}`}
		onclick={() => (diBaris ? kembalikanKeRak(k.id) : ketukKepingRak(k.id))}
		onkeydown={(e) => {
			if (e.key === 'Enter' || e.key === ' ') {
				e.preventDefault();
				if (diBaris) kembalikanKeRak(k.id);
				else ketukKepingRak(k.id);
			}
		}}
	>
		<span class="truncate px-1">{k.teks}</span>
	</div>
{/snippet}

{#snippet slotLabel()}
	<div
		use:zonaJatuh={{
			terima: (m) => m.jenis === 'label',
			saatJatuh: (m) => {
				labelKurung = String(m.data);
				mainkan('pop');
			},
			nonaktif: terkunci
		}}
		class={[
			'flex h-10 min-w-16 items-center justify-center rounded-lg border-2 px-2 text-lg font-extrabold',
			labelKurung === null ? 'border-dashed border-tinta/40 text-tinta/40' : 'border-tinta bg-pensil'
		]}
	>
		{#if labelKurung === null}
			<span class="text-xs">label</span>
		{:else}
			<button type="button" disabled={terkunci} onclick={() => (labelKurung = null)} aria-label="hapus label">{labelKurung}</button>
		{/if}
	</div>
{/snippet}

<div class="space-y-4">
	<!-- PAPAN MODEL -->
	<div class="rounded-2xl border-4 border-dashed border-tinta/20 bg-white p-3 sm:p-4">
		<p class="label-kecil mb-2">Papan Model Batang</p>
		<div class="space-y-3">
			{#each spec.baris as baris, i (i)}
				<div class="flex items-start gap-2">
					<div class="flex h-12 w-24 shrink-0 items-center justify-end text-right text-sm leading-tight font-bold sm:w-28">
						{baris.label}
					</div>
					<div class="relative min-w-0 flex-1">
						<div
							use:zonaJatuh={{
								terima: terimaKeping,
								saatJatuh: (m) => taruhDiBaris(String(m.data), i),
								nonaktif: terkunci
							}}
							class={[
								'flex h-12 items-center rounded-lg bg-kertas/80 outline-2 outline-tinta/15 outline-dashed',
								terpilih && 'cursor-pointer bg-pensil/20'
							]}
							role="button"
							tabindex="-1"
							aria-label={`baris ${baris.label}`}
							onclick={() => ketukBaris(i)}
							onkeydown={() => {}}
						>
							{#each penempatan[i] ?? [] as id (id)}
								{@const k = petaKeping.get(id)!}
								<div animate:flip={{ duration: 250 }} in:scale={{ duration: 200 }} class="flex h-full" style:width={`${(k.nilai / skala) * 100}%`}>
									{@render keping(k, WARNA_BARIS[i % 3], true)}
								</div>
							{/each}
							{#if (penempatan[i] ?? []).length === 0}
								<span class="px-3 text-sm text-tinta/40">Seret batang ke sini…</span>
							{/if}
						</div>
						{#if spec.kurung.jenis === 'keseluruhan' && (spec.kurung.baris ?? 0) === i}
							<div style:width={`${(Math.max(totalSekarang[i], totalHarapan[i] * 0.6) / skala) * 100}%`} class="min-w-32">
								<KurungKurawal>
									{@render slotLabel()}
								</KurungKurawal>
							</div>
						{/if}
						{#if spec.kurung.jenis === 'selisih' && i === 1}
							{@const kiri = Math.min(totalSekarang[1], totalSekarang[0])}
							{@const lebar = Math.max(totalSekarang[0] - totalSekarang[1], skala * 0.18)}
							<div class="relative" style:margin-left={`${(kiri / skala) * 100}%`} style:width={`${(lebar / skala) * 100}%`}>
								<KurungKurawal warna="#e63946">
									{@render slotLabel()}
								</KurungKurawal>
							</div>
						{/if}
					</div>
				</div>
			{/each}
		</div>
	</div>


	<!-- RAK BATANG -->
	{#if !terkunci}
		<div class="rounded-2xl bg-kayu/15 p-3">
			<p class="label-kecil mb-2">Rak Batang (seret atau ketuk)</p>
			<div class="flex items-start gap-2">
				<div class="hidden w-24 shrink-0 sm:block sm:w-28"></div>
				<div
					class="flex min-h-14 flex-1 flex-wrap gap-2 rounded-lg p-1"
					use:zonaJatuh={{ terima: terimaKeping, saatJatuh: (m) => kembalikanKeRak(String(m.data)) }}
				>
					{#each rak as k (k.id)}
						<div animate:flip={{ duration: 250 }} class="flex" style:width={`max(2.5rem, calc(${(k.nilai / skala) * 100}% - 0.5rem))`}>
							{@render keping(k, '#ffffff', false)}
						</div>
					{/each}
					{#if rak.length === 0}
						<span class="p-2 text-sm text-tinta/50">Rak kosong.</span>
					{/if}
				</div>
			</div>
			<p class="label-kecil mt-3 mb-2">Label kurung kurawal</p>
			<div class="flex flex-wrap gap-2">
				{#each pilihanLabel as l (l)}
					<button
						type="button"
						use:bisaDiseret={{ muatan: { jenis: 'label', data: l } }}
						class={['tombol-putih !px-4 !py-1.5 text-xl', labelKurung === l && '!bg-pensil']}
						onclick={() => {
							labelKurung = l;
							mainkan('pop');
						}}>{l}</button
					>
				{/each}
			</div>
		</div>
		<div class="flex flex-wrap gap-3">
			<button type="button" class="tombol-hijau" onclick={periksa} disabled={!bisaDiperiksa}>✅ Periksa Model</button>
			<button type="button" class="tombol-putih" onclick={aturUlang}>↺ Susun Ulang</button>
		</div>
	{/if}
</div>
