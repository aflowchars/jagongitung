// =============================================================
// State tampilan / navigasi (Svelte 5 Runes)
// =============================================================
import type { MejaId, PosId, Tampilan } from '#lib/types';

class StatusUI {
	tampilan = $state<Tampilan>('beranda');
	mejaAktif = $state<MejaId>('penjumlahan');
	/** Pos yang sedang dimainkan (null = sedang di peta) */
	posAktif = $state<PosId | null>(null);

	buka(t: Tampilan) {
		this.tampilan = t;
		if (t !== 'petualangan') this.posAktif = null;
		if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
	}

	bukaMeja(meja: MejaId) {
		this.mejaAktif = meja;
		this.buka('pemahaman');
	}
}

export const ui = new StatusUI();
