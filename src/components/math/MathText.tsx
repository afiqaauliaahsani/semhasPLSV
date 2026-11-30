import { useMemo } from "react";
import katex from "katex";

export function MathBlock({ tex, className = "" }: { tex: string; className?: string }) {
  const html = useMemo(
    () =>
      katex.renderToString(tex, {
        throwOnError: false,
        displayMode: true,
        trust: false,
        output: "htmlAndMathml",
        errorColor: "#b91c1c",
      }),
    [tex],
  );
  return (
    <div
      className={`math-display ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export function MathText({ text, className = "" }: { text: string; className?: string }) {
  const parts = useMemo(() => text.split(/(\$[^$]+\$|\*\*[^*]+\*\*)/g), [text]);
  return (
    <span className={`math-text ${className}`}>
      {parts.map((part, index) => {
        if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
          return <strong key={index}>{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith("$") && part.endsWith("$") && part.length > 2) {
          const tex = part.slice(1, -1);
          const html = katex.renderToString(tex, {
            throwOnError: false,
            displayMode: false,
            trust: false,
            output: "htmlAndMathml",
            errorColor: "#b91c1c",
          });
          return (
            <span
              key={`${index}-${tex}`}
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        }
        return <span key={index}>{part}</span>;
      })}
    </span>
  );
}
