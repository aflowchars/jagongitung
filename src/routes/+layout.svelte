<script lang="ts">
	import '../app.css';
	import NavBar from '#lib/components/common/NavBar.svelte';
	import { game } from '#lib/state/game.svelte.ts';
	import { onMount } from 'svelte';

	let { children } = $props();

	onMount(() => {
		game.muat();
	});

	// Simpan progres otomatis ke localStorage setiap kali state berubah
	$effect(() => {
		if (!game.siap) return;
		void game.potret();
		game.simpan();
	});
</script>

<svelte:head>
	<title>Petualangan Sehari di Sekolah Pintar – Matematika Kelas 3</title>
</svelte:head>

<div class="flex min-h-screen flex-col">
	<NavBar />
	<main class="mx-auto w-full max-w-6xl flex-1 px-3 py-4 sm:px-4 sm:py-6">
		{#if game.siap}
			{@render children()}
		{:else}
			<p class="py-20 text-center text-xl font-bold text-tinta/60">Menyiapkan ruang kelas…</p>
		{/if}
	</main>
	<footer class="tidak-dicetak py-4 text-center text-sm text-tinta/50">
		Berdasarkan kurikulum Singapore Math Level 2A &amp; 2B (Unit 1–7 &amp; 10) · Dibuat dengan SvelteKit + Svelte 5
	</footer>
</div>
