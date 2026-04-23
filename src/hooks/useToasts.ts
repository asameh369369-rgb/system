import { useState } from "react";
import { uid } from "../utils/helpers";

export type Toast = {
  id: string;
  title: string;
  body: string;
  type: "success" | "warning" | "info" | "error";
  icon?: string;
};

export function useToasts() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const push = (t: Omit<Toast, "id">) => {
    const id = uid();
    setToasts((s) => [{ id, ...t }, ...s].slice(0, 5));
    setTimeout(() => setToasts((s) => s.filter((x) => x.id !== id)), 5000);
  };

  const dismiss = (id: string) => {
    setToasts((s) => s.filter((x) => x.id !== id));
  };

  return { toasts, push, dismiss };
}
