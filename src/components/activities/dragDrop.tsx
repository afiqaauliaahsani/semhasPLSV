import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Icon } from "../ui/Icon";

export interface DragItem {
  id: string;
  label: string;
}

interface DragState {
  selected: DragItem | null;
  dragging: DragItem | null;
  ghost: { x: number; y: number } | null;
  overId: string | null;
}

export interface DragController extends DragState {
  beginDrag: (item: DragItem) => (event: ReactPointerEvent<HTMLElement>) => void;
  selectItem: (item: DragItem) => void;
  clearSelection: () => void;
  dropOnTarget: (targetId: string) => void;
}

/**
 * Satu pengendali drag untuk sebuah aktivitas.
 * Mendukung seret (mouse/sentuh), pilih-lalu-ketuk tujuan, dan keyboard.
 */
/** Jarak dari tepi layar (px) tempat halaman ikut bergulir saat kartu diseret. */
const ZONA_GULIR = 96;
const KECEPATAN_GULIR = 14;

/**
 * Di layar sentuh, kartu yang diseret sering berada dekat tepi bawah atau atas.
 * Halaman digulir otomatis agar tempat tujuan yang di luar layar bisa dicapai.
 */
function autoGulir(y: number) {
  if (y < ZONA_GULIR) {
    window.scrollBy({ top: -KECEPATAN_GULIR });
  } else if (y > window.innerHeight - ZONA_GULIR) {
    window.scrollBy({ top: KECEPATAN_GULIR });
  }
}

export function useDragDrop(
  onDrop: (item: DragItem, targetId: string) => void,
): DragController {
  const [selected, setSelected] = useState<DragItem | null>(null);
  const [dragging, setDragging] = useState<DragItem | null>(null);
  const [ghost, setGhost] = useState<{ x: number; y: number } | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const suppressClick = useRef(false);
  const onDropRef = useRef(onDrop);

  useEffect(() => {
    onDropRef.current = onDrop;
  }, [onDrop]);

  const completeDrop = useCallback((item: DragItem, targetId: string) => {
    onDropRef.current(item, targetId);
    setSelected(null);
  }, []);

  const beginDrag = useCallback(
    (item: DragItem) => (event: ReactPointerEvent<HTMLElement>) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      const startX = event.clientX;
      const startY = event.clientY;
      const source = event.currentTarget;
      let isDragging = false;
      let cancelled = false;

      const move = (pointerEvent: PointerEvent) => {
        const distance = Math.hypot(
          pointerEvent.clientX - startX,
          pointerEvent.clientY - startY,
        );
        if (!isDragging && distance > 7) {
          isDragging = true;
          setSelected(null);
          setDragging(item);
        }
        if (!isDragging) return;
        pointerEvent.preventDefault();
        autoGulir(pointerEvent.clientY);
        setGhost({ x: pointerEvent.clientX, y: pointerEvent.clientY });
        const element = document.elementFromPoint(
          pointerEvent.clientX,
          pointerEvent.clientY,
        ) as HTMLElement | null;
        const target = element?.closest<HTMLElement>("[data-drop-id]");
        setOverId(target?.dataset.dropId ?? null);
      };

      const finish = (pointerEvent: PointerEvent) => {
        cleanup();
        if (!isDragging || cancelled) return;
        const element = document.elementFromPoint(
          pointerEvent.clientX,
          pointerEvent.clientY,
        ) as HTMLElement | null;
        const target = element?.closest<HTMLElement>("[data-drop-id]");
        const targetId = target?.dataset.dropId;
        suppressClick.current = true;
        window.setTimeout(() => {
          suppressClick.current = false;
        }, 0);
        if (targetId && target?.getAttribute("aria-disabled") !== "true") {
          completeDrop(item, targetId);
        }
        setDragging(null);
        setGhost(null);
        setOverId(null);
      };

      const cancel = () => {
        cancelled = true;
        cleanup();
        setDragging(null);
        setGhost(null);
        setOverId(null);
      };

      const cleanup = () => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", finish);
        window.removeEventListener("pointercancel", cancel);
        try {
          source.releasePointerCapture(event.pointerId);
        } catch {
          // pointer capture mungkin sudah dilepas browser.
        }
      };

      try {
        source.setPointerCapture(event.pointerId);
      } catch {
        // Sebagian browser tidak mendukung pointer capture.
      }
      window.addEventListener("pointermove", move, { passive: false });
      window.addEventListener("pointerup", finish);
      window.addEventListener("pointercancel", cancel);
    },
    [completeDrop],
  );

  const selectItem = useCallback((item: DragItem) => {
    if (suppressClick.current) return;
    setSelected((current) => (current?.id === item.id ? null : item));
  }, []);

  const clearSelection = useCallback(() => setSelected(null), []);

  const dropOnTarget = useCallback(
    (targetId: string) => {
      if (!selected) return;
      completeDrop(selected, targetId);
    },
    [completeDrop, selected],
  );

  return {
    selected,
    dragging,
    ghost,
    overId,
    beginDrag,
    selectItem,
    clearSelection,
    dropOnTarget,
  };
}

