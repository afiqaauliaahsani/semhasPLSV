import type { Eksplorasi } from "../../content/types";
import { GarisPasangan } from "./GarisPasangan";
import { KartuPersamaan } from "./KartuPersamaan";
import { LabelBagian } from "./LabelBagian";
import { Pasangkan } from "./Pasangkan";
import { PeriksaKeseimbangan } from "./PeriksaKeseimbangan";
import { RakitModel } from "./RakitModel";
import { Timbangan } from "./Timbangan";

export function ActivitySwitch({ eksplorasi }: { eksplorasi: Eksplorasi }) {
  switch (eksplorasi.tipe) {
    case "periksaKeseimbangan":
      return <PeriksaKeseimbangan data={eksplorasi} />;
    case "kartuPersamaan":
      return <KartuPersamaan data={eksplorasi} />;
    case "labelBagian":
      return <LabelBagian data={eksplorasi} />;
    case "pasangkan":
      return <Pasangkan data={eksplorasi} />;
    case "rakitModel":
      return <RakitModel data={eksplorasi} />;
    case "timbangan":
      return <Timbangan data={eksplorasi} />;
    case "garisPasangan":
      return <GarisPasangan data={eksplorasi} />;
    default:
      return null;
  }
}
