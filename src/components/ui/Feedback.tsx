import type { ReactNode } from "react";
import { Icon } from "./Icon";

export function Feedback({
  tone,
  title,
  children,
}: {
  tone: "correct" | "wrong" | "info";
  title: string;
  children?: ReactNode;
}) {
  const styles = {
    correct: "border-good/30 bg-good-soft text-good",
    wrong: "border-bad/30 bg-bad-soft text-bad",
    info: "border-brand/20 bg-brand-soft text-brand-dark",
  };
  const icon = tone === "correct" ? "check" : tone === "wrong" ? "close" : "info";
  return (
    <div
      className={`animate-rise rounded-2xl border p-3.5 text-sm ${styles[tone]}`}
      role="status"
      aria-live="polite"
    >
      <div className="flex items-start gap-2">
        <span className="mt-0.5 shrink-0">
          <Icon name={icon} size={18} />
        </span>
        <div>
          <p className="font-bold">{title}</p>
          {children ? <div className="mt-0.5 leading-relaxed">{children}</div> : null}
        </div>
      </div>
    </div>
  );
}