export function DragGhost({
  item,
  position,
}: {
  item: DragItem | null;
  position: { x: number; y: number } | null;
}) {
  if (!item || !position) return null;
  return createPortal(
    <div
      className="pointer-events-none fixed z-[70] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-brand bg-white px-4 py-2 text-sm font-extrabold text-brand-dark shadow-xl"
      style={{ left: position.x, top: position.y }}
      aria-hidden="true"
    >
      {item.label}
    </div>,
    document.body,
  );
}

export function DraggableChip({
  item,
  drag,
  used = false,
  disabled = false,
  className = "",
}: {
  item: DragItem;
  drag: DragController;
  used?: boolean;
  disabled?: boolean;
  className?: string;
}) {
  const selected = drag.selected?.id === item.id;
  return (
    <button
      type="button"
      className={`chip touch-none select-none ${
        selected ? "chip-selected" : ""
      } ${used ? "border-slate-200 bg-slate-100 text-slate-400 line-through" : ""} ${className}`}
      onPointerDown={used || disabled ? undefined : drag.beginDrag(item)}
      onClick={() => {
        if (used || disabled) return;
        drag.selectItem(item);
      }}
      aria-pressed={selected}
      aria-label={
        used
          ? `${item.label} sudah dipakai`
          : `${item.label}. Tekan untuk memilih, atau seret ke tempat tujuan.`
      }
      disabled={used || disabled}
    >
      {selected ? <Icon name="check" size={15} /> : null}
      {item.label}
    </button>
  );
}

export function DropSlot({
  id,
  drag,
  children,
  ariaLabel,
  status,
  disabled = false,
  className = "",
  emptyHint,
  onClear,
}: {
  id: string;
  drag: DragController;
  children?: ReactNode;
  ariaLabel: string;
  status?: "correct" | "wrong" | null;
  disabled?: boolean;
  className?: string;
  emptyHint?: string;
  onClear?: () => void;
}) {
  const isOver = drag.overId === id;
  const hasSelection = Boolean(drag.selected);
  const interactive = !disabled;

  const activate = () => {
    if (!interactive) return;
    if (hasSelection) {
      drag.dropOnTarget(id);
    } else {
      onClear?.();
    }
  };

  return (
    <div
      data-drop-id={id}
      role="button"
      tabIndex={interactive ? 0 : -1}
      aria-disabled={disabled || undefined}
      aria-label={
        hasSelection && interactive
          ? `${ariaLabel}. Tekan untuk menempatkan ${drag.selected?.label}.`
          : ariaLabel
      }
      onClick={activate}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          activate();
        }
      }}
      className={`dropzone ${
        isOver ? "dropzone-active ring-2 ring-brand/40" : ""
      } ${status === "correct" ? "dropzone-correct" : ""} ${
        status === "wrong" ? "dropzone-wrong" : ""
      } ${hasSelection && interactive ? "cursor-pointer" : ""} ${className}`}
    >
      {children ?? (
        <span className="block px-2 py-2 text-center text-xs font-semibold text-slate-400">
          {emptyHint ?? "Letakkan di sini"}
        </span>
      )}
    </div>
  );
}

export function DragInstructions({ children }: { children?: ReactNode }) {
  return (
    <p className="mb-3 rounded-xl bg-slate-50 px-3 py-2 text-[11px] leading-relaxed text-muted">
      <span className="font-bold text-ink">Cara main:</span>{" "}
      {children ?? "seret atau ketuk kartu ke tempat tujuan."}
      <span className="sr-only">
        {" "}
        Untuk pengguna keyboard: tekan Enter pada kartu, Tab ke tempat tujuan, lalu
        Enter.
      </span>
    </p>
  );
}
