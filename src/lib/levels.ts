/**
 * Aturan level: hanya satu level yang sedang dimainkan. Level berikutnya
 * terbuka setelah level sebelumnya tuntas. Level yang sudah tuntas selalu
 * bisa dibuka lagi untuk diulang.
 */

/** Indeks level yang sedang dimainkan, atau -1 jika semua sudah tuntas. */
export function levelAktifIndex(
  ids: readonly string[],
  isSelesai: (id: string) => boolean,
): number {
  return ids.findIndex((id) => !isSelesai(id));
}

export function levelTerbuka(
  ids: readonly string[],
  id: string,
  isSelesai: (id: string) => boolean,
): boolean {
  const index = ids.indexOf(id);
  if (index === -1) return false;
  const aktif = levelAktifIndex(ids, isSelesai);
  return aktif === -1 || index <= aktif || isSelesai(id);
}
