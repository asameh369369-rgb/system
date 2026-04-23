import { Toast } from "../hooks/useToasts";

interface ToastContainerProps {
  toasts: Toast[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  const getTypeStyles = (type: Toast["type"]) => {
    switch (type) {
      case "success":
        return "bg-green-500 border-green-600";
      case "warning":
        return "bg-amber-500 border-amber-600";
      case "error":
        return "bg-red-500 border-red-600";
      default:
        return "bg-blue-500 border-blue-600";
    }
  };

  const getIcon = (type: Toast["type"], icon?: string) => {
    if (icon) return icon;
    switch (type) {
      case "success":
        return "✅";
      case "warning":
        return "⚠️";
      case "error":
        return "❌";
      default:
        return "📱";
    }
  };

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 left-4 right-4 md:left-auto md:right-4 md:w-96 z-50 space-y-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`${getTypeStyles(t.type)} text-white p-4 rounded-xl shadow-2xl border-2 animate-slide-in`}
        >
          <div className="flex items-start gap-3">
            <span className="text-2xl">{getIcon(t.type, t.icon)}</span>
            <div className="flex-1 min-w-0">
              <h4 className="font-bold text-sm">{t.title}</h4>
              <p className="text-sm opacity-90 mt-1 leading-relaxed">{t.body}</p>
            </div>
            <button
              onClick={() => onDismiss(t.id)}
              className="text-white/80 hover:text-white text-xl leading-none"
            >
              ×
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
