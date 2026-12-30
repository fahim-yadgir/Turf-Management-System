import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import AdminSidebar from "@/components/layout/AdminSidebar";

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function MobileNavigation({ open, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      aria-label="Main menu"
      className="m-0 h-dvh max-h-none w-72 bg-primary p-0 backdrop:bg-black/50 lg:hidden"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close menu"
        className="absolute right-2 top-3 grid size-11 place-items-center text-white"
      >
        <X className="size-5" />
      </button>
      <AdminSidebar onNavigate={onClose} />
    </dialog>
  );
}