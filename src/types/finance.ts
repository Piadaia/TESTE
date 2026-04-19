export type TransactionType = 'income' | 'expense';

export type Category = 
  | 'Alimentação' 
  | 'Moradia' 
  | 'Transporte' 
  | 'Lazer' 
  | 'Saúde' 
  | 'Educação' 
  | 'Investimentos' 
  | 'Outros'
  | 'Salário'
  | 'Freelance';

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: TransactionType;
  category: Category;
  date: string;
  isFixed?: boolean;
}

export interface BudgetGoal {
  category: Category;
  limit: number;
}

export interface FinancialSummary {
  totalBalance: number;
  totalIncome: number;
  totalExpenses: number;
  fixedExpenses: number;
}
