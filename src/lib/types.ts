
export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  date: string;
  category: string;
  purpose: string;
  source: string;
  createdAt: number;
  receiptUrl?: string;
  isShared?: boolean;
}

export interface Loan {
  id: string;
  personName: string;
  totalAmount: number;
  paidAmount: number;
  date: string;
  dueDate?: string;
  note: string;
  createdAt: number;
  installmentAmount?: number;
  isShared?: boolean;
}

export interface UserSettings {
  userName: string;
  email: string;
  mobile: string;
  currency: string;
  isAdmin: boolean;
  incomeCategories: string[];
  expenseCategories: string[];
  budgets: Record<string, number>;
}
