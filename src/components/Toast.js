import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react';

export default function Toast() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    window.showToast = (message, type = 'info', duration = 4000) => {
      const id = Date.now();
      setToasts(prev => [...prev, { id, message, type }]);
      
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== id));
      }, duration);
    };

    return () => {
      delete window.showToast;
    };
  }, []);

  return (
    <div className="fixed bottom-6 right-6 space-y-2 z-[100] pointer-events-none max-w-sm">
      {toasts.map(toast => (
        <ToastItem 
          key={toast.id} 
          toast={toast} 
          onClose={() => setToasts(prev => prev.filter(t => t.id !== toast.id))} 
        />
      ))}
    </div>
  );
}

function ToastItem({ toast, onClose }) {
  const config = {
    success: {
      bg: 'bg-emerald-950 border-emerald-800',
      icon: CheckCircle,
      iconColor: 'text-emerald-500'
    },
    error: {
      bg: 'bg-red-950 border-red-800',
      icon: XCircle,
      iconColor: 'text-red-500'
    },
    warning: {
      bg: 'bg-amber-950 border-amber-800',
      icon: AlertCircle,
      iconColor: 'text-amber-500'
    },
    info: {
      bg: 'bg-blue-950 border-blue-800',
      icon: Info,
      iconColor: 'text-blue-500'
    }
  }[toast.type] || config.info;

  const Icon = config.icon;

  return (
    <div 
      className={`${config.bg} border text-white px-4 py-3 rounded-lg shadow-xl flex items-start gap-3 animate-slide-up pointer-events-auto`}
      role="alert"
    >
      <Icon className={`w-5 h-5 ${config.iconColor} flex-shrink-0 mt-0.5`} />
      <span className="text-sm flex-1 leading-relaxed">{toast.message}</span>
      <button 
        onClick={onClose}
        className="text-neutral-400 hover:text-white transition-colors flex-shrink-0"
        aria-label="Close notification"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}