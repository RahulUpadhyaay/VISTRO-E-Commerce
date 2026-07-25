import React, { useEffect } from 'react';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

const Toast = ({ message, type = 'success', onClose }) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onClose();
        }, 3500); // Closes automatically after 3.5 seconds

        return () => clearTimeout(timer);
    }, [onClose]);

    const getToastStyles = () => {
        switch (type) {
            case 'success':
                return {
                    bg: 'bg-emerald-50 border-emerald-200',
                    text: 'text-emerald-800',
                    icon: <CheckCircle className="w-5 h-5 text-emerald-500" />
                };
            case 'error':
                return {
                    bg: 'bg-rose-50 border-rose-200',
                    text: 'text-rose-800',
                    icon: <AlertCircle className="w-5 h-5 text-rose-500" />
                };
            case 'info':
            default:
                return {
                    bg: 'bg-indigo-50 border-indigo-200',
                    text: 'text-indigo-800',
                    icon: <Info className="w-5 h-5 text-indigo-500" />
                };
        }
    };

    const styles = getToastStyles();

    return (
        <div className="fixed bottom-5 right-5 z-50 animate-slide-in">
            <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border shadow-lg glass ${styles.bg}`}>
                <div className="flex-shrink-0">{styles.icon}</div>
                <div className={`text-sm font-medium ${styles.text} pr-4`}>{message}</div>
                <button 
                    onClick={onClose}
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                >
                    <X className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
};

export default Toast;
