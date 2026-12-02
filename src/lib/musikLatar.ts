/**
 * Musik latar ceria yang dibuat langsung di browser, tanpa berkas audio.
 * Suaranya lembut: bantalan akor pelan, bas ringan, dan melodi sederhana
 * yang berulang. Browser memblokir audio yang mulai sendiri, sehingga musik
 * mulai berbunyi sesudah ada sentuhan atau tombol dari siswa.
 */

/** Panjang satu langkah (seperenambelas ketukan), dalam milidetik. Sekitar 110 ketukan per menit. */
const LANGKAH_MS = 136;

/** Satu putaran lagu: empat akor, masing-masing delapan langkah (dua ketukan). */
const PUTARAN = 32;

/** Progresi C – G – Am – F dalam C mayor: akor, nada bas, dan melodi per akor. */
const AKOR = [
  { nada: [261.63, 329.63, 392.0], bas: 130.81, melodi: [659.25, 783.99, 1046.5, 783.99] }, // C
  { nada: [293.66, 392.0, 493.88], bas: 98.0, melodi: [587.33, 783.99, 987.77, 783.99] }, // G
  { nada: [261.63, 329.63, 440.0], bas: 110.0, melodi: [880.0, 1046.5, 880.0, 659.25] }, // Am
  { nada: [261.63, 349.23, 440.0], bas: 87.31, melodi: [698.46, 880.0, 1046.5, 880.0] }, // F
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
  gain.gain.exponentialRampToValueAtTime(volume, waktu + 0.06);
  gain.gain.exponentialRampToValueAtTime(0.0001, waktu + durasi);
  osilator.connect(gain).connect(ctx.destination);
  osilator.start(waktu);
  osilator.stop(waktu + durasi + 0.05);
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
      const dalamAkor = posisi % 8;
      const detikAkor = (8 * LANGKAH_MS) / 1000;

      // Bantalan akor pelan di awal setiap akor agar iringannya terasa penuh.
      if (dalamAkor === 0) {
        for (const frekuensi of akor.nada) {
          mainkanNada(ctx, "sine", frekuensi, waktu, detikAkor + 0.3, 0.025);
        }
      }

      // Bas lembut di ketukan pertama dan ketiga.
      if (dalamAkor === 0 || dalamAkor === 4) {
        mainkanNada(ctx, "triangle", akor.bas, waktu, 0.5, 0.1);
      }

      // Melodi sederhana di setiap ketukan (setiap dua langkah), lembut dan jelas.
      if (dalamAkor % 2 === 0) {
        const nada = akor.melodi[dalamAkor / 2];
        mainkanNada(ctx, "triangle", nada, waktu, 0.35, 0.06);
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
