/**
 * Musik latar daftar topik: berkas mp3 yang diputar berulang.
 * Browser memblokir audio yang mulai sendiri, sehingga jika diblokir,
 * musik dilanjutkan pada sentuhan pertama lewat pastikanMusikBerjalan.
 */

import { assetUrl } from "./format";

const SUMBER = assetUrl("media/musik-latar.mp3");
const VOLUME = 0.35;

let audio: HTMLAudioElement | null = null;
let diminta = false;

function ambilAudio(): HTMLAudioElement {
  if (!audio) {
    audio = new Audio(SUMBER);
    audio.loop = true;
    audio.volume = VOLUME;
  }
  return audio;
}

/** Memutar audio; bila browser memblokir, pemutaran dicoba lagi pada sentuhan berikutnya. */
function putar(elemen: HTMLAudioElement) {
  try {
    const janji = elemen.play();
    if (janji) janji.catch(() => undefined);
  } catch {
    // Pemutaran tidak tersedia di lingkungan ini.
  }
}

/**
 * Mengembalikan false bila browser tidak mendukung audio.
 * Bila browser masih memblokir pemutaran, musik akan mulai setelah sentuhan berikutnya.
 */
export function nyalakanMusik(): boolean {
  if (typeof Audio === "undefined") return false;
  diminta = true;
  putar(ambilAudio());
  return true;
}

/** Melanjutkan musik bila sudah diminta tetapi belum berbunyi. Aman dipanggil berulang. */
export function pastikanMusikBerjalan(): void {
  if (diminta && audio && audio.paused) putar(audio);
}

export function matikanMusik(): void {
  diminta = false;
  audio?.pause();
}
