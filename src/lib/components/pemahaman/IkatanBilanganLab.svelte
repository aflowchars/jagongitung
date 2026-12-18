<script lang="ts">
	// Ikatan Bilangan interaktif (Bagian–Bagian–Keseluruhan) & strategi "Buat Sepuluh"
	import DiagramIkatan from '#lib/components/common/DiagramIkatan.svelte';
	import IkonBenda from '#lib/components/common/IkonBenda.svelte';
	import Pemandu from '#lib/components/common/Pemandu.svelte';
	import { bisaDiseret, zonaJatuh } from '#lib/utils/dnd.svelte';
	import { acak } from '#lib/utils/matematika';
	import { mainkan } from '#lib/utils/sound';
	import { flip } from 'svelte/animate';

	type Mode = 'bagian' | 'sepuluh';
	let mode = $state<Mode>('bagian');

	// ---------- Mode Bagian–Keseluruhan ----------
	interface Penghitung {
		id: number;
		tempat: 1 | 2;
	}
	let keseluruhan = $state(9);
	let penghitung = $state<Penghitung[]>(Array.from({ length: 9 }, (_, i) => ({ id: i + 1, tempat: i < 3 ? 1 : 2 })));
	const bagian1 = $derived(penghitung.filter((p) => p.tempat === 1).length);
	const bagian2 = $derived(penghitung.filter((p) => p.tempat === 2).length);

	function aturKeseluruhan(n: number) {
		keseluruhan = Math.min(20, Math.max(2, n));
		penghitung = Array.from({ length: keseluruhan }, (_, i) => ({ id: i + 1, tempat: i < Math.floor(keseluruhan / 2) ? 1 : 2 }));
		mainkan('klik');
	}

	function pindah(id: number, ke?: 1 | 2) {
		penghitung = penghitung.map((p) => (p.id === id ? { ...p, tempat: ke ?? (p.tempat === 1 ? 2 : 1) } : p));
		mainkan('pop');
	}

	// ---------- Mode Buat Sepuluh ----------
	let a = $state(9);
	let b = $state(5);
	let pindahKeBingkai1 = $state(0);
	const bingkai1 = $derived(a + pindahKeBingkai1);
	const sisaBingkai2 = $derived(b - pindahKeBingkai1);
	const penuh = $derived(bingkai1 === 10);

	function soalSepuluhBaru() {
		a = acak(6, 9);
		b = acak(11 - a, 9);
		pindahKeBingkai1 = 0;
		mainkan('klik');
	}

	function isiBingkai() {
		if (bingkai1 >= 10 || sisaBingkai2 <= 0) return;
		pindahKeBingkai1 += 1;
		mainkan(bingkai1 + 1 === 10 ? 'bintang' : 'pop');
	}

	const pesan = $derived.by(() => {
		if (mode === 'bagian')
			return `Seret (atau ketuk) apel untuk memindahkannya. ${bagian1} + ${bagian2} = ${keseluruhan}. Keseluruhannya tetap ${keseluruhan}!`;
		if (!penuh)
			return `${a} + ${b} = ? Pindahkan apel dari bingkai kanan ke bingkai kiri sampai bingkai kiri penuh 10. Itu namanya BUAT SEPULUH!`;
		return `Bingkai kiri penuh 10! ${b} dipecah menjadi ${10 - a} dan ${b - (10 - a)}. Jadi ${a} + ${b} = 10 + ${b - (10 - a)} = ${a + b}.`;
	});
</script>

