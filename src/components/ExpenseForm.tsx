import React, { useState } from 'react';
import { Button, Input, Card } from './UI';
import { cn } from '../utils';
import { db, type Expense } from '../db';
import { categories } from '../utils';
import { X, Check } from 'lucide-react';
import { motion } from 'framer-motion';

interface ExpenseFormProps {
    onClose: () => void;
    editingExpense?: Expense;
}

export function ExpenseForm({ onClose, editingExpense }: ExpenseFormProps) {
    const [amount, setAmount] = useState(editingExpense?.amount.toString() || '');
    const [category, setCategory] = useState(editingExpense?.category || categories[0]);
    const [note, setNote] = useState(editingExpense?.note || '');
    const [date, setDate] = useState(
        editingExpense?.date
            ? new Date(editingExpense.date).toISOString().split('T')[0]
            : new Date().toISOString().split('T')[0]
    );

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const data: Omit<Expense, 'id'> = {
            amount: parseFloat(amount),
            category,
            note,
            date: new Date(date),
            timestamp: Date.now(),
        };

        if (editingExpense?.id) {
            await db.expenses.update(editingExpense.id, data);
        } else {
            await db.expenses.add(data as Expense);
        }
        onClose();
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
            <motion.div
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="w-full max-w-lg"
            >
                <Card className="rounded-t-[3rem] sm:rounded-[3rem] p-8 shadow-2xl border-none">
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h2 className="text-2xl font-black tracking-tight">{editingExpense ? 'Refine' : 'Add New'}</h2>
                            <p className="text-sm text-slate-400 font-medium">Keep track of your spending</p>
                        </div>
                        <button onClick={onClose} className="w-10 h-10 flex items-center justify-center bg-slate-100 dark:bg-slate-800 rounded-full transition-colors">
                            <X size={20} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="relative">
                            <label className="text-xs font-bold uppercase tracking-widest text-brand-green mb-3 block">Amount</label>
                            <div className="relative">
                                <span className="absolute left-5 top-1/2 -translate-y-1/2 text-3xl font-black text-slate-300">$</span>
                                <Input
                                    type="number"
                                    step="0.01"
                                    placeholder="0.00"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    required
                                    autoFocus
                                    className="text-4xl font-black py-8 pl-12 bg-slate-50 dark:bg-slate-800/50 border-none shadow-inner"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4 block">Select Category</label>
                            <div className="grid grid-cols-2 xs:grid-cols-3 gap-2 sm:gap-4">
                                {categories.map((cat) => (
                                    <button
                                        key={cat}
                                        type="button"
                                        onClick={() => setCategory(cat)}
                                        className={cn(
                                            "relative py-3 sm:py-4 px-2 text-xs sm:text-sm rounded-[1.2rem] sm:rounded-2xl border-2 transition-all duration-300",
                                            category === cat
                                                ? "border-brand-green bg-brand-green text-slate-900 font-bold shadow-lg shadow-brand-green/20"
                                                : "border-slate-100 dark:border-slate-800 text-slate-500 hover:border-brand-green/30"
                                        )}
                                    >
                                        {cat}
                                        {category === cat && (
                                            <motion.div layoutId="activeCat" className="absolute top-1 right-1">
                                                <Check size={10} className="sm:size-[12px]" strokeWidth={4} />
                                            </motion.div>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2 block">Note</label>
                                <Input
                                    type="text"
                                    placeholder="Grocery..."
                                    value={note}
                                    onChange={(e) => setNote(e.target.value)}
                                    className="bg-slate-50 dark:bg-slate-800/50 border-none px-4 py-4"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2 block">Date</label>
                                <Input
                                    type="date"
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                    required
                                    className="bg-slate-50 dark:bg-slate-800/50 border-none px-4 py-4"
                                />
                            </div>
                        </div>

                        <div className="pt-4 flex gap-4">
                            <Button type="submit" className="flex-1 py-5 text-lg font-black rounded-3xl">
                                {editingExpense ? 'Save Changes' : 'Record Expense'}
                            </Button>
                        </div>
                    </form>
                </Card>
            </motion.div>
        </motion.div>
    );
}

