import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/utils/cn";

interface Props {
  title: string;
  onClose: () => void;
  drawer?: boolean;
  children: ReactNode;
}

// Render this only while it should be open.
export default function Modal({ title, onClose, drawer, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label={title}
      className={cn(
        "w-full max-w-md bg-card p-5 text-foreground backdrop:bg-black/50",
        drawer ? "my-0 mr-0 ml-auto h-dvh max-h-none" : "m-auto rounded-xl",
      )}
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold">{title}</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="grid size-11 place-items-center rounded-lg hover:bg-muted">
          <X className="size-5" />
        </button>
      </div>
      {children}
    </dialog>
  );
}