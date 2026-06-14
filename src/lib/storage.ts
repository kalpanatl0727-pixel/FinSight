import { Transaction, Settings, Budget } from "@/types";

const TRANSACTIONS_KEY = "finsight_transactions";
const SETTINGS_KEY = "finsight_settings";

const defaultSettings: Settings = {
  currency: "₹",
  theme: "light",
  budgets: [],
};

// --- Transactions ---

export const getTransactions = (): Transaction[] => {
  if (typeof window === "undefined") return [];
  try {
    const data = localStorage.getItem(TRANSACTIONS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Failed to parse transactions from local storage", error);
    return [];
  }
};

export const saveTransactions = (transactions: Transaction[]): void => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions));
    // Dispatch a custom event to notify other components/hooks
    window.dispatchEvent(new Event("finsight_transactions_updated"));
  } catch (error) {
    console.error("Failed to save transactions to local storage", error);
  }
};

export const addTransaction = (transaction: Transaction): void => {
  const transactions = getTransactions();
  saveTransactions([transaction, ...transactions]);
};

export const updateTransaction = (updated: Transaction): void => {
  const transactions = getTransactions();
  const index = transactions.findIndex((t) => t.id === updated.id);
  if (index !== -1) {
    transactions[index] = updated;
    saveTransactions(transactions);
  }
};

export const deleteTransaction = (id: string): void => {
  const transactions = getTransactions();
  saveTransactions(transactions.filter((t) => t.id !== id));
};

export const clearAllData = (): void => {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TRANSACTIONS_KEY);
  localStorage.removeItem(SETTINGS_KEY);
  window.dispatchEvent(new Event("finsight_transactions_updated"));
  window.dispatchEvent(new Event("finsight_settings_updated"));
};

// --- Settings ---

export const getSettings = (): Settings => {
  if (typeof window === "undefined") return defaultSettings;
  try {
    const data = localStorage.getItem(SETTINGS_KEY);
    return data ? { ...defaultSettings, ...JSON.parse(data) } : defaultSettings;
  } catch (error) {
    console.error("Failed to parse settings from local storage", error);
    return defaultSettings;
  }
};

export const saveSettings = (settings: Settings): void => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    window.dispatchEvent(new Event("finsight_settings_updated"));
  } catch (error) {
    console.error("Failed to save settings to local storage", error);
  }
};

export const updateBudget = (budget: Budget): void => {
  const settings = getSettings();
  const existingIndex = settings.budgets.findIndex(b => b.category === budget.category);
  
  let newBudgets = [...settings.budgets];
  if (existingIndex >= 0) {
    newBudgets[existingIndex] = budget;
  } else {
    newBudgets.push(budget);
  }
  
  saveSettings({ ...settings, budgets: newBudgets });
};
