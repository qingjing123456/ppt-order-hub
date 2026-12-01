import React from 'react';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { ToastMessage } from '../types';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2.5 max-w-sm w-[calc(100%-2.5rem)]">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="bg-[#1C1917] text-[#F7F5F0] rounded-2xl px-4 py-3.5 shadow-xl border border-[#38332E] flex items-start gap-3 animate-fade-up"
        >
          {toast.type === 'success' && (
            <CheckCircle2 className="w-5 h-5 text-[#4ADE80] shrink-0 mt-0.5" />
          )}
          {toast.type === 'info' && (
            <Info className="w-5 h-5 text-[#60A5FA] shrink-0 mt-0.5" />
          )}
          {toast.type === 'warning' && (
            <AlertTriangle className="w-5 h-5 text-[#FB923C] shrink-0 mt-0.5" />
          )}
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold leading-snug">{toast.title}</div>
            {toast.description && (
              <div className="text-xs text-[#D6D3D1] mt-0.5 leading-relaxed">
                {toast.description}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            className="text-[#A8A29E] hover:text-white p-0.5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
