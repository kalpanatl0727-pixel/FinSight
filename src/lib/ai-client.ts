import { Transaction, EXPENSE_CATEGORIES } from "@/types";

export const getAIInsight = async (transactions: Transaction[]) => {
  try {
    const prompt = `Analyze these transactions and provide ONE short, insightful, and encouraging financial tip (max 2 sentences). For example, "You spent 20% less on food this week! Keep it up." or "Most of your expenses are in Shopping, consider a budget."`;
    
    const response = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, context: { transactions } }),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || "API Error");
    }
    const data = await response.json();
    return data.text;
  } catch (error: any) {
    console.error("Failed to get AI insight", error);
    return `Error: ${error.message}`;
  }
};

export const suggestCategory = async (description: string): Promise<string> => {
  try {
    const prompt = `Given the transaction description "${description}", which of the following categories best matches it? Return ONLY the category name exactly as written. Categories: ${EXPENSE_CATEGORIES.join(", ")}. If none match, return "Other".`;
    
    const response = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt }),
    });

    if (!response.ok) throw new Error("API Error");
    const data = await response.json();
    
    // Clean up response
    const suggested = data.text.trim();
    if (EXPENSE_CATEGORIES.includes(suggested)) {
      return suggested;
    }
    return "Other";
  } catch (error) {
    console.error("Failed to suggest category", error);
    return "Other";
  }
};

export const askFinSight = async (question: string, transactions: Transaction[]) => {
  try {
    const prompt = `User asks: "${question}". Answer this question directly and concisely based on the user's transaction data provided in the context.`;
    
    const response = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, context: { transactions } }),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || "API Error");
    }
    const data = await response.json();
    return data.text;
  } catch (error: any) {
    console.error("Failed to ask FinSight", error);
    return `API Key Error: ${error.message}`;
  }
};
