import React, { type ReactNode } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';

import { cn } from '../utils';

interface ButtonProps extends HTMLMotionProps<"button"> {
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'glass';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = 'primary', ...props }, ref) => {
        const variants = {
            primary: 'bg-brand-green text-slate-900 shadow-lg shadow-brand-green/20 hover:shadow-brand-green/40',
            secondary: 'bg-slate-200 text-slate-900 dark:bg-slate-800 dark:text-slate-100 hover:bg-slate-300 dark:hover:bg-slate-700',
            ghost: 'bg-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800',
            danger: 'bg-brand-rose text-white hover:opacity-90',
            glass: 'bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white/20',
        };

        return (
            <motion.button
                ref={ref}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={cn(
                    'inline-flex items-center justify-center rounded-2xl px-6 py-3 text-sm font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-brand-green/20',
                    variants[variant],
                    className
                )}
                {...props}
            />
        );
    }
);

export const Card = ({ className, children, glass = false }: { className?: string; children: ReactNode; glass?: boolean }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn(
            glass
                ? 'bg-white/70 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-white/5 shadow-glass'
                : 'bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-premium',
            'rounded-[2.5rem] p-6',
            className
        )}
    >
        {children}
    </motion.div>
);

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
    ({ className, ...props }, ref) => (
        <input
            ref={ref}
            className={cn(
                'w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm px-5 py-4 text-base outline-none focus:border-brand-green focus:ring-4 focus:ring-brand-green/5 transition-all dark:text-white placeholder:text-slate-400',
                className
            )}
            {...props}
        />
    )
);
