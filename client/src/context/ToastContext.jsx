import { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

let toastIdCounter = 0;

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (message, type = 'info', duration = 4000) => {
      const id = ++toastIdCounter;
      setToasts((prev) => [...prev, { id, message, type }]);
      if (duration > 0) {
        setTimeout(() => dismissToast(id), duration);
      }
      return id;
    },
    [dismissToast]
  );

  const toast = {
    success: (msg, duration) => addToast(msg, 'success', duration),
    error: (msg, duration) => addToast(msg, 'error', duration ?? 5000),
    info: (msg, duration) => addToast(msg, 'info', duration),
  };

  const styles = {
    success: {
      icon: CheckCircle2,
      container: 'border-emerald-200 bg-white text-slate-900',
      iconClass: 'text-emerald-500',
    },
    error: {
      icon: AlertCircle,
      container: 'border-rose-200 bg-white text-slate-900',
      iconClass: 'text-rose-500',
    },
    info: {
      icon: Info,
      container: 'border-blue-200 bg-white text-slate-900',
      iconClass: 'text-blue-500',
    },
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        className="pointer-events-none fixed bottom-5 right-5 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
        aria-live="polite"
      >
        {toasts.map((t) => {
          const cfg = styles[t.type] || styles.info;
          const Icon = cfg.icon;
          return (
            <div
              key={t.id}
              className={`animate-toast pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-lg ${cfg.container}`}
              role="status"
            >
              <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${cfg.iconClass}`} />
              <p className="flex-1 text-sm font-medium leading-snug text-slate-800">{t.message}</p>
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                className="rounded-md p-0.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                aria-label="Close notification"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return ctx;
};
