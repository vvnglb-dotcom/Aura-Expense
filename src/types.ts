export type Category = string;

export interface Expense {
  id: string;
  amount: number;
  category: Category;
  date: string;
  notes: string;
  isRecurring?: boolean;
  type?: 'income' | 'expense';
  hasReminder?: boolean;
  createdAt?: number;
}

export interface Budget {
  category: Category;
  limit: number;
  spent: number;
}

export interface Insight {
  id: string;
  title: string;
  description: string;
  type: 'info' | 'warning' | 'success';
}
