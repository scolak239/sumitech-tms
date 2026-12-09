import { ArrowDown, ArrowUp } from "lucide-react";
import type { MouseEvent } from "react";
import { IconButton } from "./ui/button";

export function ReorderButtons({ label, index, length, onMove }: {
  label: string;
  index: number;
  length: number;
  onMove: (direction: -1 | 1) => void;
}) {
  function move(event: MouseEvent<HTMLButtonElement>, direction: -1 | 1) {
    const control = event.currentTarget;
    onMove(direction);
    requestAnimationFrame(() => { if (control.isConnected) control.focus({ preventScroll: true }); });
  }

  return (
    <span className="flex shrink-0 gap-1">
      <IconButton label={`Move ${label} up`} variant="ghost" aria-disabled={index === 0}
        className="pointer-coarse:min-h-11 pointer-coarse:min-w-11 aria-disabled:opacity-45"
        onClick={(event) => { if (index > 0) move(event, -1); }}>
        <ArrowUp aria-hidden="true" />
      </IconButton>
      <IconButton label={`Move ${label} down`} variant="ghost" aria-disabled={index === length - 1}
        className="pointer-coarse:min-h-11 pointer-coarse:min-w-11 aria-disabled:opacity-45"
        onClick={(event) => { if (index < length - 1) move(event, 1); }}>
        <ArrowDown aria-hidden="true" />
      </IconButton>
    </span>
  );
}
