<script lang="ts">
	import type { NamaBenda } from '#lib/types';

	interface Props {
		benda: NamaBenda;
		ukuran?: number;
		warna?: string;
		dicoret?: boolean;
	}

	let { benda, ukuran = 36, warna, dicoret = false }: Props = $props();

	const NAMA: Record<NamaBenda, string> = {
		pensil: 'pensil',
		buku: 'buku',
		penghapus: 'penghapus',
		kue: 'kue',
		bola: 'bola',
		cone: 'cone',
		tali: 'tali lompat',
		krayon: 'krayon',
		apel: 'apel'
	};
</script>

<svg
	width={ukuran}
	height={ukuran}
	viewBox="0 0 48 48"
	role="img"
	aria-label={NAMA[benda]}
	class="block shrink-0 overflow-visible"
>
	{#if benda === 'pensil'}
		<g transform="rotate(-40 24 24)">
			<rect x="8" y="19" width="26" height="10" rx="1" fill={warna ?? '#f9c74f'} stroke="#7a4a26" stroke-width="1.5" />
			<rect x="8" y="22.5" width="26" height="3" fill="#f3b229" />
			<rect x="3" y="19" width="6" height="10" rx="2" fill="#f28ca5" stroke="#7a4a26" stroke-width="1.5" />
			<rect x="8" y="19" width="3" height="10" fill="#bfc6cf" stroke="#7a4a26" stroke-width="1" />
			<path d="M34 19 L44 24 L34 29 Z" fill="#f6d7a7" stroke="#7a4a26" stroke-width="1.5" />
			<path d="M40.5 22.3 L44 24 L40.5 25.7 Z" fill="#333" />
		</g>
	{:else if benda === 'buku'}
		<rect x="9" y="6" width="30" height="36" rx="3" fill={warna ?? '#118ab2'} stroke="#0b4f66" stroke-width="2" />
		<rect x="13" y="6" width="3" height="36" fill="#0b4f66" opacity="0.4" />
		<rect x="19" y="13" width="15" height="8" rx="2" fill="#fffaf0" />
		<path d="M21 16h11M21 18.5h8" stroke="#118ab2" stroke-width="1.3" />
		<rect x="35" y="9" width="4" height="30" fill="#fffaf0" stroke="#0b4f66" stroke-width="1" />
	{:else if benda === 'penghapus'}
		<g transform="rotate(-15 24 24)">
			<rect x="6" y="15" width="36" height="18" rx="4" fill="#fffaf0" stroke="#1d3557" stroke-width="2" />
			<rect x="6" y="15" width="16" height="18" rx="4" fill={warna ?? '#4cc9f0'} stroke="#1d3557" stroke-width="2" />
			<path d="M26 20h12M26 24h9" stroke="#f28ca5" stroke-width="2" stroke-linecap="round" />
		</g>
	{:else if benda === 'kue'}
		<circle cx="24" cy="25" r="17" fill={warna ?? '#d99a5b'} stroke="#7a4a26" stroke-width="2" />
		<circle cx="24" cy="25" r="13" fill="#e8b27a" opacity="0.6" />
		<circle cx="17" cy="20" r="2.6" fill="#5b3418" />
		<circle cx="28" cy="18" r="2.4" fill="#5b3418" />
		<circle cx="31" cy="28" r="2.6" fill="#5b3418" />
		<circle cx="20" cy="31" r="2.3" fill="#5b3418" />
		<circle cx="24" cy="25" r="1.8" fill="#5b3418" />
	{:else if benda === 'bola'}
		<circle cx="24" cy="24" r="18" fill={warna ?? '#f3722c'} stroke="#7a3410" stroke-width="2" />
		<path d="M6 24h36M24 6v36" stroke="#7a3410" stroke-width="1.8" />
		<path d="M11 11c6 5 6 21 0 26M37 11c-6 5-6 21 0 26" fill="none" stroke="#7a3410" stroke-width="1.8" />
	{:else if benda === 'cone'}
		<path d="M24 5 L36 38 H12 Z" fill={warna ?? '#f3722c'} stroke="#8a3a0b" stroke-width="2" stroke-linejoin="round" />
		<path d="M18.6 22 H29.4 L31.2 27 H16.8 Z" fill="#fffaf0" />
		<rect x="7" y="37" width="34" height="6" rx="2" fill="#c4521b" stroke="#8a3a0b" stroke-width="2" />
	{:else if benda === 'tali'}
		<path d="M10 14 C 10 46, 38 46, 38 14" fill="none" stroke={warna ?? '#7b5ea7'} stroke-width="3.5" stroke-linecap="round" />
		<rect x="6" y="4" width="8" height="13" rx="3" fill="#ef476f" stroke="#8a1c36" stroke-width="1.5" />
		<rect x="34" y="4" width="8" height="13" rx="3" fill="#ef476f" stroke="#8a1c36" stroke-width="1.5" />
	{:else if benda === 'krayon'}
		<g transform="rotate(-35 24 24)">
			<rect x="8" y="18" width="26" height="12" rx="2" fill={warna ?? '#e63946'} stroke="#7a1820" stroke-width="1.5" />
			<rect x="13" y="18" width="14" height="12" fill="#fffaf0" opacity="0.85" />
			<path d="M15 22h10M15 26h7" stroke={warna ?? '#e63946'} stroke-width="1.5" />
			<path d="M34 19 L43 24 L34 29 Z" fill={warna ?? '#e63946'} stroke="#7a1820" stroke-width="1.5" />
		</g>
	{:else if benda === 'apel'}
		<path d="M24 14 C 14 8, 5 16, 8 28 C 10 38, 18 43, 24 40 C 30 43, 38 38, 40 28 C 43 16, 34 8, 24 14 Z" fill={warna ?? '#e63946'} stroke="#8a1c22" stroke-width="2" />
		<path d="M24 14 C 24 9, 26 6, 28 4" stroke="#7a4a26" stroke-width="2.5" fill="none" stroke-linecap="round" />
		<path d="M27 9 C 31 4, 37 6, 36 9 C 33 12, 29 11, 27 9 Z" fill="#52b788" />
	{/if}
	{#if dicoret}
		<path d="M6 6 L42 42 M42 6 L6 42" stroke="#e63946" stroke-width="4.5" stroke-linecap="round" />
	{/if}
</svg>
