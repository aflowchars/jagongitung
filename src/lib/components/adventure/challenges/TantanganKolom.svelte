<script lang="ts">
	// Papan susun ke bawah R–P–S dengan tombol SIMPAN (penjumlahan) / PINJAM (pengurangan)
	import type { SoalKolom } from '#lib/types';
	import { digitDariKanan } from '#lib/utils/matematika';
	import { mainkan } from '#lib/utils/sound';
	import { untrack } from 'svelte';
	import { scale } from 'svelte/transition';

	interface Props {
		soal: SoalKolom;
		terkunci?: boolean;
		onjawab: (nilai: number) => void;
	}

	let { soal, terkunci = false, onjawab }: Props = $props();

	const awal = untrack(() => soal);
	const KOLOM = [2, 1, 0]; // ratusan, puluhan, satuan (indeks digit dari kanan)
	const NAMA = ['S', 'P', 'R'];
	const NAMA_PANJANG = ['Satuan', 'Puluhan', 'Ratusan'];

	const digitA = digitDariKanan(awal.a);
	const digitB = digitDariKanan(awal.b);
	const panjangA = String(awal.a).length;
	const panjangB = String(awal.b).length;

	// ---- penjumlahan: kotak simpanan ----
	let simpanan = $state<boolean[]>([false, false, false]);

	// ---- pengurangan: angka atas setelah meminjam ----
	let atas = $state<number[]>([...digitA]);
	let berubah = $state<boolean[]>([false, false, false]);
	let pesanPinjam = $state<string | null>(null);

	let isian = $state<string[]>(['', '', '']);
	let kotak: HTMLInputElement[] = [];

	function pinjam(i: number) {
		if (terkunci) return;
		const kiri = i + 1;
		if (kiri > 2) return;
		if (atas[kiri] === 0) {
			pesanPinjam = `Kolom ${NAMA_PANJANG[kiri]} bernilai 0, tidak bisa dipinjam. Pinjam dulu untuk kolom ${NAMA_PANJANG[kiri]} dari kolom ${NAMA_PANJANG[kiri + 1] ?? '-'}!`;
			mainkan('salah');
			return;
		}
		if (atas[i] >= 10) {
			pesanPinjam = `Kolom ${NAMA_PANJANG[i]} sudah meminjam. Sekarang ${atas[i]} cukup untuk dikurangi.`;
			return;
		}
		atas[kiri] -= 1;
		atas[i] += 10;
		berubah[kiri] = true;
		berubah[i] = true;
		pesanPinjam = `1 ${NAMA_PANJANG[kiri].toLowerCase()} dipinjam → ${NAMA_PANJANG[i].toLowerCase()} bertambah 10 menjadi ${atas[i]}.`;
		mainkan('tukar');
	}

	function ulangPinjam() {
		atas = [...digitA];
		berubah = [false, false, false];
		pesanPinjam = null;
	}

	function ketik(i: number, e: Event) {
		const el = e.currentTarget as HTMLInputElement;
		const angka = el.value.replace(/\D/g, '').slice(-1);
		isian[i] = angka;
		el.value = angka;
		if (angka && i < 2) kotak[i + 1]?.focus();
	}

	function tombolKetik(i: number, e: KeyboardEvent) {
		if (e.key === 'Backspace' && !isian[i] && i > 0) kotak[i - 1]?.focus();
		if (e.key === 'Enter') kirim();
	}

	// urutan fokus: kanan → kiri (satuan dulu), jadi index kotak 0 = satuan
	function kirim() {
		if (terkunci) return;
		if (isian.every((x) => x === '')) {
			onjawab(NaN);
			return;
		}
		const nilai = isian.reduce((acc, d, i) => acc + (Number(d) || 0) * 10 ** i, 0);
		onjawab(nilai);
	}

	function tampilDigit(d: number, posisi: number, panjang: number): string {
		return posisi < panjang ? String(d) : '';
	}
</script>

