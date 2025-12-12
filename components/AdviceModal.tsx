import React, { useEffect, useState } from 'react';
import { SugarEntry, AdviceResult } from '../types';
import * as gemini from '../services/geminiService';
import { X, Sparkles, TrendingUp, AlertTriangle, CheckCircle2, Loader2 } from 'lucide-react';

interface AdviceModalProps {
  entries: SugarEntry[];
  onClose: () => void;
}

const AdviceModal: React.FC<AdviceModalProps> = ({ entries, onClose }) => {
  const [advice, setAdvice] = useState<AdviceResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdvice = async () => {
      try {
        const result = await gemini.generateHealthAdvice(entries);
        setAdvice(result);
      } catch (error) {
        console.error(error);
        // Fallback or error handling could go here
      } finally {
        setLoading(false);
      }
    };

    fetchAdvice();
  }, [entries]);

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-500';
    if (score >= 50) return 'text-orange-500';
    return 'text-red-500';
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 50) return 'bg-orange-500';
    return 'bg-red-500';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-6 pb-2 border-b border-slate-50 flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-800">
                <div className="bg-purple-100 p-2 rounded-xl text-purple-600">
                    <Sparkles size={20} />
                </div>
                <h2 className="text-xl font-bold">AI Health Insights</h2>
            </div>
            <button 
                onClick={onClose}
                className="p-2 hover:bg-slate-100 rounded-full text-slate-400 transition-colors"
            >
                <X size={24} />
            </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-6">
            {loading ? (
                <div className="flex flex-col items-center justify-center py-12 space-y-4 text-center">
                    <Loader2 className="w-12 h-12 text-purple-500 animate-spin" />
                    <div>
                        <h3 className="text-lg font-semibold text-slate-700">Analyzing History</h3>
                        <p className="text-sm text-slate-400">Reviewing your last 30 days...</p>
                    </div>
                </div>
            ) : advice ? (
                <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
                    
                    {/* Score Card */}
                    <div className="bg-slate-50 rounded-2xl p-6 text-center border border-slate-100 relative overflow-hidden">
                        <div className={`absolute top-0 left-0 w-full h-1 ${getScoreBg(advice.score)}`} />
                        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">Health Score</h3>
                        <div className={`text-6xl font-black ${getScoreColor(advice.score)} mb-2`}>
                            {advice.score}
                        </div>
                        <div className="inline-block bg-white px-4 py-1 rounded-full text-sm font-bold shadow-sm border border-slate-100 text-slate-700">
                            {advice.title}
                        </div>
                        <p className="mt-4 text-sm text-slate-600 leading-relaxed">
                            {advice.summary}
                        </p>
                    </div>

                    {/* Warnings */}
                    {advice.warnings.length > 0 && (
                         <div className="space-y-3">
                            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                                <AlertTriangle size={16} className="text-red-500" />
                                Attention Needed
                            </h4>
                            {advice.warnings.map((warning, i) => (
                                <div key={i} className="bg-red-50 border border-red-100 p-3 rounded-xl text-xs font-medium text-red-700 leading-relaxed">
                                    {warning}
                                </div>
                            ))}
                         </div>
                    )}

                    {/* Tips */}
                    <div className="space-y-3">
                        <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                            <TrendingUp size={16} className="text-purple-500" />
                            Smart Improvements
                        </h4>
                        <div className="grid gap-3">
                            {advice.tips.map((tip, i) => (
                                <div key={i} className="flex gap-3 items-start">
                                    <CheckCircle2 size={16} className="text-green-500 shrink-0 mt-0.5" />
                                    <p className="text-sm text-slate-600 leading-snug">{tip}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                </div>
            ) : (
                <div className="text-center py-10 text-slate-400">
                    <p>Could not generate advice. Please try again later.</p>
                </div>
            )}
        </div>
        
        {/* Footer */}
        {!loading && (
             <div className="p-4 border-t border-slate-100 bg-slate-50/50">
                <button 
                    onClick={onClose}
                    className="w-full bg-slate-900 text-white font-bold py-3 rounded-xl hover:bg-slate-800 transition-colors"
                >
                    Got it
                </button>
            </div>
        )}
      </div>
    </div>
  );
};

export default AdviceModal;