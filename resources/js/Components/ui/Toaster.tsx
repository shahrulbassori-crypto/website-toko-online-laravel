import React from 'react';
import { Toaster as Sonner } from 'sonner';

export const Toaster: React.FC = () => {
    return (
        <Sonner
            position="top-right"
            toastOptions={{
                classNames: {
                    toast: 'group toast !ml-auto !w-fit !min-w-0 !max-w-[min(24rem,calc(100vw-1rem))] items-center gap-3 whitespace-nowrap rounded-xl border group-[.toaster]:bg-white group-[.toaster]:text-earth-900 group-[.toaster]:border-earth-200 group-[.toaster]:shadow-lg',
                    success: 'group-[.toast]:border-emerald-200 group-[.toast]:bg-emerald-50 group-[.toast]:text-earth-900',
                    icon: 'group-[.toast]:text-emerald-600',
                    content: 'w-auto flex-none',
                    title: 'whitespace-nowrap font-medium text-earth-900',
                    description: 'group-[.toast]:text-earth-500',
                    actionButton: 'group-[.toast]:bg-earth-900 group-[.toast]:text-earth-50',
                    cancelButton: 'group-[.toast]:bg-earth-100 group-[.toast]:text-earth-500',
                },
            }}
        />
    );
};
