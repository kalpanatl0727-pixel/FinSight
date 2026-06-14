"use client";

import { useState } from "react";
import { useFinanceData } from "@/hooks/useFinanceData";
import { askFinSight } from "@/lib/ai-client";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Sparkles, Send, Loader2, Bot } from "lucide-react";

export default function InsightsPage() {
  const { transactions, isLoaded } = useFinanceData();
  const [question, setQuestion] = useState("");
  const [chatHistory, setChatHistory] = useState<{role: 'user' | 'ai', text: string}[]>([
    { role: 'ai', text: "Hello! I'm your FinSight AI assistant. Ask me anything about your spending, like 'How much did I spend on food this month?' or 'Where can I cut costs?'" }
  ]);
  const [isLoading, setIsLoading] = useState(false);

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || isLoading) return;

    const userQ = question;
    setQuestion("");
    setChatHistory(prev => [...prev, { role: 'user', text: userQ }]);
    setIsLoading(true);

    const answer = await askFinSight(userQ, transactions);
    
    setChatHistory(prev => [...prev, { role: 'ai', text: answer }]);
    setIsLoading(false);
  };

  const handleQuickAction = (q: string) => {
    setQuestion(q);
  };

  if (!isLoaded) return <div className="p-8">Loading insights...</div>;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6 h-screen flex flex-col">
      <header className="shrink-0 mb-4">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Sparkles className="w-8 h-8 text-accent" /> AI Insights
        </h1>
        <p className="text-slate-500">Ask questions about your financial data.</p>
      </header>

      <Card className="flex-1 flex flex-col min-h-0">
        <CardContent className="flex-1 flex flex-col p-0 min-h-0">
          
          {/* Chat History */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {chatHistory.map((msg, i) => (
              <div key={i} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-accent/20 text-accent'
                }`}>
                  {msg.role === 'user' ? 'U' : <Bot className="w-5 h-5" />}
                </div>
                <div className={`px-4 py-3 rounded-2xl max-w-[80%] ${
                  msg.role === 'user' 
                    ? 'bg-primary text-primary-foreground rounded-tr-sm' 
                    : 'bg-slate-100 dark:bg-slate-800 rounded-tl-sm whitespace-pre-wrap'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-accent/20 text-accent flex items-center justify-center shrink-0">
                  <Bot className="w-5 h-5" />
                </div>
                <div className="px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 rounded-tl-sm flex items-center gap-2 text-slate-500">
                  <Loader2 className="w-4 h-4 animate-spin" /> Thinking...
                </div>
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="px-6 py-2 flex gap-2 overflow-x-auto shrink-0 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" size="sm" onClick={() => handleQuickAction("Generate a monthly summary")}>
              Monthly Summary
            </Button>
            <Button variant="outline" size="sm" onClick={() => handleQuickAction("Suggest a budget for next month")}>
              Suggest Budget
            </Button>
            <Button variant="outline" size="sm" onClick={() => handleQuickAction("Where am I spending the most?")}>
              Top Expenses
            </Button>
          </div>

          {/* Input Form */}
          <form onSubmit={handleAsk} className="p-4 shrink-0 bg-slate-50 dark:bg-slate-900/50 rounded-b-2xl border-t border-slate-200 dark:border-slate-800">
            <div className="flex gap-2">
              <Input 
                placeholder="Ask FinSight..." 
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                className="bg-white dark:bg-slate-800"
              />
              <Button type="submit" size="icon" disabled={!question.trim() || isLoading}>
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </form>

        </CardContent>
      </Card>
    </div>
  );
}
