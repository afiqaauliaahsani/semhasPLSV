import type { MouseEvent } from "react";

export function scrollToSection(
  id: string,
  { smooth = true }: { smooth?: boolean } = {},
): void {
  const target = document.getElementById(id);
  if (!target) return;

  const reduceMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  target.scrollIntoView?.({
    behavior: smooth && !reduceMotion ? "smooth" : "auto",
    block: "start",
  });

  if (target instanceof HTMLElement) {
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  }
}

export function handleSectionLink(
  event: MouseEvent<HTMLAnchorElement>,
  id: string,
  options?: { smooth?: boolean },
): void {
  event.preventDefault();
  scrollToSection(id, options);
}
