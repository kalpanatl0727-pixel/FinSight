"use client";

import { useEffect, useState } from "react";
import { useFinanceData } from "@/hooks/useFinanceData";
import { getAIInsight } from "@/lib/ai-client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";
import { Wallet, TrendingUp, TrendingDown, Sparkles } from "lucide-react";
import { format, subMonths, isSameMonth } from "date-fns";

const COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#6366f1'];

export default function Dashboard() {
  const { transactions, settings, summary, chartData, isLoaded } = useFinanceData();
  const [aiInsight, setAiInsight] = useState<string>("Loading your personalized insight...");

  useEffect(() => {
    if (isLoaded && transactions.length > 0) {
      getAIInsight(transactions).then(setAiInsight);
    } else if (isLoaded && transactions.length === 0) {
      setAiInsight("Add some transactions to get your first AI insight!");
    }
  }, [isLoaded, transactions]);

  if (!isLoaded) return <div className="p-8">Loading dashboard...</div>;

  // Monthly data for Bar Chart (last 6 months)
  const monthlyData = Array.from({ length: 6 }).map((_, i) => {
    const d = subMonths(new Date(), 5 - i);
    const monthTransactions = transactions.filter(t => isSameMonth(new Date(t.date), d));
    return {
      name: format(d, 'MMM'),
      income: monthTransactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0),
      expense: monthTransactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0),
    };
  });

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <header className="mb-8">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-slate-500">Welcome back! Here&apos;s your financial overview.</p>
      </header>

      {/* AI Insight Card */}
      <Card className="bg-gradient-to-r from-accent/10 to-blue-500/10 border-accent/20">
        <CardContent className="p-6 flex items-start gap-4">
          <div className="p-3 rounded-full bg-accent/20 text-accent">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-semibold text-accent mb-1">AI Insight of the Day</h3>
            <p className="text-slate-600 dark:text-slate-300">{aiInsight}</p>
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-4 rounded-2xl bg-blue-500/10 text-blue-500">
              <Wallet className="w-8 h-8" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Total Balance</p>
              <h2 className="text-2xl font-bold">{settings.currency}{summary.balance.toLocaleString()}</h2>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-4 rounded-2xl bg-income/10 text-income">
              <TrendingUp className="w-8 h-8" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Total Income</p>
              <h2 className="text-2xl font-bold">{settings.currency}{summary.totalIncome.toLocaleString()}</h2>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-4 rounded-2xl bg-expense/10 text-expense">
              <TrendingDown className="w-8 h-8" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Total Expenses</p>
              <h2 className="text-2xl font-bold">{settings.currency}{summary.totalExpenses.toLocaleString()}</h2>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Spending by Category</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: number) => `${settings.currency}${value.toLocaleString()}`}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-slate-400">
                  No expense data available
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Income vs Expenses (6 Months)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip 
                    cursor={{fill: 'transparent'}}
                    formatter={(value: number) => `${settings.currency}${value.toLocaleString()}`}
                  />
                  <Bar dataKey="income" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expense" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
