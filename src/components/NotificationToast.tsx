/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { X, CheckCircle, AlertTriangle, AlertCircle, Info } from 'lucide-react';
import { ToastMessage } from '../types';

interface NotificationToastProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export default function NotificationToast({ toasts, onDismiss }: NotificationToastProps) {
  if (toasts.length === 0) return null;

  return (
    <div id="toast-container" className="fixed bottom-5 right-5 z-50 flex flex-col gap-3 max-w-sm w-full font-sans">
      {toasts.map((toast) => {
        let icon = <Info className="h-5 w-5 text-blue-500" />;
        let borderClass = 'border-blue-500';
        let bgClass = 'bg-slate-900/95';

        switch (toast.type) {
          case 'success':
            icon = <CheckCircle className="h-5 w-5 text-emerald-500" />;
            borderClass = 'border-emerald-500';
            break;
          case 'error':
            icon = <AlertCircle className="h-5 w-5 text-rose-500" />;
            borderClass = 'border-rose-500';
            break;
          case 'warning':
            icon = <AlertTriangle className="h-5 w-5 text-amber-500" />;
            borderClass = 'border-amber-500';
            break;
          case 'info':
            icon = <Info className="h-5 w-5 text-sky-500" />;
            borderClass = 'border-sky-500';
            break;
        }

        return (
          <div
            key={toast.id}
            id={`toast-${toast.id}`}
            className={`flex items-start gap-3 p-4 rounded-xl border-l-4 shadow-2xl backdrop-blur-md text-white ${bgClass} ${borderClass} animate-[slideIn_0.2s_ease-out] relative transition-all duration-300`}
          >
            <div className="flex-shrink-0 mt-0.5">{icon}</div>
            <div className="flex-1 mr-4">
              <h4 className="text-sm font-semibold text-gray-100">{toast.title}</h4>
              <p className="text-xs text-gray-300 mt-1 leading-relaxed">{toast.message}</p>
            </div>
            <button
              id={`dismiss-toast-${toast.id}`}
              onClick={() => onDismiss(toast.id)}
              className="text-gray-400 hover:text-white transition-colors duration-150 p-0.5 rounded-md hover:bg-white/10"
              title="Close notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
