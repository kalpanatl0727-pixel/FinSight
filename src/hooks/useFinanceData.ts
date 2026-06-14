import { useState, useEffect } from "react";
import { Transaction, Settings } from "@/types";
import { getTransactions, getSettings } from "@/lib/storage";

export function useFinanceData() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [settings, setSettings] = useState<Settings>({
    currency: "₹",
    theme: "light",
    budgets: [],
  });
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Initial load
    setTransactions(getTransactions());
    setSettings(getSettings());
    setIsLoaded(true);

    // Setup listeners
    const handleTransactionsUpdated = () => setTransactions(getTransactions());
    const handleSettingsUpdated = () => setSettings(getSettings());

    window.addEventListener("finsight_transactions_updated", handleTransactionsUpdated);
    window.addEventListener("finsight_settings_updated", handleSettingsUpdated);

    return () => {
      window.removeEventListener("finsight_transactions_updated", handleTransactionsUpdated);
      window.removeEventListener("finsight_settings_updated", handleSettingsUpdated);
    };
  }, []);

  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = totalIncome - totalExpenses;

  // Group expenses by category
  const expensesByCategory = transactions
    .filter((t) => t.type === "expense")
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);

  const chartData = Object.keys(expensesByCategory).map((category) => ({
    name: category,
    value: expensesByCategory[category],
  }));

  return {
    transactions,
    settings,
    isLoaded,
    summary: {
      totalIncome,
      totalExpenses,
      balance,
    },
    chartData,
  };
}
