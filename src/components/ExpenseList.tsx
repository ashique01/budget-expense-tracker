import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type Expense } from '../db';
import { formatCurrency, formatDate } from '../utils';
import { Trash2, Edit3, ShoppingBag, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ExpenseListProps {
    dateRange: { start: Date; end: Date };
    onEdit: (expense: Expense) => void;
}

const ITEMS_PER_PAGE = 5;

export function ExpenseList({ dateRange, onEdit }: ExpenseListProps) {
    const [displayLimit, setDisplayLimit] = useState(ITEMS_PER_PAGE);

    const expenses = useLiveQuery(
        () => db.expenses
            .where('date')
            .between(dateRange.start, dateRange.end, true, true)
            .reverse()
            .sortBy('date'),
        [dateRange]
    );

    // Grouping by category for the header summary
    const categoryTotals = expenses?.reduce((acc: Record<string, number>, curr) => {
        acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
        return acc;
    }, {}) || {};

    const handleDelete = async (id?: number) => {
        if (id && confirm('Delete this expense?')) {
            await db.expenses.delete(id);
        }
    };

    if (!expenses || expenses.length === 0) {
        return (
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="py-16 text-center text-slate-400"
            >
                <div className="bg-slate-100 dark:bg-slate-900 w-20 h-20 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-premium">
                    <ShoppingBag size={28} />
                </div>
                <p className="text-base font-medium">Clear as a summer day.</p>
                <p className="text-sm opacity-60">No expenses tracked yet.</p>
            </motion.div>
        );
    }

    const paginatedExpenses = expenses.slice(0, displayLimit);
    const hasMore = expenses.length > displayLimit;

    return (
        <div className="space-y-6">
            {/* Category Progress Summary */}
            <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar -mx-2 px-2">
                {Object.entries(categoryTotals).map(([cat, total]) => (
                    <div key={cat} className="flex-shrink-0 bg-white/30 dark:bg-slate-800/20 backdrop-blur-md rounded-2xl px-4 py-3 border border-white/10 shadow-sm min-w-[120px]">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">{cat}</p>
                        <p className="text-sm font-black">{formatCurrency(total).replace('.00', '')}</p>
                    </div>
                ))}
            </div>

            <div className="space-y-4">
                <AnimatePresence mode="popLayout">
                    {paginatedExpenses.map((expense, idx) => (
                        <motion.div
                            key={expense.id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ delay: (idx % ITEMS_PER_PAGE) * 0.05 }}
                            className="group relative flex items-center justify-between p-5 bg-white/60 dark:bg-slate-900/40 backdrop-blur-md rounded-[2rem] border border-white/20 dark:border-white/5 shadow-premium hover:border-brand-green/40 transition-all overflow-hidden"
                        >
                            <div className="flex items-center gap-5">
                                <div className="w-12 h-12 rounded-2xl bg-brand-green/10 flex items-center justify-center flex-shrink-0 text-brand-green group-hover:bg-brand-green group-hover:text-slate-900 transition-colors duration-300">
                                    <span className="text-sm font-bold">{expense.category[0]}</span>
                                </div>
                                <div>
                                    <p className="font-bold text-slate-900 dark:text-slate-100 text-lg tracking-tight">{expense.category}</p>
                                    <p className="text-sm text-slate-400 font-medium">{expense.note || formatDate(expense.date)}</p>
                                </div>
                            </div>
                            <div className="text-right flex items-center gap-4">
                                <p className="font-black text-slate-900 dark:text-slate-100 text-xl tracking-tighter">
                                    {formatCurrency(expense.amount).replace('$', '')}
                                    <span className="text-xs ml-0.5 opacity-40 font-bold">$</span>
                                </p>

                                <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-all pointer-events-none group-hover:pointer-events-auto">
                                    <button
                                        onClick={() => onEdit(expense)}
                                        className="p-1.5 text-slate-400 hover:text-brand-green transition-colors"
                                    >
                                        <Edit3 size={18} />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(expense.id)}
                                        className="p-1.5 text-slate-400 hover:text-brand-rose transition-colors"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>

                {hasMore && (
                    <motion.button
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setDisplayLimit(prev => prev + ITEMS_PER_PAGE)}
                        className="w-full py-4 mt-2 bg-white/30 dark:bg-slate-800/20 backdrop-blur-md border border-dashed border-slate-300 dark:border-slate-700 rounded-[2rem] text-sm font-bold text-slate-500 hover:text-brand-green hover:border-brand-green transition-all flex items-center justify-center gap-2"
                    >
                        <Plus size={16} />
                        Load More Expenses
                    </motion.button>
                )}
            </div>
        </div>
    );
}
