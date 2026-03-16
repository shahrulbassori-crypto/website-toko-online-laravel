import React from 'react';
import { cn } from '@/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'accent';
    size?: 'sm' | 'md' | 'lg';
    isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
    children,
    variant = 'primary',
    size = 'md',
    isLoading,
    className = '',
    disabled,
    ...props
}) => {
    const baseStyles = "inline-flex items-center justify-center rounded-xl font-medium tracking-wide transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.97]";

    const variants = {
        primary: "bg-brand-teal text-white hover:bg-brand-forest shadow-lg shadow-brand-teal/10",
        secondary: "bg-brand-mustard text-white hover:opacity-90",
        accent: "bg-brand-coral text-white hover:opacity-90 shadow-lg shadow-brand-coral/20",
        outline: "border-2 border-brand-teal bg-transparent hover:bg-brand-teal hover:text-white text-brand-teal",
        ghost: "hover:bg-earth-100 text-earth-600",
    };

    const sizes = {
        sm: "h-10 px-4 text-xs",
        md: "h-12 px-8 text-sm",
        lg: "h-14 px-12 text-base",
    };

    return (
        <button
            className={cn(baseStyles, variants[variant], sizes[size], className)}
            disabled={isLoading || disabled}
            {...props}
        >
            {isLoading ? (
                <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            ) : null}
            {children}
        </button>
    );
};
