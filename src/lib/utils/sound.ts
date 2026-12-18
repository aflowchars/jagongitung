// =============================================================
// Efek suara ringan memakai Web Audio API (tanpa file audio)
// =============================================================

export type JenisSuara =
	| 'benar'
	| 'salah'
	| 'pop'
	| 'ambil'
	| 'langkah'
	| 'bintang'
	| 'buka'
	| 'menang'
	| 'tukar'
	| 'klik';

let konteks: AudioContext | null = null;
let bisu = false;

export function aturBisu(nilai: boolean) {
	bisu = nilai;
}

function ambilKonteks(): AudioContext | null {
	if (typeof window === 'undefined') return null;
	if (!konteks) {
		const Ctor =
			window.AudioContext ??
			(window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
		if (!Ctor) return null;
		konteks = new Ctor();
	}
	if (konteks.state === 'suspended') void konteks.resume();
	return konteks;
}

function nada(
	frek: number,
	mulai: number,
	durasi: number,
	tipe: OscillatorType = 'sine',
	volume = 0.18,
	frekAkhir?: number
) {
	const ctx = ambilKonteks();
	if (!ctx) return;
	const t0 = ctx.currentTime + mulai;
	const osc = ctx.createOscillator();
	const gain = ctx.createGain();
	osc.type = tipe;
	osc.frequency.setValueAtTime(frek, t0);
	if (frekAkhir) osc.frequency.exponentialRampToValueAtTime(frekAkhir, t0 + durasi);
	gain.gain.setValueAtTime(0.0001, t0);
	gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.015);
	gain.gain.exponentialRampToValueAtTime(0.0001, t0 + durasi);
	osc.connect(gain).connect(ctx.destination);
	osc.start(t0);
	osc.stop(t0 + durasi + 0.05);
}

export function mainkan(jenis: JenisSuara) {
	if (bisu) return;
	try {
		switch (jenis) {
			case 'benar':
				nada(523.25, 0, 0.14, 'triangle');
				nada(659.25, 0.1, 0.14, 'triangle');
				nada(783.99, 0.2, 0.25, 'triangle');
				break;
			case 'salah':
				nada(330, 0, 0.18, 'sine', 0.14, 260);
				nada(262, 0.16, 0.25, 'sine', 0.12, 220);
				break;
			case 'pop':
				nada(600, 0, 0.08, 'sine', 0.16, 900);
				break;
			case 'ambil':
				nada(420, 0, 0.06, 'triangle', 0.1, 520);
				break;
			case 'langkah':
				nada(180, 0, 0.05, 'square', 0.04);
				break;
			case 'bintang':
				nada(880, 0, 0.1, 'triangle', 0.12);
				nada(1174.66, 0.08, 0.18, 'triangle', 0.12);
				break;
			case 'buka':
				nada(392, 0, 0.12, 'square', 0.06);
				nada(523.25, 0.1, 0.12, 'square', 0.06);
				nada(659.25, 0.2, 0.12, 'square', 0.06);
				nada(1046.5, 0.3, 0.3, 'triangle', 0.12);
				break;
			case 'menang':
				[523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].forEach((f, i) =>
					nada(f, i * 0.12, 0.2, 'triangle', 0.14)
				);
				break;
			case 'tukar':
				nada(300, 0, 0.25, 'sine', 0.14, 900);
				break;
			case 'klik':
				nada(700, 0, 0.03, 'square', 0.03);
				break;
		}
	} catch {
		// Abaikan bila audio tidak tersedia
	}
}