<div class="flex flex-col items-center gap-3">
	<div class="kertas-buku rounded-3xl border-4 border-tinta/10 px-6 py-4 pl-14 shadow-inner sm:px-10 sm:pl-16">
		<table class="border-separate border-spacing-x-2 border-spacing-y-1 text-center">
			<thead>
				<tr>
					<th class="w-8"></th>
					{#each KOLOM as k (k)}
						<th class={['w-14 rounded-lg text-lg font-extrabold text-white sm:w-16', k === 2 ? 'bg-ratusan' : k === 1 ? 'bg-puluhan' : 'bg-satuan']}>{NAMA[k]}</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#if soal.operasi === '+'}
					<!-- baris simpanan -->
					<tr>
						<td class="text-xs font-bold text-tinta/50">simpan</td>
						{#each KOLOM as k (k)}
							<td>
								{#if k > 0}
									<button
										type="button"
										disabled={terkunci}
										class={['h-8 w-8 rounded-lg border-2 border-dashed text-lg font-extrabold', simpanan[k] ? 'border-apel bg-apel/10 text-apel' : 'border-tinta/20 text-transparent hover:border-apel/50']}
										onclick={() => {
											simpanan[k] = !simpanan[k];
											mainkan('pop');
										}}
										aria-label={`tandai simpanan di kolom ${NAMA_PANJANG[k]}`}
									>
										{#if simpanan[k]}<span in:scale>1</span>{:else}+{/if}
									</button>
								{/if}
							</td>
						{/each}
					</tr>
				{:else}
					<!-- baris angka setelah meminjam -->
					<tr>
						<td></td>
						{#each KOLOM as k (k)}
							<td class="h-7 text-xl font-extrabold text-apel">
								{#if berubah[k]}<span in:scale>{atas[k]}</span>{/if}
							</td>
						{/each}
					</tr>
				{/if}
				<tr class="text-4xl font-extrabold">
					<td></td>
					{#each KOLOM as k (k)}
						<td class="relative">
							<span class={berubah[k] ? 'text-tinta/40 line-through decoration-apel decoration-4' : ''}>{tampilDigit(digitA[k], k, panjangA)}</span>
						</td>
					{/each}
				</tr>
				<tr class="text-4xl font-extrabold">
					<td class="text-3xl">{soal.operasi === '+' ? '+' : '−'}</td>
					{#each KOLOM as k (k)}
						<td>{tampilDigit(digitB[k], k, panjangB)}</td>
					{/each}
				</tr>
				<tr>
					<td colspan="4"><div class="h-1 rounded bg-tinta"></div></td>
				</tr>
				<tr>
					<td></td>
					{#each KOLOM as k (k)}
						<td>
							<input
								bind:this={kotak[k]}
								class="kotak-angka"
								inputmode="numeric"
								maxlength="2"
								value={isian[k]}
								oninput={(e) => ketik(k, e)}
								onkeydown={(e) => tombolKetik(k, e)}
								disabled={terkunci}
								aria-label={`jawaban kolom ${NAMA_PANJANG[k]}`}
							/>
						</td>
					{/each}
				</tr>
				{#if soal.operasi === '-'}
					<tr>
						<td></td>
						{#each KOLOM as k (k)}
							<td>
								{#if k < 2}
									<button
										type="button"
										class="rounded-lg bg-langit/20 px-1.5 py-0.5 text-xs font-extrabold text-tinta hover:bg-langit/40 disabled:opacity-40"
										disabled={terkunci}
										onclick={() => pinjam(k)}
										title={`Pinjam 1 dari kolom ${NAMA_PANJANG[k + 1]}`}
									>
										↙ Pinjam
									</button>
								{/if}
							</td>
						{/each}
					</tr>
				{/if}
			</tbody>
		</table>
	</div>
	<p class="text-sm font-semibold text-tinta/60">Isi jawaban mulai dari kolom Satuan (paling kanan).</p>
	{#if pesanPinjam}
		<p class="rounded-xl bg-langit/15 px-3 py-1 text-center font-semibold">{pesanPinjam}</p>
	{/if}
	<div class="flex flex-wrap justify-center gap-3">
		<button type="button" class="tombol-hijau" onclick={kirim} disabled={terkunci}>✅ Periksa Jawaban</button>
		{#if soal.operasi === '-'}
			<button type="button" class="tombol-putih" onclick={ulangPinjam} disabled={terkunci}>↺ Ulang Pinjam</button>
		{/if}
	</div>
</div>
