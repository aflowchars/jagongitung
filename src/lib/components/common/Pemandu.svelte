<script lang="ts">
	import { fly } from 'svelte/transition';

	interface Props {
		nama?: string;
		pesan: string;
		jenis?: 'ibu' | 'bapak';
		warna?: string;
		ekspresi?: 'senang' | 'berpikir' | 'kagum';
		kecil?: boolean;
	}

	let { nama = 'Bu Sari', pesan, jenis = 'ibu', warna = '#7b5ea7', ekspresi = 'senang', kecil = false }: Props =
		$props();

	const ukuran = $derived(kecil ? 56 : 76);
</script>

<div class="flex items-start gap-3">
	<svg width={ukuran} height={ukuran} viewBox="0 0 80 80" class="shrink-0 drop-shadow" role="img" aria-label={nama}>
		<circle cx="40" cy="40" r="38" fill="#fffaf0" stroke={warna} stroke-width="4" />
		<!-- badan -->
		<path d="M14 78 C 16 58, 64 58, 66 78 Z" fill={warna} />
		<path d="M34 60 L40 70 L46 60" fill="#ffffff" />
		<!-- kepala -->
		<circle cx="40" cy="36" r="16" fill="#e8b48f" />
		{#if jenis === 'ibu'}
			<!-- kerudung -->
			<path d="M22 38 C 20 14, 60 14, 58 38 C 60 52, 52 60, 40 60 C 28 60, 20 52, 22 38 Z" fill={warna} opacity="0.95" />
			<ellipse cx="40" cy="38" rx="13" ry="15" fill="#e8b48f" />
			<path d="M27 30 C 30 22, 50 22, 53 30 C 48 26, 32 26, 27 30 Z" fill="#ffffff" opacity="0.9" />
		{:else}
			<path d="M24 32 C 22 16, 58 16, 56 32 C 52 25, 28 25, 24 32 Z" fill="#2b1a10" />
			<rect x="34" y="56" width="12" height="5" rx="2" fill="#1d3557" />
		{/if}
		<!-- kacamata -->
		<circle cx="34" cy="38" r="4.5" fill="none" stroke="#1d3557" stroke-width="1.6" />
		<circle cx="46" cy="38" r="4.5" fill="none" stroke="#1d3557" stroke-width="1.6" />
		<line x1="38.5" y1="38" x2="41.5" y2="38" stroke="#1d3557" stroke-width="1.6" />
		<circle cx="34" cy="38" r="1.4" fill="#1d3557" />
		<circle cx="46" cy="38" r="1.4" fill="#1d3557" />
		{#if ekspresi === 'senang'}
			<path d="M34 45 Q40 51 46 45" fill="none" stroke="#8a3a2b" stroke-width="2" stroke-linecap="round" />
		{:else if ekspresi === 'kagum'}
			<ellipse cx="40" cy="47" rx="3.5" ry="4" fill="#8a3a2b" />
		{:else}
			<path d="M35 47 L45 46" fill="none" stroke="#8a3a2b" stroke-width="2" stroke-linecap="round" />
			<circle cx="58" cy="20" r="3" fill={warna} opacity="0.5" />
			<circle cx="64" cy="13" r="4.5" fill={warna} opacity="0.5" />
		{/if}
		<circle cx="29" cy="44" r="2.5" fill="#f28ca5" opacity="0.5" />
		<circle cx="51" cy="44" r="2.5" fill="#f28ca5" opacity="0.5" />
	</svg>
	<div class="relative min-w-0 flex-1">
		{#key pesan}
			<div
				in:fly={{ y: 8, duration: 250 }}
				class="relative rounded-2xl border-4 bg-white px-4 py-2.5 shadow-sm"
				style:border-color={warna}
			>
				<div class="absolute top-5 -left-3 h-4 w-4 rotate-45 border-b-4 border-l-4 bg-white" style:border-color={warna}></div>
				<p class="text-sm font-extrabold" style:color={warna}>{nama}</p>
				<p class={kecil ? 'text-base leading-snug' : 'text-lg leading-snug'}>{pesan}</p>
			</div>
		{/key}
	</div>
</div>
