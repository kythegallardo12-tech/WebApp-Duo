import { CheckCircle2, AlertCircle, Info, X, AlertTriangle } from 'lucide-react';
import useStore from '../store/useStore';

const icons = {
  success: [CheckCircle2, 'text-success'],
  error: [AlertCircle, 'text-error'],
  warning: [AlertTriangle, 'text-warning'],
  info: [Info, 'text-accent-text'],
};

/** Always mounted as one polite live region, so screen readers announce each message exactly once. */
const ToastRegion = () => {
  const toasts = useStore((s) => s.toasts);
  const removeToast = useStore((s) => s.removeToast);

  return (
    <div className="toast-region" role="region" aria-label="Notifications" aria-live="polite">
      {toasts.map((toast) => {
        const [Icon, tone] = icons[toast.type] || icons.info;
        return (
          <div key={toast.id} className="toast">
            <Icon size={18} className={`mt-0.5 shrink-0 ${tone}`} aria-hidden="true" />
            <div className="min-w-0 flex-1 text-sm">
              {toast.title && <p className="font-semibold">{toast.title}</p>}
              <p className="break-words text-muted">{toast.message}</p>
            </div>
            <button type="button" onClick={() => removeToast(toast.id)} className="icon-btn -my-1" aria-label="Dismiss notification">
              <X size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default ToastRegion;
