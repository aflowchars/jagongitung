// =============================================================
// State global permainan (Svelte 5 Runes) + penyimpanan localStorage
// =============================================================
import type { CatatanSoal, MejaId, PosId } from '#lib/types';
import { DAFTAR_POS } from '#lib/data/questions';
import { aturBisu } from '#lib/utils/sound';

const KUNCI_SIMPAN = 'sekolah-pintar-kelas3-v1';
export const NYAWA_MAKS = 5;

type JenisAvatar = 'putri' | 'putra';

interface DataTersimpan {
	namaPemain: string;
	avatar: JenisAvatar;
	warnaBaju: string;
	nyawa: number;
	posSelesai: PosId[];
	posTerbuka: PosId[];
	catatan: Record<string, CatatanSoal>;
	bintangPerSoal: Record<string, number>;
	progresPos: Partial<Record<PosId, number>>;
	mejaDijelajahi: MejaId[];
	posisiAvatar: PosId | 'gerbang';
	bisu: boolean;
}

class StatusGame {
	namaPemain = $state('');
	avatar = $state<JenisAvatar>('putri');
	warnaBaju = $state('#4cc9f0');
	nyawa = $state(NYAWA_MAKS);
	posSelesai = $state<PosId[]>([]);
	posTerbuka = $state<PosId[]>(['kelas']);
	catatan = $state<Record<string, CatatanSoal>>({});
	bintangPerSoal = $state<Record<string, number>>({});
	progresPos = $state<Partial<Record<PosId, number>>>({});
	mejaDijelajahi = $state<MejaId[]>([]);
	posisiAvatar = $state<PosId | 'gerbang'>('gerbang');
	bisu = $state(false);
	/** true setelah data dari localStorage dimuat */
	siap = $state(false);

	totalBintang = $derived(Object.values(this.bintangPerSoal).reduce((a, b) => a + b, 0));
	bintangMaks = $derived(DAFTAR_POS.reduce((a, p) => a + p.soal.length * 3, 0));
	jumlahDijawab = $derived(Object.keys(this.catatan).length);
	semuaSelesai = $derived(this.posSelesai.length === DAFTAR_POS.length);

	muat() {
		if (typeof localStorage === 'undefined') return;
		try {
			const mentah = localStorage.getItem(KUNCI_SIMPAN);
			if (mentah) {
				const d = JSON.parse(mentah) as Partial<DataTersimpan>;
				this.namaPemain = d.namaPemain ?? '';
				this.avatar = d.avatar ?? 'putri';
				this.warnaBaju = d.warnaBaju ?? '#4cc9f0';
				this.nyawa = typeof d.nyawa === 'number' ? d.nyawa : NYAWA_MAKS;
				this.posSelesai = d.posSelesai ?? [];
				this.posTerbuka = d.posTerbuka?.length ? d.posTerbuka : ['kelas'];
				this.catatan = d.catatan ?? {};
				this.bintangPerSoal = d.bintangPerSoal ?? {};
				this.progresPos = d.progresPos ?? {};
				this.mejaDijelajahi = d.mejaDijelajahi ?? [];
				this.posisiAvatar = d.posisiAvatar ?? 'gerbang';
				this.bisu = d.bisu ?? false;
			}
		} catch {
			// data rusak: mulai dari awal
		}
		aturBisu(this.bisu);
		this.siap = true;
	}

	/** Data mentah untuk disimpan (dibaca oleh $effect agar tersimpan otomatis) */
	potret(): DataTersimpan {
		return {
			namaPemain: this.namaPemain,
			avatar: this.avatar,
			warnaBaju: this.warnaBaju,
			nyawa: this.nyawa,
			posSelesai: $state.snapshot(this.posSelesai),
			posTerbuka: $state.snapshot(this.posTerbuka),
			catatan: $state.snapshot(this.catatan),
			bintangPerSoal: $state.snapshot(this.bintangPerSoal),
			progresPos: $state.snapshot(this.progresPos),
			mejaDijelajahi: $state.snapshot(this.mejaDijelajahi),
			posisiAvatar: this.posisiAvatar,
			bisu: this.bisu
		};
	}

	simpan() {
		if (!this.siap || typeof localStorage === 'undefined') return;
		try {
			localStorage.setItem(KUNCI_SIMPAN, JSON.stringify(this.potret()));
		} catch {
			// penyimpanan penuh / diblokir – abaikan
		}
	}

	ubahBisu() {
		this.bisu = !this.bisu;
		aturBisu(this.bisu);
	}

	catatHasil(c: CatatanSoal, bintang: number) {
		this.catatan[c.idSoal] = c;
		const lama = this.bintangPerSoal[c.idSoal] ?? 0;
		if (bintang > lama) this.bintangPerSoal[c.idSoal] = bintang;
	}

	kurangiNyawa() {
		this.nyawa = Math.max(0, this.nyawa - 1);
	}

	isiNyawa() {
		this.nyawa = NYAWA_MAKS;
	}

	aturProgres(pos: PosId, indeks: number) {
		this.progresPos[pos] = indeks;
	}

	selesaikanPos(id: PosId) {
		if (!this.posSelesai.includes(id)) this.posSelesai.push(id);
		const urutan = DAFTAR_POS.findIndex((p) => p.id === id);
		const berikut = DAFTAR_POS[urutan + 1];
		if (berikut && !this.posTerbuka.includes(berikut.id)) this.posTerbuka.push(berikut.id);
		this.progresPos[id] = 0;
	}

	tandaiMeja(meja: MejaId) {
		if (!this.mejaDijelajahi.includes(meja)) this.mejaDijelajahi.push(meja);
	}

	ulangDariAwal() {
		const nama = this.namaPemain;
		const avatar = this.avatar;
		const warna = this.warnaBaju;
		const bisu = this.bisu;
		this.nyawa = NYAWA_MAKS;
		this.posSelesai = [];
		this.posTerbuka = ['kelas'];
		this.catatan = {};
		this.bintangPerSoal = {};
		this.progresPos = {};
		this.mejaDijelajahi = [];
		this.posisiAvatar = 'gerbang';
		this.namaPemain = nama;
		this.avatar = avatar;
		this.warnaBaju = warna;
		this.bisu = bisu;
	}
}

export const game = new StatusGame();
