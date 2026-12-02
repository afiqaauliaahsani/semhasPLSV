import type { PilihanAvatar } from "../../lib/avatar";

const GARIS = "#2f2a24";
const RAMBUT = "#2f2a24";
const BAWAHAN = "#1e3a5f";

/** Gambar avatar siswa. Ukuran dasar 34 x 44; ubah lewat `lebar`. */
export function AvatarGambar({ avatar, lebar = 34 }: { avatar: PilihanAvatar; lebar?: number }) {
  const { jenis, kepala, kulit, baju, kacamata } = avatar;
  const kerudung = kepala === "kerudung";
  const mataY = kerudung ? 10.5 : 9.5;

  return (
    <svg width={lebar} height={(lebar * 44) / 34} viewBox="0 0 34 44" aria-hidden="true">
      {/* Kuncir di belakang kepala */}
      {kepala === "rambut-kuncir" ? (
        <>
          <ellipse cx="26.5" cy="9" rx="3.2" ry="5" fill={RAMBUT} />
          <circle cx="24.5" cy="4.5" r="1.8" fill="#f472b6" stroke={GARIS} strokeWidth="1" />
        </>
      ) : null}

      {/* Lengan dan badan */}
      <rect x="6" y="21" width="4" height="10" rx="2" fill={kulit} stroke={GARIS} strokeWidth="1.5" />
      <rect x="24" y="21" width="4" height="10" rx="2" fill={kulit} stroke={GARIS} strokeWidth="1.5" />
      <rect x="8" y="19" width="18" height="16" rx="6" fill={baju} stroke={GARIS} strokeWidth="2" />

      {/* Bawahan: celana untuk laki-laki, rok untuk perempuan */}
      {jenis === "laki-laki" ? (
        <>
          <rect x="11" y="33" width="5" height="9" rx="2" fill={BAWAHAN} stroke={GARIS} strokeWidth="1.5" />
          <rect x="18" y="33" width="5" height="9" rx="2" fill={BAWAHAN} stroke={GARIS} strokeWidth="1.5" />
        </>
      ) : (
        <>
          <rect x="12" y="36" width="3.5" height="6.5" rx="1.5" fill={kulit} stroke={GARIS} strokeWidth="1.2" />
          <rect x="18.5" y="36" width="3.5" height="6.5" rx="1.5" fill={kulit} stroke={GARIS} strokeWidth="1.2" />
          <path d="M10 31h14l3 7H7z" fill={BAWAHAN} stroke={GARIS} strokeWidth="1.5" strokeLinejoin="round" />
        </>
      )}

      {/* Kepala */}
      {kerudung ? (
        <>
          <path
            d="M17 .8C10.8.8 7.2 5 7.2 10.4c0 4.6 1.8 7.4 3 8.6-1.2 1-2 2.2-2 4.2h17.6c0-2-.8-3.2-2-4.2 1.2-1.2 3-4 3-8.6C26.8 5 23.2.8 17 .8z"
            fill="#f1f5f9"
            stroke={GARIS}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <ellipse cx="17" cy="10.5" rx="5.4" ry="6" fill={kulit} stroke={GARIS} strokeWidth="1.2" />
        </>
      ) : (
        <circle cx="17" cy="9" r="8" fill={kulit} stroke={GARIS} strokeWidth="2" />
      )}

      {kepala === "rambut-pendek" ? <path d="M9 7c0-5 4-7 8-7s8 2 8 7c-3-2-12-2-16 0z" fill={RAMBUT} /> : null}
      {kepala === "rambut-kuncir" ? (
        <path d="M9 8.5C9 3 12.5.5 17 .5s8 2.5 8 8c-2.5-2.6-5-3.6-8-3.6S11.5 6 9 8.5z" fill={RAMBUT} />
      ) : null}
      {kepala === "topi" ? (
        <>
          <path d="M8.6 7.6C8.6 2.8 12.4.4 17 .4s8.4 2.4 8.4 7.2z" fill={baju} stroke={GARIS} strokeWidth="1.6" />
          <path d="M17 6.6h12.2a1.6 1.6 0 0 1 0 3.2H17z" fill={baju} stroke={GARIS} strokeWidth="1.4" />
        </>
      ) : null}

      {/* Wajah */}
      <circle cx="14.2" cy={mataY} r="0.95" fill={GARIS} />
      <circle cx="19.8" cy={mataY} r="0.95" fill={GARIS} />
      <path
        d={`M15.3 ${mataY + 3}q1.7 1.4 3.4 0`}
        fill="none"
        stroke={GARIS}
        strokeWidth="1"
        strokeLinecap="round"
      />
      {kacamata ? (
        <g fill="none" stroke={GARIS} strokeWidth="1.1">
          <circle cx="14.2" cy={mataY} r="2.5" />
          <circle cx="19.8" cy={mataY} r="2.5" />
          <path d={`M16.7 ${mataY}h0.6`} />
        </g>
      ) : null}
    </svg>
  );
}
