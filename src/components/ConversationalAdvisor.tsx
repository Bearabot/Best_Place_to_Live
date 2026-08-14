import React, { useState } from 'react';
import { Sparkles, Send, RefreshCw, Calculator, ArrowRight, Bot, Compass, TrendingUp } from 'lucide-react';
import { SearchQuery } from '../types';

interface ConversationalAdvisorProps {
  currentQuery: SearchQuery;
  onQueryRefined: (updatedQuery: SearchQuery, explanation?: string) => void;
  onOpenRentVsBuy: () => void;
}

export const ConversationalAdvisor: React.FC<ConversationalAdvisorProps> = ({
  currentQuery,
  onQueryRefined,
  onOpenRentVsBuy,
}) => {
  const [promptInput, setPromptInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastAdvisorMessage, setLastAdvisorMessage] = useState<string | null>(null);

  const quickPrompts = [
    { label: '💰 Cheaper alternatives', query: 'Show me cheaper alternatives with good transit links' },
    { label: '🚀 Prioritise commute', query: 'Prioritise direct commute to my workplace above all else' },
    { label: '📈 Increase budget to $2.5m', query: 'What if I increase the budget to $2.5m for larger units?' },
    { label: '🔄 Compare against renting', query: 'Compare this profile against renting', isRentVsBuy: true },
    { label: '💎 Undervalued psf', query: 'Which of these neighbourhoods looks most undervalued vs island benchmarks?' },
  ];

  const handleSendPrompt = async (textToSend: string) => {
    const cleanText = textToSend.trim();
    if (!cleanText || isProcessing) return;

    // Check if user clicked rent vs buy prompt
    if (cleanText.toLowerCase().includes('rent vs buy') || cleanText.toLowerCase().includes('against renting')) {
      onOpenRentVsBuy();
      return;
    }

    setIsProcessing(true);
    setLastAdvisorMessage(null);

    try {
      const res = await fetch('/api/refine-query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentQuery,
          refinementPrompt: cleanText,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.updatedQuery) {
          onQueryRefined(data.updatedQuery, data.aiExplanation);
          setLastAdvisorMessage(data.aiExplanation || `Updated search criteria based on your request.`);
          setPromptInput('');
        }
      }
    } catch (err) {
      console.error('Error refining query:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div id="conversational-advisor-card" className="bg-white rounded-3xl border border-slate-200 shadow-sm p-4 sm:p-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-xl bg-blue-600 text-white flex items-center justify-center">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-[#0F172A] uppercase tracking-wider">
              Ask WhereSG AI Advisor
            </h3>
            <p className="text-[11px] text-slate-400">
              Refine your criteria or stress-test alternatives in natural language
            </p>
          </div>
        </div>

        <button
          onClick={onOpenRentVsBuy}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100/80 border border-blue-200 rounded-xl transition-all cursor-pointer shadow-2xs self-start sm:self-auto"
        >
          <Calculator className="w-3.5 h-3.5" />
          <span>Rent vs Buy Calculator</span>
        </button>
      </div>

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendPrompt(promptInput);
        }}
        className="flex items-center gap-2 relative"
      >
        <div className="relative flex-1">
          <input
            type="text"
            value={promptInput}
            onChange={(e) => setPromptInput(e.target.value)}
            placeholder="E.g., 'Show me cheaper alternatives' or 'Prioritise commute to CBD'..."
            disabled={isProcessing}
            className="w-full pl-3.5 pr-10 py-2.5 bg-[#F8FAFC] border border-slate-200 rounded-2xl text-xs sm:text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-blue-500 focus:bg-white transition-all"
          />
          {isProcessing && (
            <div className="absolute right-3 top-3">
              <RefreshCw className="w-4 h-4 text-blue-600 animate-spin" />
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={!promptInput.trim() || isProcessing}
          className="px-4 py-2.5 bg-[#0F172A] hover:bg-slate-800 disabled:opacity-40 text-white text-xs font-bold rounded-2xl transition-all shadow-xs cursor-pointer flex items-center gap-1.5 shrink-0"
        >
          <span>Ask</span>
          <Send className="w-3 h-3" />
        </button>
      </form>

      {/* Quick Prompts */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className="text-[10px] uppercase font-bold text-slate-400 mr-1">Quick prompts:</span>
        {quickPrompts.map((qp, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => {
              if (qp.isRentVsBuy) {
                onOpenRentVsBuy();
              } else {
                setPromptInput(qp.query);
                handleSendPrompt(qp.query);
              }
            }}
            className="px-2.5 py-1 text-[11px] font-medium bg-[#F8FAFC] hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 border border-slate-200 rounded-lg text-slate-600 transition-colors cursor-pointer"
          >
            {qp.label}
          </button>
        ))}
      </div>

      {/* Advisor Feedback Note */}
      {lastAdvisorMessage && (
        <div className="mt-3 p-3 bg-blue-50/70 border border-blue-200/80 rounded-xl text-xs text-blue-900 flex items-start gap-2 animate-in fade-in">
          <Sparkles className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
          <span className="leading-relaxed">{lastAdvisorMessage}</span>
        </div>
      )}
    </div>
  );
};
