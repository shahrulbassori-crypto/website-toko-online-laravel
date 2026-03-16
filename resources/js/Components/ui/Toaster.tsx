import React from 'react';
import { Toaster as Sonner } from 'sonner';

export const Toaster: React.FC = () => {
    return (
        <Sonner
            position="top-right"
            toastOptions={{
                classNames: {
                    toast: 'group toast group-[.toaster]:bg-white group-[.toaster]:text-earth-900 group-[.toaster]:border-earth-200 group-[.toaster]:shadow-lg',
                    description: 'group-[.toast]:text-earth-500',
                    actionButton: 'group-[.toast]:bg-earth-900 group-[.toast]:text-earth-50',
                    cancelButton: 'group-[.toast]:bg-earth-100 group-[.toast]:text-earth-500',
                },
            }}
        />
    );
};
