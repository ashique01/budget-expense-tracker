import Dexie, { type Table } from 'dexie';

export interface Expense {
    id?: number;
    amount: number;
    category: string;
    note: string;
    date: Date;
    timestamp: number;
}

export interface Setting {
    key: string;
    value: any;
}

export class BudgetDatabase extends Dexie {
    expenses!: Table<Expense>;
    settings!: Table<Setting>;

    constructor() {
        super('BudgetDatabase');
        this.version(1).stores({
            expenses: '++id, date, category',
            settings: 'key'
        });
    }

    async resetDatabase() {
        await Promise.all([
            this.expenses.clear(),
            this.settings.clear()
        ]);
    }
}

export const db = new BudgetDatabase();
