"use client";

import { useState, useEffect } from "react";
import { useFinanceData } from "@/hooks/useFinanceData";
import { saveSettings, clearAllData } from "@/lib/storage";
import { EXPENSE_CATEGORIES } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import { Moon, Sun, Download, Trash2, Settings2 } from "lucide-react";

export default function SettingsPage() {
  const { settings, transactions, isLoaded } = useFinanceData();
  const [theme, setTheme] = useState(settings.theme);
  const [currency, setCurrency] = useState(settings.currency);

  useEffect(() => {
    if (isLoaded) {
      setTheme(settings.theme);
      setCurrency(settings.currency);
      // Apply theme to document
      if (settings.theme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
      } else {
        document.documentElement.removeAttribute('data-theme');
      }
    }
  }, [isLoaded, settings.theme, settings.currency]);

  const handleSavePreferences = () => {
    saveSettings({ ...settings, theme, currency });
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  };

  const handleExportCSV = () => {
    if (transactions.length === 0) {
      alert("No data to export");
      return;
    }
    const headers = ["ID,Date,Type,Category,Amount,Description"];
    const rows = transactions.map(t => 
      `${t.id},${t.date},${t.type},${t.category},${t.amount},"${t.description.replace(/"/g, '""')}"`
    );
    const csvContent = headers.concat(rows).join("\n");
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "finsight_transactions.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleClearData = () => {
    if (confirm("Are you sure you want to delete ALL your financial data? This action cannot be undone.")) {
      clearAllData();
      alert("Data cleared successfully.");
    }
  };

  if (!isLoaded) return <div className="p-8">Loading settings...</div>;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <header className="mb-8">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Settings2 className="w-8 h-8" /> Settings
        </h1>
        <p className="text-slate-500">Manage your preferences and data.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Preferences */}
        <Card>
          <CardHeader>
            <CardTitle>Preferences</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Currency Symbol</label>
              <Select value={currency} onChange={e => setCurrency(e.target.value)}>
                <option value="₹">₹ (INR)</option>
                <option value="$">$ (USD)</option>
                <option value="€">€ (EUR)</option>
                <option value="£">£ (GBP)</option>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Theme</label>
              <div className="flex gap-2">
                <Button 
                  variant={theme === 'light' ? 'default' : 'outline'}
                  onClick={() => setTheme('light')}
                  className="flex-1 gap-2"
                >
                  <Sun className="w-4 h-4" /> Light
                </Button>
                <Button 
                  variant={theme === 'dark' ? 'default' : 'outline'}
                  onClick={() => setTheme('dark')}
                  className="flex-1 gap-2"
                >
                  <Moon className="w-4 h-4" /> Dark
                </Button>
              </div>
            </div>
            <Button onClick={handleSavePreferences} className="w-full mt-4">
              Save Preferences
            </Button>
          </CardContent>
        </Card>

        {/* Data Management */}
        <Card>
          <CardHeader>
            <CardTitle>Data Management</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 space-y-2">
              <h4 className="font-medium">Export Data</h4>
              <p className="text-sm text-slate-500">Download all your transactions as a CSV file for your records.</p>
              <Button variant="outline" onClick={handleExportCSV} className="w-full gap-2 mt-2">
                <Download className="w-4 h-4" /> Export CSV
              </Button>
            </div>

            <div className="p-4 rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-900/10 space-y-2">
              <h4 className="font-medium text-red-600 dark:text-red-400">Danger Zone</h4>
              <p className="text-sm text-red-500/80">Permanently delete all your local data. This cannot be reversed.</p>
              <Button variant="destructive" onClick={handleClearData} className="w-full gap-2 mt-2">
                <Trash2 className="w-4 h-4" /> Clear All Data
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
