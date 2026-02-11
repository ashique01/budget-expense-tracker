import { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from './db';
import {
  getWeekRange,
  formatCurrency,
  getWeekLabel,
  calculateBudgetStrategy,
  calculateDailyAllowance,
  getSpendingInsight,
  cn
} from './utils';
import { Layout } from './components/Layout';
import { Card } from './components/UI';
import { ExpenseList } from './components/ExpenseList';
import { ExpenseForm } from './components/ExpenseForm';
import { Plus, ChevronLeft, ChevronRight, Settings, Download, ArrowUpRight, ArrowDownRight, Zap, ShieldCheck, Trash2, FileText } from 'lucide-react';
import { addWeeks, subWeeks, getDay } from 'date-fns';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';

function App() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<any>(undefined);
  const [weeklyIncome, setWeeklyIncome] = useState(1000);

  const dateRange = getWeekRange(currentDate);

  const expenses = useLiveQuery(
    () => db.expenses
      .where('date')
      .between(dateRange.start, dateRange.end, true, true)
      .toArray(),
    [currentDate]
  );

  const settings = useLiveQuery(() => db.settings.get('weeklyIncome'));

  useEffect(() => {
    const seedData = async () => {
      const existingIncome = await db.settings.get('weeklyIncome');
      if (!existingIncome) {
        await db.settings.put({ key: 'weeklyIncome', value: 1000 });
        setWeeklyIncome(1000);
      } else {
        setWeeklyIncome(existingIncome.value);
      }
    };
    seedData();
  }, [settings]);

  const totalSpent = expenses?.reduce((acc: number, curr: any) => acc + curr.amount, 0) || 0;
  const remaining = weeklyIncome - totalSpent;

  // Advanced Insights Calculations
  const strategy = calculateBudgetStrategy(weeklyIncome);
  const dailyAllowance = calculateDailyAllowance(remaining, dateRange.end);
  const velocity = getSpendingInsight(totalSpent, weeklyIncome, getDay(new Date()));

  const smartTip = remaining < 0
    ? "Budget exceeded. Stay focused on essentials."
    : dailyAllowance < 20
      ? "Low daily funds. Consider a 'No-Spend' day!"
      : velocity === "Excellent control"
        ? "Great job! Your're well ahead of your goal."
        : "Steady as she goes. You're on the right track.";

  const chartData = expenses ? Object.entries(
    expenses.reduce((acc: any, curr: any) => {
      acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value })) : [];

  const COLORS = ['#2DD4BF', '#6366F1', '#F43F5E', '#FBCEB1', '#A78BFA', '#fbbf24', '#f472b6'];

  const handlePrevWeek = () => setCurrentDate(subWeeks(currentDate, 1));
  const handleNextWeek = () => setCurrentDate(addWeeks(currentDate, 1));
  const handleToday = () => setCurrentDate(new Date());

  const handleEdit = (expense: any) => {
    setEditingExpense(expense);
    setIsFormOpen(true);
  };

  const handleUpdateIncome = async () => {
    const val = prompt('Enter weekly income:', weeklyIncome.toString());
    if (val && !isNaN(parseFloat(val))) {
      const newIncome = parseFloat(val);
      await db.settings.put({ key: 'weeklyIncome', value: newIncome });
      setWeeklyIncome(newIncome);
    }
  };

  const handleResetData = async () => {
    if (confirm('DANGER: This will permanently delete ALL your expenses and settings. This cannot be undone. Are you sure?')) {
      await db.resetDatabase();
      alert('All data has been cleared.');
      window.location.reload();
    }
  };

  const exportToCSV = async () => {
    const allExpenses = await db.expenses.toArray();
    if (allExpenses.length === 0) {
      alert('No data to export');
      return;
    }

    const headers = ['Date', 'Category', 'Amount', 'Note'];
    const rows = allExpenses.map((e: any) => [
      new Date(e.date).toLocaleDateString(),
      e.category,
      e.amount.toString(),
      e.note
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((row: string[]) => row.map((cell: string) => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `budget_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  const exportMonthlyToCSV = async () => {
    const now = new Date();
    const firstDayPrevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastDayPrevMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    const monthlyExpenses = await db.expenses
      .where('date')
      .between(firstDayPrevMonth, lastDayPrevMonth, true, true)
      .toArray();

    if (monthlyExpenses.length === 0) {
      alert('No data found for the previous month.');
      return;
    }

    const headers = ['Date', 'Category', 'Amount', 'Note'];
    const rows = monthlyExpenses.map((e: any) => [
      new Date(e.date).toLocaleDateString(),
      e.category,
      e.amount.toString(),
      e.note
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((row: string[]) => row.map((cell: string) => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    const monthName = firstDayPrevMonth.toLocaleString('default', { month: 'long' });
    link.setAttribute('download', `budget_report_${monthName}_${firstDayPrevMonth.getFullYear()}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Layout>
      <div className="space-y-8">
        {/* Weekly Navigation */}
        <div className="flex items-center justify-between">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2"
          >
            <button onClick={handlePrevWeek} className="w-10 h-10 flex items-center justify-center hover:bg-white/50 dark:hover:bg-slate-800/50 rounded-2xl transition-all shadow-sm">
              <ChevronLeft size={20} />
            </button>
            <button onClick={handleToday} className="px-4 py-2 text-sm font-bold bg-white/50 dark:bg-slate-800/50 backdrop-blur-md rounded-2xl transition-all shadow-sm">
              {getWeekLabel(currentDate)}
            </button>
            <button onClick={handleNextWeek} className="w-10 h-10 flex items-center justify-center hover:bg-white/50 dark:hover:bg-slate-800/50 rounded-2xl transition-all shadow-sm">
              <ChevronRight size={20} />
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex gap-1"
          >
            <button onClick={exportToCSV} className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-brand-green transition-colors" title="Export Current Week">
              <Download size={18} />
            </button>
            <button onClick={exportMonthlyToCSV} className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-brand-indigo transition-colors" title="Previous Month Report">
              <FileText size={18} />
            </button>
            <button onClick={handleUpdateIncome} className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-brand-green transition-colors" title="Settings">
              <Settings size={18} />
            </button>
            <button onClick={handleResetData} className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-brand-rose transition-colors" title="Reset All Data">
              <Trash2 size={18} />
            </button>
          </motion.div>
        </div>

        {/* Dynamic Daily Allowance Widget */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 p-6 rounded-[2rem] flex items-center justify-between shadow-premium"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-brand-green/10 flex items-center justify-center text-brand-green">
              <Zap size={24} />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Daily Allowance</p>
              <p className="text-xl font-black tracking-tight">{formatCurrency(dailyAllowance)}</p>
            </div>
          </div>
          <div className="text-right">
            <span className={cn(
              "text-[10px] px-3 py-1 rounded-full font-bold uppercase tracking-wider",
              velocity === "Faster than average" ? "bg-brand-rose/10 text-brand-rose" : "bg-brand-green/10 text-brand-green"
            )}>
              {velocity}
            </span>
          </div>
        </motion.div>

        {/* Smart Tip Card */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-brand-indigo/10 border border-brand-indigo/20 p-4 rounded-2xl flex items-center gap-3"
        >
          <div className="w-8 h-8 rounded-lg bg-brand-indigo/20 flex items-center justify-center text-brand-indigo">
            <ShieldCheck size={18} />
          </div>
          <p className="text-sm font-bold text-slate-600 dark:text-slate-400">{smartTip}</p>
        </motion.div>

        {/* Balance Card */}
        <Card className="relative overflow-hidden border-none bg-gradient-to-br from-slate-900 to-slate-950 dark:from-slate-950 dark:to-black text-white p-10 min-h-[280px] flex flex-col justify-between shadow-2xl">
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-10">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-400/80 mb-2">Power Balance</p>
                <div className="flex items-baseline gap-1">
                  <h2 className="text-5xl sm:text-6xl font-black tracking-tighter leading-none">
                    {formatCurrency(remaining).replace('$', '').split('.')[0]}
                  </h2>
                  <span className="text-xl sm:text-2xl font-bold opacity-40">.{formatCurrency(remaining).split('.')[1]} <span className="text-sm tracking-widest text-brand-green">$</span></span>
                </div>
              </div>
              <div className={cn(
                "w-12 h-12 rounded-2xl flex items-center justify-center border",
                remaining < 0 ? "bg-brand-rose/10 border-brand-rose/20 text-brand-rose" : "bg-brand-green/10 border-brand-green/20 text-brand-green"
              )}>
                {remaining < 0 ? <ArrowDownRight size={24} /> : <ArrowUpRight size={24} />}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">Weekly Target</p>
                <p className="text-xl font-bold tracking-tight">{formatCurrency(weeklyIncome)}</p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">Total Spent</p>
                <p className="text-xl font-bold tracking-tight">{formatCurrency(totalSpent)}</p>
              </div>
            </div>
          </div>

          {/* Animated Background Gradients */}
          <div className="absolute -top-[50%] -right-[20%] w-[120%] h-[120%] bg-gradient-to-br from-brand-indigo/30 via-transparent to-transparent blur-[100px] pointer-events-none" />
          <div className="absolute -bottom-[50%] -left-[20%] w-[80%] h-[80%] bg-gradient-to-tr from-brand-teal/20 via-transparent to-transparent blur-[80px] pointer-events-none" />
        </Card>

        {/* 50/30/20 Strategy Breakdown */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 font-outfit">
          <div className="bg-white/20 dark:bg-slate-900/20 rounded-[1.5rem] sm:rounded-[2rem] p-4 sm:p-5 border border-white/10 text-center backdrop-blur-sm">
            <p className="text-[7px] sm:text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2">Needs</p>
            <p className="text-sm sm:text-lg font-black">{formatCurrency(strategy.needs).replace('.00', '')}</p>
          </div>
          <div className="bg-white/20 dark:bg-slate-900/20 rounded-[1.5rem] sm:rounded-[2rem] p-4 sm:p-5 border border-white/10 text-center backdrop-blur-sm">
            <p className="text-[7px] sm:text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2">Wants</p>
            <p className="text-sm sm:text-lg font-black">{formatCurrency(strategy.wants).replace('.00', '')}</p>
          </div>
          <div className="bg-white/20 dark:bg-slate-900/20 rounded-[1.5rem] sm:rounded-[2rem] p-4 sm:p-5 border border-white/10 text-center backdrop-blur-sm col-span-2 sm:col-span-1">
            <p className="text-[7px] sm:text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2">Savings</p>
            <p className="text-sm sm:text-lg font-black text-brand-green">{formatCurrency(strategy.savings).replace('.00', '')}</p>
          </div>
        </div>

        {/* Chart & Insights Section */}
        {chartData.length > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="grid grid-cols-1 gap-6"
          >
            <div className="bg-white/40 dark:bg-slate-900/10 backdrop-blur-md rounded-[2.5rem] p-4 border border-white/10 h-56 relative overflow-hidden">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={85}
                    paddingAngle={8}
                    dataKey="value"
                    animationDuration={1500}
                    stroke="none"
                  >
                    {chartData.map((_entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: '24px',
                      border: 'none',
                      boxShadow: '0 20px 50px rgba(0,0,0,0.1)',
                      backgroundColor: 'rgba(255, 255, 255, 0.9)',
                      padding: '12px 20px'
                    }}
                    itemStyle={{ fontWeight: 'bold' }}
                    formatter={(value: any) => formatCurrency(value || 0)}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-slate-400">Activity</p>
                <p className="text-2xl font-black">{Math.round((totalSpent / weeklyIncome) * 100)}%</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Expenses List section */}
        <div className="pb-10">
          <div className="flex items-center justify-between mb-6 px-2">
            <h3 className="text-xs font-black uppercase tracking-[0.3em] text-slate-400">Timeline</h3>
            <span className="text-[10px] bg-white/50 dark:bg-slate-800/50 px-3 py-1 rounded-full font-bold text-slate-500 uppercase">Recent</span>
          </div>
          <ExpenseList dateRange={dateRange} onEdit={handleEdit} />
        </div>
      </div>

      {/* Primary Floating Action Button */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50">
        <motion.button
          whileHover={{ scale: 1.05, y: -4 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => { setEditingExpense(undefined); setIsFormOpen(true); }}
          className="w-16 h-16 bg-brand-green text-slate-900 rounded-[2rem] shadow-2xl shadow-brand-green/40 flex items-center justify-center"
        >
          <Plus size={32} strokeWidth={3} />
        </motion.button>
      </div>

      {/* Expense Modal */}
      <AnimatePresence>
        {isFormOpen && (
          <ExpenseForm
            onClose={() => setIsFormOpen(false)}
            editingExpense={editingExpense}
          />
        )}
      </AnimatePresence>
    </Layout>
  );
}

export default App;
