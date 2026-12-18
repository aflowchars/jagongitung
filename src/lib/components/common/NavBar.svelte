<script lang="ts">
	import { game, NYAWA_MAKS } from '#lib/state/game.svelte';
	import { ui } from '#lib/state/ui.svelte';
	import type { Tampilan } from '#lib/types';
	import { mainkan } from '#lib/utils/sound';

	const MENU: { id: Tampilan; label: string; ikon: string }[] = [
		{ id: 'beranda', label: 'Beranda', ikon: '🏫' },
		{ id: 'pemahaman', label: 'Zona Pemahaman', ikon: '🧮' },
		{ id: 'petualangan', label: 'Petualangan', ikon: '🗺️' },
		{ id: 'rapor', label: 'Rapor Saya', ikon: '📒' }
	];

	function pilih(id: Tampilan) {
		mainkan('klik');
		ui.buka(id);
	}
</script>

<header class="tidak-dicetak sticky top-0 z-40 border-b-4 border-kayu-tua bg-papan text-kapur shadow-md">
	<div class="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-3 py-2">
		<button type="button" class="flex items-center gap-2" onclick={() => pilih('beranda')}>
			<span class="flex h-10 w-10 items-center justify-center rounded-xl bg-pensil text-xl font-extrabold text-tinta shadow-[0_3px_0_var(--color-pensil-tua)]">+×</span>
			<span class="text-left leading-tight">
				<span class="block text-lg font-extrabold">Sekolah Pintar</span>
				<span class="block text-xs opacity-80">Matematika Kelas 3</span>
			</span>
		</button>

		<nav class="order-3 flex w-full gap-1 overflow-x-auto sm:order-none sm:w-auto sm:flex-1 sm:justify-center" aria-label="Menu utama">
			{#each MENU as m (m.id)}
				<button
					type="button"
					onclick={() => pilih(m.id)}
					aria-current={ui.tampilan === m.id ? 'page' : undefined}
					class={[
						'flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-base font-bold whitespace-nowrap transition',
						ui.tampilan === m.id ? 'bg-kapur text-papan' : 'hover:bg-white/10'
					]}
				>
					<span aria-hidden="true">{m.ikon}</span>{m.label}
				</button>
			{/each}
		</nav>

		<div class="ml-auto flex items-center gap-2 sm:ml-0">
			<div class="flex items-center gap-1 rounded-xl bg-papan-tua px-2.5 py-1 font-extrabold" title="Bintang">
				<span aria-hidden="true">⭐</span>
				<span>{game.totalBintang}</span>
			</div>
			<div class="flex items-center gap-0.5 rounded-xl bg-papan-tua px-2 py-1" title="Energi (nyawa)" aria-label={`Energi ${game.nyawa} dari ${NYAWA_MAKS}`}>
				{#each Array(NYAWA_MAKS) as _, i (i)}
					<span class={['text-base transition', i < game.nyawa ? '' : 'opacity-25 grayscale']} aria-hidden="true">❤️</span>
				{/each}
			</div>
			<button
				type="button"
				class="flex h-9 w-9 items-center justify-center rounded-xl bg-papan-tua text-lg hover:bg-black/30"
				onclick={() => game.ubahBisu()}
				aria-label={game.bisu ? 'Nyalakan suara' : 'Bisukan suara'}
				title={game.bisu ? 'Nyalakan suara' : 'Bisukan suara'}
			>
				{game.bisu ? '🔇' : '🔊'}
			</button>
		</div>
	</div>
</header>
