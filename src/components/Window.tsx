import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import type { Language } from "../localization";

type Props = {
  title: string;
  children: ReactNode;
  lang: Language;
  onClose: () => void;
  className?: string;
};

export default function Window({ title, lang, onClose, children, className = "" }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref} className={`window ${className}`} aria-label={title}
      onCancel={onClose}
      onClick={event => { if (event.target === ref.current) onClose(); }}
    >
      <div className="window-title">
        <h2>{title}</h2>
        <button type="button" onClick={onClose} aria-label={lang === "zh" ? "关闭" : "Close"}>
          <X size={22} strokeWidth={3} />
        </button>
      </div>
      <div className="window-content">{children}</div>
    </dialog>
  );
}
