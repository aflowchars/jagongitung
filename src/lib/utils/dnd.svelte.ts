// =============================================================
// Sistem Drag-and-Drop berbasis Pointer Events
// Bekerja di desktop (mouse) DAN layar sentuh (tablet/HP).
//
// Pemakaian:
//   <div use:bisaDiseret={{ muatan: { jenis: 'satuan' } }}>…</div>
//   <div use:zonaJatuh={{ terima: (m) => m.jenis === 'satuan', saatJatuh: (m) => … }}>…</div>
// =============================================================
import type { Action } from 'svelte/action';

export interface MuatanSeret {
	jenis: string;
	data?: unknown;
}

export interface OpsiSeret {
	muatan: MuatanSeret;
	nonaktif?: boolean;
	saatMulai?: () => void;
	saatSelesai?: (berhasil: boolean) => void;
}

export interface OpsiZona {
	terima?: (muatan: MuatanSeret) => boolean;
	saatJatuh: (muatan: MuatanSeret, posisi: { x: number; y: number }) => void;
	nonaktif?: boolean;
}

interface Zona extends OpsiZona {
	node: HTMLElement;
}

const daftarZona = new Map<string, Zona>();
let penghitungZona = 0;

/** Status seret global (reaktif) – bisa dipakai komponen untuk menyorot zona */
export const statusSeret = $state<{ aktif: boolean; muatan: MuatanSeret | null }>({
	aktif: false,
	muatan: null
});

const AMBANG_SERET = 6; // piksel sebelum dianggap menyeret (agar klik/ketuk tetap bisa)
const TEPI_GULIR = 70;

function cariZona(x: number, y: number, muatan: MuatanSeret): string | null {
	const elemen = document.elementsFromPoint(x, y);
	for (const el of elemen) {
		const kandidat = (el as HTMLElement).closest?.('[data-zona]') as HTMLElement | null;
		if (!kandidat) continue;
		const id = kandidat.dataset.zona;
		if (!id) continue;
		const zona = daftarZona.get(id);
		if (!zona || zona.nonaktif) continue;
		if (zona.terima && !zona.terima(muatan)) continue;
		return id;
	}
	return null;
}

function setSorot(id: string | null, nyala: boolean) {
	if (!id) return;
	const zona = daftarZona.get(id);
	if (zona) zona.node.dataset.over = nyala ? 'true' : 'false';
}