<div class="space-y-4">
	<div class="kartu p-4">
		<Pemandu nama="Bu Sari" pesan={pesan} warna="#ef476f" ekspresi={mode === 'sepuluh' && penuh ? 'kagum' : 'senang'} kecil />
	</div>

	<div class="flex flex-wrap gap-2">
		<button type="button" class={['tombol', mode === 'bagian' ? 'bg-ungu text-white' : 'bg-white']} onclick={() => (mode = 'bagian')}>
			Bagian–Keseluruhan
		</button>
		<button type="button" class={['tombol', mode === 'sepuluh' ? 'bg-ungu text-white' : 'bg-white']} onclick={() => (mode = 'sepuluh')}>
			Buat Sepuluh
		</button>
	</div>

	{#if mode === 'bagian'}
		<div class="grid gap-4 md:grid-cols-[1fr_auto]">
			<div class="kartu p-4">
				<div class="mb-3 flex items-center gap-3">
					<span class="font-bold">Keseluruhan:</span>
					<button type="button" class="tombol-putih !px-3 !py-1" onclick={() => aturKeseluruhan(keseluruhan - 1)} aria-label="kurangi">−</button>
					<span class="w-10 text-center text-3xl font-extrabold text-ungu">{keseluruhan}</span>
					<button type="button" class="tombol-putih !px-3 !py-1" onclick={() => aturKeseluruhan(keseluruhan + 1)} aria-label="tambah">+</button>
				</div>
				<div class="grid grid-cols-2 gap-3">
					{#each [1, 2] as t (t)}
						<div
							use:zonaJatuh={{ terima: (m) => m.jenis === 'penghitung', saatJatuh: (m) => pindah(Number(m.data), t as 1 | 2) }}
							class="min-h-40 rounded-3xl border-4 border-langit bg-langit/10 p-3"
						>
							<p class="mb-2 text-center font-extrabold">Bagian {t}: <span class="text-2xl">{t === 1 ? bagian1 : bagian2}</span></p>
							<div class="flex flex-wrap justify-center gap-1">
								{#each penghitung.filter((p) => p.tempat === t) as p (p.id)}
									<button
										type="button"
										animate:flip={{ duration: 250 }}
										use:bisaDiseret={{ muatan: { jenis: 'penghitung', data: p.id } }}
										onclick={() => pindah(p.id)}
										aria-label="pindahkan apel"
									>
										<IkonBenda benda="apel" ukuran={34} />
									</button>
								{/each}
							</div>
						</div>
					{/each}
				</div>
			</div>
			<div class="kartu flex flex-col items-center justify-center gap-3 p-4">
				<DiagramIkatan {keseluruhan} {bagian1} {bagian2} />
				<div class="space-y-1 text-center text-xl font-extrabold">
					<p>{bagian1} + {bagian2} = {keseluruhan}</p>
					<p>{keseluruhan} − {bagian1} = {bagian2}</p>
					<p>{keseluruhan} − {bagian2} = {bagian1}</p>
				</div>
			</div>
		</div>
	{:else}
		<div class="kartu p-4">
			<div class="mb-3 flex flex-wrap items-center justify-between gap-2">
				<p class="text-3xl font-extrabold">{a} + {b} = {penuh ? a + b : '?'}</p>
				<button type="button" class="tombol-biru" onclick={soalSepuluhBaru}>🎲 Soal Baru</button>
			</div>
			<div class="grid gap-4 md:grid-cols-2">
				{#each [1, 2] as f (f)}
					{@const isi = f === 1 ? bingkai1 : sisaBingkai2}
					<div>
						<p class="mb-1 text-center font-bold">{f === 1 ? `Bingkai Sepuluh (berisi ${bingkai1})` : `Bingkai kedua (sisa ${sisaBingkai2})`}</p>
						<div
							use:zonaJatuh={{ terima: (m) => m.jenis === 'apelSepuluh' && f === 1, saatJatuh: () => isiBingkai() }}
							class="grid grid-cols-5 gap-1.5 rounded-2xl border-4 border-kayu bg-kertas p-2"
						>
							{#each Array(10) as _, i (i)}
								<div class="flex aspect-square items-center justify-center rounded-lg border-2 border-dashed border-kayu/40 bg-white">
									{#if i < isi}
										{#if f === 2}
											<button type="button" use:bisaDiseret={{ muatan: { jenis: 'apelSepuluh' } }} onclick={isiBingkai} aria-label="pindahkan apel ke bingkai sepuluh">
												<IkonBenda benda="apel" ukuran={30} warna="#52b788" />
											</button>
										{:else}
											<IkonBenda benda="apel" ukuran={30} warna={i < a ? '#e63946' : '#52b788'} />
										{/if}
									{/if}
								</div>
							{/each}
						</div>
					</div>
				{/each}
			</div>
			{#if penuh}
				<div class="mt-4 flex flex-col items-center gap-3 rounded-2xl bg-pensil/20 p-4 md:flex-row md:justify-center">
					<div class="text-center text-xl font-extrabold">
						<p>{a} + {b}</p>
						<p>= {a} + {10 - a} + {b - (10 - a)} <span class="rounded bg-ungu px-2 text-sm text-white">Buat sepuluh dulu</span></p>
						<p>= 10 + {b - (10 - a)}</p>
						<p class="text-3xl text-daun-tua">= {a + b}</p>
					</div>
					<DiagramIkatan keseluruhan={b} bagian1={10 - a} bagian2={b - (10 - a)} />
				</div>
			{/if}
		</div>
	{/if}
</div>
