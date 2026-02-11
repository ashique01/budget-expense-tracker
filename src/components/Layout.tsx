import React from 'react';
import { useDarkMode } from '../hooks/useDarkMode';
import { Sun, Moon } from 'lucide-react';
import { motion } from 'framer-motion';

export function Layout({ children }: { children: React.ReactNode }) {
    const { isDark, toggle } = useDarkMode();

    return (
        <div className="min-h-screen bg-brand-bg-light dark:bg-brand-bg-dark text-brand-text-light dark:text-brand-text-dark selection:bg-brand-green/30">
            {/* Dynamic Background Orbs */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none opacity-40 dark:opacity-20">
                <div className="absolute top-[10%] -left-[10%] w-[500px] h-[500px] bg-brand-green rounded-full blur-[120px]" />
                <div className="absolute bottom-[10%] -right-[10%] w-[400px] h-[400px] bg-brand-indigo rounded-full blur-[120px]" />
            </div>

            <div className="relative z-10 max-w-lg mx-auto px-6 pb-32">
                <header className="py-8 flex justify-between items-center bg-transparent sticky top-0 backdrop-blur-sm z-50">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-3"
                    >
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-green to-brand-teal flex items-center justify-center text-slate-900 font-black text-lg shadow-lg shadow-brand-green/20">
                            AM
                        </div>
                        <h1 className="text-2xl font-black tracking-tighter">
                            Ashmur<span className="text-brand-green">.</span>
                        </h1>
                    </motion.div>
                    <motion.button
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        whileHover={{ rotate: 15 }}
                        onClick={toggle}
                        className="w-12 h-12 flex items-center justify-center rounded-2xl bg-white/50 dark:bg-slate-800/50 backdrop-blur-md border border-white/20 dark:border-white/5 shadow-premium transition-colors"
                    >
                        {isDark ? <Sun size={20} className="text-brand-green" /> : <Moon size={20} className="text-slate-500" />}
                    </motion.button>
                </header>

                <main>
                    {children}
                </main>
            </div>
        </div>
    );
}