/** Action: membuat elemen bisa diseret */
export const bisaDiseret: Action<HTMLElement, OpsiSeret> = (node, opsiAwal) => {
	let opsi = opsiAwal;
	let idPointer: number | null = null;
	let mulaiX = 0;
	let mulaiY = 0;
	let geserX = 0;
	let geserY = 0;
	let menyeret = false;
	let bayangan: HTMLElement | null = null;
	let zonaAktif: string | null = null;
	let abaikanKlik = false;

	node.classList.add('bisa-diseret');

	function lepasPendengar() {
		window.removeEventListener('pointermove', saatGerak);
		window.removeEventListener('pointerup', saatLepas);
		window.removeEventListener('pointercancel', saatBatal);
	}

	function saatTekan(e: PointerEvent) {
		if (opsi.nonaktif) return;
		if (e.pointerType === 'mouse' && e.button !== 0) return;
		// cegah seleksi teks saat menyeret dengan mouse (klik tetap berfungsi)
		if (e.pointerType === 'mouse') e.preventDefault();
		idPointer = e.pointerId;
		mulaiX = e.clientX;
		mulaiY = e.clientY;
		const kotak = node.getBoundingClientRect();
		geserX = e.clientX - kotak.left;
		geserY = e.clientY - kotak.top;
		window.addEventListener('pointermove', saatGerak, { passive: false });
		window.addEventListener('pointerup', saatLepas);
		window.addEventListener('pointercancel', saatBatal);
	}

	function mulaiSeret() {
		menyeret = true;
		const kotak = node.getBoundingClientRect();
		bayangan = node.cloneNode(true) as HTMLElement;
		bayangan.classList.add('dnd-ghost');
		bayangan.removeAttribute('data-zona');
		bayangan.style.width = `${kotak.width}px`;
		bayangan.style.height = `${kotak.height}px`;
		bayangan.style.left = `${kotak.left}px`;
		bayangan.style.top = `${kotak.top}px`;
		bayangan.style.margin = '0';
		document.body.appendChild(bayangan);
		node.style.opacity = '0.35';
		statusSeret.aktif = true;
		statusSeret.muatan = opsi.muatan;
		document.body.classList.add('sedang-menyeret');
		opsi.saatMulai?.();
	}

	function saatGerak(e: PointerEvent) {
		if (e.pointerId !== idPointer) return;
		if (!menyeret) {
			if (Math.hypot(e.clientX - mulaiX, e.clientY - mulaiY) < AMBANG_SERET) return;
			mulaiSeret();
		}
		e.preventDefault();
		if (bayangan) {
			bayangan.style.left = `${e.clientX - geserX}px`;
			bayangan.style.top = `${e.clientY - geserY}px`;
		}
		// gulir otomatis bila mendekati tepi layar
		if (e.clientY < TEPI_GULIR) window.scrollBy(0, -14);
		else if (e.clientY > window.innerHeight - TEPI_GULIR) window.scrollBy(0, 14);

		const zonaBaru = cariZona(e.clientX, e.clientY, opsi.muatan);
		if (zonaBaru !== zonaAktif) {
			setSorot(zonaAktif, false);
			setSorot(zonaBaru, true);
			zonaAktif = zonaBaru;
		}
	}

	function bersihkan() {
		lepasPendengar();
		setSorot(zonaAktif, false);
		zonaAktif = null;
		bayangan?.remove();
		bayangan = null;
		node.style.opacity = '';
		idPointer = null;
		document.body.classList.remove('sedang-menyeret');
		statusSeret.aktif = false;
		statusSeret.muatan = null;
	}

	function saatLepas(e: PointerEvent) {
		if (e.pointerId !== idPointer) return;
		if (!menyeret) {
			bersihkan();
			return;
		}
		menyeret = false;
		abaikanKlik = true;
		setTimeout(() => (abaikanKlik = false), 50);
		const id = cariZona(e.clientX, e.clientY, opsi.muatan);
		const muatan = opsi.muatan;
		bersihkan();
		let berhasil = false;
		if (id) {
			const zona = daftarZona.get(id);
			if (zona) {
				zona.saatJatuh(muatan, { x: e.clientX, y: e.clientY });
				berhasil = true;
			}
		}
		opsi.saatSelesai?.(berhasil);
	}

	function saatBatal(e: PointerEvent) {
		if (e.pointerId !== idPointer) return;
		const tadiMenyeret = menyeret;
		menyeret = false;
		bersihkan();
		if (tadiMenyeret) opsi.saatSelesai?.(false);
	}

	// Cegah "klik" palsu setelah menyeret
	function saatKlik(e: MouseEvent) {
		if (abaikanKlik) {
			e.stopImmediatePropagation();
			e.preventDefault();
			abaikanKlik = false;
		}
	}

	function cegahSentuhBawaan(e: TouchEvent) {
		if (menyeret) e.preventDefault();
	}

	node.addEventListener('pointerdown', saatTekan);
	node.addEventListener('click', saatKlik, true);
	node.addEventListener('touchmove', cegahSentuhBawaan, { passive: false });
	node.addEventListener('dragstart', (e) => e.preventDefault());

	return {
		update(opsiBaru: OpsiSeret) {
			opsi = opsiBaru;
		},
		destroy() {
			node.removeEventListener('pointerdown', saatTekan);
			node.removeEventListener('click', saatKlik, true);
			node.removeEventListener('touchmove', cegahSentuhBawaan);
			if (menyeret || idPointer !== null) bersihkan();
		}
	};
};

/** Action: menjadikan elemen sebagai zona tempat menjatuhkan benda */
export const zonaJatuh: Action<HTMLElement, OpsiZona> = (node, opsi) => {
	const id = `zona-${++penghitungZona}`;
	node.dataset.zona = id;
	node.dataset.over = 'false';
	node.classList.add('zona-jatuh');
	daftarZona.set(id, { ...opsi, node });
	return {
		update(opsiBaru: OpsiZona) {
			daftarZona.set(id, { ...opsiBaru, node });
		},
		destroy() {
			daftarZona.delete(id);
		}
	};
};
