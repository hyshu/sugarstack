import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

interface LoadingOverlayProps {
  imageSrc: string;
}

const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ imageSrc }) => {
  const [tipIndex, setTipIndex] = useState(0);

  const tips = [
    "Analyzing sweetness levels...",
    "Identifying hidden sugars...",
    "Consulting the nutrition database...",
    "Calculating grams..."
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setTipIndex(prev => (prev + 1) % tips.length);
    }, 2000);
    return () => clearInterval(interval);
  }, [tips.length]);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/95 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-white">
      <div className="w-32 h-32 rounded-2xl overflow-hidden mb-8 border-4 border-white/10 shadow-2xl relative">
        <img src={imageSrc} alt="Analyzing" className="w-full h-full object-cover opacity-75" />
        <div className="absolute inset-0 flex items-center justify-center bg-black/30">
          <Loader2 className="w-10 h-10 animate-spin text-pink-400" />
        </div>
      </div>
      
      <h2 className="text-2xl font-bold mb-2">Analyzing</h2>
      <p className="text-slate-400 text-center animate-pulse">{tips[tipIndex]}</p>
    </div>
  );
};

export default LoadingOverlay;
