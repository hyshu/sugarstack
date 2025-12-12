import React, { useState } from 'react';
import { AnalysisResult } from '../types';
import { Check, X, Edit2 } from 'lucide-react';

interface ConfirmationModalProps {
  result: AnalysisResult;
  imageSrc: string;
  onConfirm: (finalData: AnalysisResult) => void;
  onCancel: () => void;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({ result, imageSrc, onConfirm, onCancel }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [foodName, setFoodName] = useState(result.foodName);
  const [sugarGrams, setSugarGrams] = useState(result.sugarGrams.toString());

  const handleSave = () => {
    onConfirm({
      ...result,
      foodName,
      sugarGrams: parseFloat(sugarGrams) || 0
    });
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header Image */}
        <div className="h-48 bg-slate-100 relative shrink-0">
          <img src={imageSrc} alt="Preview" className="w-full h-full object-cover" />
          <button 
            onClick={onCancel}
            className="absolute top-4 left-4 bg-white/20 backdrop-blur-md p-2 rounded-full text-white hover:bg-white/30 transition"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto">
          <div className="flex justify-between items-start mb-4">
             <div>
               <h2 className="text-sm font-semibold text-pink-500 uppercase tracking-wider mb-1">Detected</h2>
               {isEditing ? (
                 <input 
                  type="text" 
                  value={foodName}
                  // Fix: Cast target to any to access value property
                  onChange={(e) => setFoodName((e.target as any).value)}
                  className="text-2xl font-bold text-slate-800 border-b-2 border-pink-200 focus:border-pink-500 outline-none w-full"
                 />
               ) : (
                 <h1 className="text-2xl font-bold text-slate-800">{foodName}</h1>
               )}
             </div>
             <button 
              onClick={() => setIsEditing(!isEditing)}
              className="text-slate-400 hover:text-pink-500 transition"
             >
               <Edit2 size={18} />
             </button>
          </div>

          <div className="bg-slate-50 rounded-xl p-4 mb-6 border border-slate-100">
             <div className="flex justify-between items-center mb-2">
               <span className="text-slate-500 font-medium">Sugar Content</span>
               <div className="flex items-baseline gap-1">
                 {isEditing ? (
                   <input 
                    type="number" 
                    value={sugarGrams}
                    // Fix: Cast target to any to access value property
                    onChange={(e) => setSugarGrams((e.target as any).value)}
                    className="text-3xl font-black text-slate-900 bg-white border rounded px-2 w-24 text-right"
                   />
                 ) : (
                   <span className="text-3xl font-black text-slate-900">{sugarGrams}</span>
                 )}
                 <span className="text-slate-500 font-medium">g</span>
               </div>
             </div>
             <p className="text-xs text-slate-400 leading-relaxed border-t border-slate-200 pt-2 mt-2">
               {result.explanation}
             </p>
          </div>

          <button 
            onClick={handleSave}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95 shadow-lg shadow-slate-900/20"
          >
            <Check size={20} />
            <span>Add to Stack</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;