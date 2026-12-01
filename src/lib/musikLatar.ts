/**
 * Musik latar ceria yang dibuat langsung di browser, tanpa berkas audio.
 * Browser memblokir audio yang mulai sendiri, sehingga musik mulai berbunyi
 * sesudah ada sentuhan atau tombol dari siswa.
 */

/** Panjang satu langkah (seperenambelas ketukan), dalam milidetik. Sekitar 100 ketukan per menit. */
const LANGKAH_MS = 150;

/** Satu putaran lagu: empat akor, masing-masing delapan langkah. */
const PUTARAN = 32;

/** Akor I–V–vi–IV dalam C mayor. Setiap akor berisi nada bas dan empat nada arpeggio. */
const AKOR = [
  { bas: 130.81, arpeggio: [523.25, 659.25, 783.99, 659.25] }, // C: C5 E5 G5
  { bas: 98.0, arpeggio: [493.88, 587.33, 783.99, 587.33] }, // G: B4 D5 G5
  { bas: 110.0, arpeggio: [523.25, 659.25, 880.0, 659.25] }, // Am: C5 E5 A5
  { bas: 87.31, arpeggio: [523.25, 698.46, 880.0, 698.46] }, // F: C5 F5 A5
];

let konteks: AudioContext | null = null;
let timer: number | null = null;
let langkah = 0;

function mainkanNada(
  ctx: AudioContext,
  tipe: OscillatorType,
  frekuensi: number,
  waktu: number,
  durasi: number,
  volume: number,
) {
  const osilator = ctx.createOscillator();
  const gain = ctx.createGain();
  osilator.type = tipe;
  osilator.frequency.setValueAtTime(frekuensi, waktu);
  gain.gain.setValueAtTime(0.0001, waktu);
  gain.gain.exponentialRampToValueAtTime(volume, waktu + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, waktu + durasi);
  osilator.connect(gain).connect(ctx.destination);
  osilator.start(waktu);
  osilator.stop(waktu + durasi + 0.02);
}

/**
 * Mengembalikan false bila browser tidak mendukung audio.
 * Bila browser masih memblokir audio, musik tetap dijadwalkan dan mulai
 * berbunyi setelah pemanggilan berikutnya saat ada sentuhan.
 */
export function nyalakanMusik(): boolean {
  if (typeof AudioContext === "undefined") return false;
  if (!konteks) konteks = new AudioContext();
  void konteks.resume();

  if (timer === null) {
    const ctx = konteks;
    const bunyikan = () => {
      const waktu = ctx.currentTime + 0.02;
      const posisi = langkah % PUTARAN;
      const akor = AKOR[Math.floor(posisi / 8)];

      // Nada bas lembut di setiap ketukan, satu nada untuk setiap akor.
      if (posisi % 4 === 0) mainkanNada(ctx, "sine", akor.bas, waktu, 0.6, 0.12);

      // Arpeggio pelan: satu nada setiap ketukan, naik turun dalam akor.
      if (posisi % 4 === 0) {
        const nada = akor.arpeggio[(posisi / 4) % akor.arpeggio.length];
        mainkanNada(ctx, "triangle", nada, waktu, 0.4, 0.05);
      }

      langkah += 1;
    };
    bunyikan();
    timer = window.setInterval(bunyikan, LANGKAH_MS);
  }
  return true;
}

/** Menjalankan ulang konteks audio bila browser sempat menjedanya. Aman dipanggil berulang. */
export function pastikanMusikBerjalan(): void {
  if (timer !== null) void konteks?.resume();
}

export function matikanMusik(): void {
  if (timer !== null) {
    window.clearInterval(timer);
    timer = null;
  }
  void konteks?.suspend();
}
