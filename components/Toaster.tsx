import React, { useEffect, useState } from 'react';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

// Simple event emitter for toasts
export const toast = {
  success: (message: string) => dispatchToast(message, 'success'),
  error: (message: string) => dispatchToast(message, 'error'),
  info: (message: string) => dispatchToast(message, 'info'),
};

function dispatchToast(message: string, type: 'success' | 'error' | 'info') {
  const event = new CustomEvent('app-toast', { detail: { message, type } });
  window.dispatchEvent(event);
}

export const Toaster: React.FC = () => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const handleToast = (e: Event) => {
      const customEvent = e as CustomEvent;
      const newToast = {
        id: Math.random().toString(36).substring(2, 9),
        message: customEvent.detail.message,
        type: customEvent.detail.type,
      };
      
      setToasts((prev) => [...prev, newToast]);
      
      // Auto dismiss
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== newToast.id));
      }, 4000);
    };

    window.addEventListener('app-toast', handleToast);
    return () => window.removeEventListener('app-toast', handleToast);
  }, []);

  return (
    <div className="fixed top-5 right-5 z-[100] flex flex-col gap-3 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`
            pointer-events-auto min-w-[280px] max-w-xs p-4 rounded-xl shadow-xl flex items-start gap-3
            animate-in slide-in-from-right-8 fade-in duration-300
            ${t.type === 'success' ? 'bg-white border-l-4 border-green-500 text-gray-800' : ''}
            ${t.type === 'error' ? 'bg-white border-l-4 border-red-500 text-gray-800' : ''}
            ${t.type === 'info' ? 'bg-gray-900 text-white' : ''}
          `}
        >
          <div className="mt-0.5 shrink-0">
            {t.type === 'success' && <CheckCircle size={18} className="text-green-500" />}
            {t.type === 'error' && <AlertCircle size={18} className="text-red-500" />}
            {t.type === 'info' && <Info size={18} className="text-blue-400" />}
          </div>
          <p className="text-sm font-medium flex-1 leading-snug">{t.message}</p>
          <button 
            onClick={() => setToasts(prev => prev.filter(item => item.id !== t.id))}
            className="opacity-50 hover:opacity-100 transition-opacity"
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
};
