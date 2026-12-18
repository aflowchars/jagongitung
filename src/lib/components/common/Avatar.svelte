<script lang="ts">
	interface Props {
		jenis?: 'putri' | 'putra';
		/** warna tas sekolah */
		warnaTas?: string;
		berjalan?: boolean;
		menghadap?: 'kiri' | 'kanan';
		ukuran?: number;
		melompat?: boolean;
	}

	let {
		jenis = 'putri',
		warnaTas = '#4cc9f0',
		berjalan = false,
		menghadap = 'kanan',
		ukuran = 64,
		melompat = false
	}: Props = $props();
</script>

<!-- Siswa SD berseragam merah-putih -->
<svg
	width={ukuran}
	height={ukuran * 1.3}
	viewBox="0 0 60 78"
	class="avatar block overflow-visible"
	class:berjalan
	class:melompat
	style:transform={menghadap === 'kiri' ? 'scaleX(-1)' : undefined}
	role="img"
	aria-label={jenis === 'putri' ? 'siswi' : 'siswa'}
>
	<ellipse cx="30" cy="76" rx="16" ry="2.5" fill="rgb(0 0 0 / 0.18)" />
	<g class="tubuh">
		<!-- kaki -->
		<g class="kaki-kiri">
			<rect x="22" y="56" width="6" height="15" rx="3" fill="#f2c29b" />
			<rect x="20" y="68" width="9" height="5" rx="2.5" fill="#1d3557" />
		</g>
		<g class="kaki-kanan">
			<rect x="32" y="56" width="6" height="15" rx="3" fill="#f2c29b" />
			<rect x="31" y="68" width="9" height="5" rx="2.5" fill="#1d3557" />
		</g>
		<!-- tas -->
		<rect x="8" y="34" width="12" height="18" rx="4" fill={warnaTas} stroke="rgb(0 0 0 / 0.25)" stroke-width="1" />
		<!-- rok / celana merah -->
		{#if jenis === 'putri'}
			<path d="M18 50 H42 L46 62 H14 Z" fill="#d62828" />
		{:else}
			<rect x="19" y="50" width="22" height="10" rx="2" fill="#d62828" />
			<rect x="29.5" y="54" width="1" height="6" fill="#9b1d1d" />
		{/if}
		<!-- baju putih -->
		<rect x="18" y="32" width="24" height="20" rx="6" fill="#ffffff" stroke="#d6dbe3" stroke-width="1" />
		<path d="M26 32 L30 38 L34 32" fill="none" stroke="#d6dbe3" stroke-width="1.5" />
		<rect x="35" y="38" width="4" height="4" rx="1" fill="#d62828" opacity="0.8" />
		<!-- tangan -->
		<g class="tangan-kanan">
			<rect x="40" y="34" width="6" height="15" rx="3" fill="#f2c29b" />
		</g>
		<rect x="16" y="34" width="5" height="10" rx="2.5" fill="#ffffff" stroke="#d6dbe3" stroke-width="1" />
		<!-- kepala -->
		<circle cx="30" cy="20" r="12" fill="#f2c29b" />
		{#if jenis === 'putri'}
			<path d="M17 20 C 16 6, 44 4, 43 19 C 40 12, 24 11, 17 20 Z" fill="#3b2314" />
			<path d="M42 14 C 50 16, 50 30, 44 32 C 46 26, 45 20, 42 17 Z" fill="#3b2314" />
			<circle cx="43" cy="14" r="2.5" fill="#ef476f" />
		{:else}
			<path d="M18 18 C 17 6, 43 5, 42 18 C 38 12, 22 12, 18 18 Z" fill="#2b1a10" />
		{/if}
		<circle cx="26" cy="21" r="1.6" fill="#1d3557" />
		<circle cx="35" cy="21" r="1.6" fill="#1d3557" />
		<circle cx="23.5" cy="25" r="2" fill="#f28ca5" opacity="0.6" />
		<circle cx="37.5" cy="25" r="2" fill="#f28ca5" opacity="0.6" />
		<path d="M27 26 Q30.5 29 34 26" fill="none" stroke="#8a3a2b" stroke-width="1.5" stroke-linecap="round" />
	</g>
</svg>

<style>
	.avatar .kaki-kiri,
	.avatar .kaki-kanan,
	.avatar .tangan-kanan {
		transform-box: fill-box;
		transform-origin: top center;
	}
	.avatar.berjalan .kaki-kiri {
		animation: ayun 0.36s ease-in-out infinite alternate;
	}
	.avatar.berjalan .kaki-kanan {
		animation: ayun 0.36s ease-in-out infinite alternate-reverse;
	}
	.avatar.berjalan .tangan-kanan {
		animation: ayun 0.36s ease-in-out infinite alternate-reverse;
	}
	.avatar.berjalan .tubuh {
		animation: goyang-badan 0.36s ease-in-out infinite alternate;
	}
	.avatar.melompat .tubuh {
		animation: lompat 0.6s ease-in-out infinite;
	}
	@keyframes ayun {
		from {
			transform: rotate(-22deg);
		}
		to {
			transform: rotate(22deg);
		}
	}
	@keyframes goyang-badan {
		from {
			transform: translateY(0);
		}
		to {
			transform: translateY(-2px);
		}
	}
	@keyframes lompat {
		0%,
		100% {
			transform: translateY(0);
		}
		50% {
			transform: translateY(-8px);
		}
	}
</style>
