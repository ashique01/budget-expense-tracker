import {
    startOfWeek,
    endOfWeek,
    format,
    differenceInDays,
} from 'date-fns';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Australian weekly logic: Week starts on Monday
 */
export const getWeekRange = (date: Date = new Date()) => {
    const start = startOfWeek(date, { weekStartsOn: 1 });
    const end = endOfWeek(date, { weekStartsOn: 1 });
    return { start, end };
};

export const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-AU', {
        style: 'currency',
        currency: 'AUD',
    }).format(amount);
};

export const formatDate = (date: Date | number) => {
    return format(date, 'EEE, d MMM');
};

export const getWeekLabel = (date: Date) => {
    const { start, end } = getWeekRange(date);
    return `${format(start, 'd MMM')} - ${format(end, 'd MMM')}`;
};

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export const categories = [
    'Food',
    'Transport',
    'Rent',
    'Bills',
    'Study',
    'Health',
    'Miscellaneous'
];

/**
 * Intelligent Budgeting Algorithm: 50/30/20 Rule
 */
export const calculateBudgetStrategy = (weeklyIncome: number) => {
    return {
        needs: weeklyIncome * 0.5,
        wants: weeklyIncome * 0.3,
        savings: weeklyIncome * 0.2
    };
};

/**
 * Dynamic Daily Safe-to-Spend Calculation
 */
export const calculateDailyAllowance = (remainingBalance: number, endDate: Date) => {
    const now = new Date();
    const daysRemaining = Math.max(1, differenceInDays(endDate, now) + 1);
    return Math.max(0, remainingBalance / daysRemaining);
};

/**
 * Spending Velocity Check
 */
export const getSpendingInsight = (totalSpent: number, weeklyIncome: number, dayOfWeek: number) => {
    const expectedProgress = (dayOfWeek + 1) / 7;
    const actualProgress = totalSpent / weeklyIncome;

    if (actualProgress > expectedProgress + 0.1) return "Faster than average";
    if (actualProgress < expectedProgress - 0.1) return "Excellent control";
    return "On track";
};
