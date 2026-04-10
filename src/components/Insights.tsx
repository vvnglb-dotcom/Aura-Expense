import { useState, useMemo } from 'react';
import { Sparkles, TrendingUp, TrendingDown, AlertCircle, Loader2, Bot } from 'lucide-react';
import { cn } from '../lib/utils';
import { useAppContext } from '../context/AppContext';
import { Insight } from '../types';
import { GoogleGenAI } from '@google/genai';
import Markdown from 'react-markdown';

export function Insights() {
  const { expenses, budgets } = useAppContext();
  const [aiAnalysis, setAiAnalysis] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState('');
  
  const totalSpend = expenses.reduce((sum, exp) => sum + exp.amount, 0);

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setError('');
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      const prompt = `
      Analyze the following financial data for a user.
      Provide a month-wise and category-wise analysis of their transactions.
      Provide actionable suggestions to reduce expenses.
      
      Expenses:
      ${JSON.stringify(expenses.map(e => ({ date: e.date, amount: e.amount, category: e.category, type: e.type, notes: e.notes })))}
      
      Budgets:
      ${JSON.stringify(budgets)}
      
      Format the response in Markdown. Keep it concise, helpful, and easy to read.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });

      setAiAnalysis(response.text || 'No analysis generated.');
    } catch (err: any) {
      setError(err.message || 'Failed to generate analysis.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const dynamicInsights = useMemo(() => {
    const generatedInsights: Insight[] = [];

    // 1. Top Category Insight
    const categoryTotals = expenses.reduce((acc, exp) => {
      acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
      return acc;
    }, {} as Record<string, number>);
    
    const sortedCategories = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);
    if (sortedCategories.length > 0) {
      const [topCat, topAmount] = sortedCategories[0];
      generatedInsights.push({
        id: 'top-cat',
        title: 'Top Spending Category',
        description: `You've spent the most on ${topCat} (₹${topAmount.toFixed(2)}). Keep an eye on this category!`,
        type: 'info'
      });
    }

    // 2. Budget Warnings
    budgets.forEach(b => {
      if (b.spent > b.limit) {
        generatedInsights.push({
          id: `budget-over-${b.category}`,
          title: `${b.category} Over Budget`,
          description: `You've exceeded your ${b.category} budget by ₹${(b.spent - b.limit).toFixed(2)}.`,
          type: 'warning'
        });
      } else if (b.spent > b.limit * 0.8) {
        generatedInsights.push({
          id: `budget-near-${b.category}`,
          title: `${b.category} Near Limit`,
          description: `You have ₹${(b.limit - b.spent).toFixed(2)} left in your ${b.category} budget.`,
          type: 'warning'
        });
      }
    });

    // 3. Recurring Expenses
    const recurringTotal = expenses.filter(e => e.isRecurring).reduce((sum, e) => sum + e.amount, 0);
    if (recurringTotal > 0) {
      generatedInsights.push({
        id: 'recurring',
        title: 'Recurring Expenses',
        description: `You have ₹${recurringTotal.toFixed(2)} in upcoming recurring charges tracked.`,
        type: 'info'
      });
    }

    // 4. Fallback positive insight if everything is perfect
    if (generatedInsights.length === 0 || (generatedInsights.length === 1 && generatedInsights[0].id === 'top-cat')) {
      generatedInsights.push({
        id: 'good-job',
        title: 'Looking Good!',
        description: 'Your spending is on track and you have no budget warnings. Great job!',
        type: 'success'
      });
    }

    return generatedInsights;
  }, [expenses, budgets]);

  return (
    <div className="px-6 pb-32 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h2 className="text-2xl font-extrabold text-charcoal mb-6">AI Insights</h2>

      {/* Summary Card */}
      <div className="bg-charcoal text-white rounded-[40px] p-8 shadow-xl relative overflow-hidden mb-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
        <div className="flex items-center gap-2 mb-4 text-gray-green relative z-10">
          <Sparkles size={20} />
          <span className="font-bold tracking-widest uppercase text-xs">Monthly Summary</span>
        </div>
        <p className="text-lg leading-relaxed font-medium relative z-10">
          You've spent <span className="text-white font-extrabold">₹{totalSpend.toFixed(2)}</span> so far this month. 
          {dynamicInsights.some(i => i.type === 'warning') 
            ? <span className="text-vibrant-red font-bold"> Watch out for your budgets!</span>
            : <span className="text-gray-green font-bold"> You are doing great!</span>
          }
        </p>
      </div>

      {/* Deep AI Analysis Section */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-lg text-charcoal flex items-center gap-2">
            <Bot size={20} className="text-[#3b82f6]" />
            Deep Analysis
          </h3>
          <button 
            onClick={handleAnalyze} 
            disabled={isAnalyzing}
            className="bg-[#3b82f6] text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-[#2563eb] transition-colors disabled:opacity-50"
          >
            {isAnalyzing ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
            {isAnalyzing ? 'Analyzing...' : 'Generate Report'}
          </button>
        </div>

        {error && (
          <div className="bg-vibrant-red/10 text-vibrant-red p-4 rounded-2xl text-sm font-medium mb-4">
            {error}
          </div>
        )}

        {aiAnalysis && (
          <div className="bg-white rounded-[24px] p-6 shadow-sm border border-gray-green/10 prose prose-sm max-w-none prose-headings:text-charcoal prose-p:text-charcoal/80 prose-strong:text-charcoal prose-li:text-charcoal/80">
            <div className="markdown-body">
              <Markdown>{aiAnalysis}</Markdown>
            </div>
          </div>
        )}
      </div>

      <div className="space-y-4">
        <h3 className="font-bold text-lg text-charcoal mb-2">Quick Observations</h3>
        
        {dynamicInsights.map((insight) => (
          <div key={insight.id} className="bg-white rounded-[24px] p-5 shadow-sm border border-gray-green/10 flex gap-4 items-start">
            <div className={cn(
              "p-3 rounded-2xl shrink-0",
              insight.type === 'success' && "bg-gray-green/20 text-charcoal",
              insight.type === 'warning' && "bg-orange-100 text-orange-600",
              insight.type === 'info' && "bg-blue-100 text-blue-600",
            )}>
              {insight.type === 'success' && <TrendingDown size={20} />}
              {insight.type === 'warning' && <AlertCircle size={20} />}
              {insight.type === 'info' && <TrendingUp size={20} />}
            </div>
            <div>
              <h3 className="font-bold text-charcoal mb-1">{insight.title}</h3>
              <p className="text-sm text-charcoal/70 leading-relaxed">{insight.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
