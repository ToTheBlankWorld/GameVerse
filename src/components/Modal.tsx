import { useEffect } from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'danger' | 'info';
}

export default function Modal({ isOpen, onClose, children, variant = 'default' }: ModalProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  const borderClass = {
    default: 'neon-border-purple',
    success: 'neon-border-green',
    danger: 'neon-border-pink',
    info: 'neon-border-blue',
  }[variant];

  return (
    <div className="fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={`relative bg-gradient-to-br from-slate-900 to-slate-950 rounded-2xl ${borderClass} w-full max-w-lg animate-zoomIn max-h-[90vh] overflow-y-auto`}>
        <button onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-700 hover:bg-red-700 text-white text-lg flex items-center justify-center transition-all z-10">
          ✕
        </button>
        {children}
      </div>
    </div>
  );
}
