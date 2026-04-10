import { Expense, Budget, Insight } from '../types';
import { subDays, formatISO } from 'date-fns';

const today = new Date();

export const mockExpenses: Expense[] = [
  { id: 'inc1', amount: 3000.00, category: 'Salary', date: formatISO(today), notes: 'Monthly Salary', type: 'income' },
  { id: '1', amount: 12.50, category: 'Food', date: formatISO(today), notes: 'Lunch at cafe', type: 'expense' },
  { id: '2', amount: 45.00, category: 'Transport', date: formatISO(today), notes: 'Gas', type: 'expense' },
  { id: '3', amount: 120.00, category: 'Shopping', date: formatISO(subDays(today, 1)), notes: 'Groceries', type: 'expense' },
  { id: '4', amount: 14.99, category: 'Bills', date: formatISO(subDays(today, 2)), notes: 'Netflix', isRecurring: true, type: 'expense' },
  { id: '5', amount: 9.99, category: 'Bills', date: formatISO(subDays(today, 2)), notes: 'Spotify', isRecurring: true, type: 'expense' },
  { id: '6', amount: 35.00, category: 'Entertainment', date: formatISO(subDays(today, 3)), notes: 'Movie tickets', type: 'expense' },
  { id: '7', amount: 8.50, category: 'Food', date: formatISO(subDays(today, 4)), notes: 'Coffee', type: 'expense' },
  { id: 'inc2', amount: 150.00, category: 'Freelance', date: formatISO(subDays(today, 5)), notes: 'Design Work', type: 'income' },
];

export const mockBudgets: Budget[] = [
  { category: 'Food', limit: 400, spent: 250 },
  { category: 'Shopping', limit: 300, spent: 120 },
  { category: 'Entertainment', limit: 150, spent: 140 },
  { category: 'Transport', limit: 200, spent: 45 },
  { category: 'Rent', limit: 1000, spent: 1000 },
  { category: 'Insurance', limit: 150, spent: 0 },
  { category: 'Vegetables', limit: 100, spent: 40 },
  { category: 'Medicines', limit: 50, spent: 10 },
];

export const mockInsights: Insight[] = [
  {
    id: '1',
    title: 'Spending is on track',
    description: 'You are 15% below your typical spending for this time of month.',
    type: 'success'
  },
  {
    id: '2',
    title: 'Entertainment budget alert',
    description: 'You have $10 left in your Entertainment budget.',
    type: 'warning'
  },
  {
    id: '3',
    title: 'Upcoming recurring charge',
    description: 'Netflix ($14.99) is due tomorrow.',
    type: 'info'
  }
];
