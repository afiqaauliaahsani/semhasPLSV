/**
 * Musik latar tegang yang dibuat langsung di browser, tanpa berkas audio.
 * Hanya berjalan setelah siswa menekan tombol, karena browser memblokir audio
 * yang mulai sendiri.
 */

/** Panjang satu ketukan 16, dalam milidetik. Sekitar 100 ketukan per menit. */
const LANGKAH_MS = 150;

/** Panjang satu putaran irama, dalam langkah. */
const PUTARAN = 64;

/** Dasar drone turun setengah nada setiap blok, dari A ke F#. */
const DRONE = [55, 51.91, 49, 46.25];

/** Nada tegang sebagai aksen: tritone dan nada chromatic, dalam Hz. */
const AKSEN = [622.25, 466.16, 587.33, 415.3];

let konteks: AudioContext | null = null;
let derau: AudioBuffer | null = null;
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
  gain.gain.setValueAtTime(volume, waktu);
  gain.gain.exponentialRampToValueAtTime(0.0001, waktu + durasi);
  osilator.connect(gain).connect(ctx.destination);
  osilator.start(waktu);
  osilator.stop(waktu + durasi);
}

/** Detak jantung yang rendah dan berat. */
function mainkanDetak(ctx: AudioContext, waktu: number) {
  const osilator = ctx.createOscillator();
  const gain = ctx.createGain();
  osilator.frequency.setValueAtTime(120, waktu);
  osilator.frequency.exponentialRampToValueAtTime(35, waktu + 0.15);
  gain.gain.setValueAtTime(0.6, waktu);
  gain.gain.exponentialRampToValueAtTime(0.0001, waktu + 0.2);
  osilator.connect(gain).connect(ctx.destination);
  osilator.start(waktu);
  osilator.stop(waktu + 0.21);
}

function mainkanDerau(
  ctx: AudioContext,
  buffer: AudioBuffer,
  waktu: number,
  frekuensi: number,
  volume: number,
  durasi: number,
) {
  const sumber = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  sumber.buffer = buffer;
  filter.type = "bandpass";
  filter.frequency.value = frekuensi;
  gain.gain.setValueAtTime(volume, waktu);
  gain.gain.exponentialRampToValueAtTime(0.0001, waktu + durasi);
  sumber.connect(filter).connect(gain).connect(ctx.destination);
  sumber.start(waktu);
  sumber.stop(waktu + durasi + 0.02);
}

function buatDerau(ctx: AudioContext): AudioBuffer {
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.2), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

/** Mengembalikan false bila browser tidak mendukung audio. */
export function nyalakanMusik(): boolean {
  if (typeof AudioContext === "undefined") return false;
  if (!konteks) konteks = new AudioContext();
  void konteks.resume();

  if (timer === null) {
    const ctx = konteks;
    derau ??= buatDerau(ctx);
    const buffer = derau;
    const bunyikan = () => {
      const waktu = ctx.currentTime + 0.02;
      const posisi = langkah % PUTARAN;
      const blok = Math.floor(posisi / 16);
      const dasar = DRONE[blok];

      // Drone rendah yang terus menggantung di bawah semuanya.
      if (posisi % 16 === 0) mainkanNada(ctx, "sawtooth", dasar, waktu, 2.4, 0.045);

      // Tremolo dua nada yang berdekatan, seperti langkah yang mengendap.
      if (posisi % 2 === 0) {
        const nada = posisi % 4 === 0 ? dasar * 4 : dasar * 4 * Math.pow(2, 1 / 12);
        mainkanNada(ctx, "square", nada, waktu, 0.08, 0.018);
      }

      // Detak ganda seperti jantung yang berdebar.
      if (posisi % 8 === 0 || posisi % 8 === 2) mainkanDetak(ctx, waktu);

      // Aksen tritone yang muncul sesekali, lalu diam.
      if (posisi % 8 === 6) {
        mainkanNada(ctx, "square", AKSEN[(posisi >> 3) % AKSEN.length], waktu, 0.35, 0.05);
      }

      // Desis tegang menjelang putaran berikutnya.
      if (posisi >= PUTARAN - 4) {
        mainkanDerau(ctx, buffer, waktu, 2500 + (posisi - (PUTARAN - 4)) * 800, 0.08, 0.14);
      }

      langkah += 1;
    };
    bunyikan();
    timer = window.setInterval(bunyikan, LANGKAH_MS);
  }
  return true;
}

export function matikanMusik(): void {
  if (timer !== null) {
    window.clearInterval(timer);
    timer = null;
  }
  void konteks?.suspend();
}
