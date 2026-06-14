export type TransactionType = "income" | "expense";

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  description: string;
  category: string;
  date: string; // ISO date string
}

export interface Budget {
  category: string;
  limit: number;
}

export interface Settings {
  currency: string;
  theme: "light" | "dark";
  budgets: Budget[];
}

// Categories list for auto-complete and UI
export const EXPENSE_CATEGORIES = [
  "Food",
  "Transport",
  "Shopping",
  "Bills",
  "Entertainment",
  "Health",
  "Other"
];

export const INCOME_CATEGORIES = [
  "Salary",
  "Freelance",
  "Investments",
  "Gift",
  "Other"
];
