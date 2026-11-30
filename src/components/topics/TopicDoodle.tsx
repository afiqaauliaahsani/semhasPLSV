import { Icon } from "../ui/Icon";

export function TopicDoodle({
  id,
  delay,
  ukuran = "sm",
}: {
  id: string;
  delay: number;
  ukuran?: "xs" | "sm" | "lg";
}) {
  const besar = ukuran === "lg";
  const kecil = ukuran === "xs";

  return (
    <div
      className={`topics-doodle relative grid shrink-0 place-items-center rounded-[1.3rem] border-2 border-[#2f2a24] bg-white shadow-[3px_3px_0_rgb(47_42_36_/_0.14)] ${
        besar
          ? "h-[88px] w-[88px] rounded-[1.6rem] sm:h-[104px] sm:w-[104px]"
          : kecil
            ? "h-14 w-14 rounded-2xl sm:h-[74px] sm:w-[74px] sm:rounded-[1.3rem]"
            : "h-[74px] w-[74px] sm:h-[84px] sm:w-[84px]"
      }`}
      style={{ animationDelay: `${delay}ms` }}
      aria-hidden="true"
    >
      <span
        className="topics-twinkle absolute -top-2 -right-2 text-[#d97706]"
        style={{ animationDelay: `${delay + 500}ms` }}
      >
        <Icon name="sparkles" size={besar ? 18 : 15} />
      </span>

      <span className={kecil ? "scale-75 sm:scale-100" : ""}>
      {id === "topik-1" ? (
        <span
          className={`font-serif leading-none font-black text-[#0f766e] italic ${
            besar ? "text-[48px] sm:text-[58px]" : "text-[38px] sm:text-[44px]"
          }`}
        >
          x
        </span>
      ) : id === "topik-2" ? (
        <span className="flex flex-col gap-1">
          <span
            className={`-rotate-6 rounded-md border border-[#2f2a24] bg-[#fef3c7] leading-none font-black text-[#92400e] ${
              besar ? "px-2 py-1 text-[14px]" : "px-1.5 py-0.5 text-[11px]"
            }`}
          >
            3x
          </span>
          <span
            className={`rotate-3 rounded-md border border-[#2f2a24] bg-[#dcfce7] leading-none font-black text-[#166534] ${
              besar ? "px-2 py-1 text-[14px]" : "px-1.5 py-0.5 text-[11px]"
            }`}
          >
            2x
          </span>
        </span>
      ) : id === "topik-3" ? (
        <span className="text-[#1d4ed8]">
          <Icon name="scale" size={besar ? 52 : 40} />
        </span>
      ) : id === "topik-4" ? (
        <span className="relative flex flex-col gap-1">
          <span className={`h-1 rounded-full bg-[#be123c]/40 ${besar ? "w-10" : "w-8"}`} />
          <span className={`h-1 rounded-full bg-[#be123c]/30 ${besar ? "w-8" : "w-6"}`} />
          <span className={`h-1 rounded-full bg-[#be123c]/20 ${besar ? "w-9" : "w-7"}`} />
          <span
            className={`absolute -right-2 -bottom-2 rounded-md border border-[#2f2a24] bg-[#ffe4ea] font-black text-[#be123c] ${
              besar ? "px-1.5 py-0.5 text-[12px]" : "px-1 text-[10px]"
            }`}
          >
            x
          </span>
        </span>
      ) : (
        <span className="relative flex flex-col items-center gap-1 text-[#6d28d9]">
          <Icon name="practice" size={besar ? 36 : 28} />
          <span
            className={`rounded-md border border-[#2f2a24] bg-[#ede9fe] font-black text-[#6d28d9] ${
              besar ? "px-2 py-0.5 text-[13px]" : "px-1.5 text-[11px]"
            }`}
          >
            3x + 2
          </span>
        </span>
      )}
      </span>
    </div>
  );
}
