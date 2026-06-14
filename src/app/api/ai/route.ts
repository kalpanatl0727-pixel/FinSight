import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize Gemini SDK.
// Ensure GEMINI_API_KEY is available in the environment variables.
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(req: NextRequest) {
  try {
    const { prompt, context } = await req.json();

    if (!prompt) {
      return NextResponse.json(
        { error: "Prompt is required" },
        { status: 400 }
      );
    }

    // --- MOCK MODE FOR UNIVERSITY CAPSTONE ---
    // Simulates AI responses without needing an actual Gemini API key.
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));

    let responseText = "I see! Based on your financial data, keeping a close eye on your highest expenses will help you save more.";

    const lowerPrompt = prompt.toLowerCase();

    // Mock: Auto-categorization
    if (lowerPrompt.includes("swiggy") || lowerPrompt.includes("zomato") || lowerPrompt.includes("pizza") || lowerPrompt.includes("food")) {
      responseText = "Food";
    } else if (lowerPrompt.includes("uber") || lowerPrompt.includes("ola") || lowerPrompt.includes("train") || lowerPrompt.includes("petrol")) {
      responseText = "Transport";
    } else if (lowerPrompt.includes("amazon") || lowerPrompt.includes("flipkart") || lowerPrompt.includes("clothes")) {
      responseText = "Shopping";
    } else if (lowerPrompt.includes("electricity") || lowerPrompt.includes("wifi") || lowerPrompt.includes("rent")) {
      responseText = "Bills";
    } else if (lowerPrompt.includes("movie") || lowerPrompt.includes("netflix") || lowerPrompt.includes("spotify")) {
      responseText = "Entertainment";
    } else if (lowerPrompt.includes("doctor") || lowerPrompt.includes("medicine")) {
      responseText = "Health";
    } else if (lowerPrompt.includes("category best matches it? return only the category name")) {
      responseText = "Other"; // Fallback for auto-categorize
    }
    
    // Mock: Daily insight
    else if (lowerPrompt.includes("one short, insightful, and encouraging financial tip")) {
      if (context && context.transactions && context.transactions.length > 0) {
        responseText = "You're doing great! Try to reduce your dining expenses this week to save an extra ₹500.";
      } else {
        responseText = "Start adding your daily expenses to see your personalized AI financial tips here!";
      }
    }
    
    // Mock: Ask FinSight Q&A
    else if (lowerPrompt.includes("monthly summary")) {
      responseText = "This month you've kept your expenses well within limits. Your main spending was on Food and Transport. Consider setting a strict budget for Shopping next month!";
    } else if (lowerPrompt.includes("suggest a budget")) {
      responseText = "Based on your recent habits, I suggest budgeting ₹5,000 for Food, ₹2,000 for Transport, and keeping ₹3,000 for Shopping.";
    } else if (lowerPrompt.includes("where am i spending the most")) {
      responseText = "Looking at your data, you are currently spending the most on Food and Bills. Try cooking at home more often to cut down Food costs.";
    }

    return NextResponse.json({ text: responseText });
  } catch (error) {
    console.error("Mock API Error:", error);
    return NextResponse.json(
      { error: "Failed to generate AI response" },
      { status: 500 }
    );
  }
}
