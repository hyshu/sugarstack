import React, { useState, useEffect } from 'react';
import { SugarEntry, AnalysisResult } from './types';
import * as storage from './services/storageService';
import * as gemini from './services/geminiService';
import SugarChart from './components/SugarChart';
import EntryList from './components/EntryList';
import CameraInput from './components/CameraInput';
import LoadingOverlay from './components/LoadingOverlay';
import ConfirmationModal from './components/ConfirmationModal';
import SugarCubesVisualizer from './components/SugarCubesVisualizer';
import AdviceModal from './components/AdviceModal';
import { Target, AlertCircle, Box, Trash2, Sparkles, ChevronRight } from 'lucide-react';

// Use a unique ID generator
const generateId = () => Math.random().toString(36).substr(2, 9);

function App() {
  const [entries, setEntries] = useState<SugarEntry[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showVisualizer, setShowVisualizer] = useState(false);
  const [showAdvice, setShowAdvice] = useState(false);

  useEffect(() => {
    // Load initial data
    setEntries(storage.getEntries());
  }, []);

  const handleDelete = (id: string) => {
    const updated = storage.deleteEntry(id);
    setEntries(updated);
  };

  const handleClearHistory = () => {
    if ((window as any).confirm("Are you sure you want to clear all history? This cannot be undone.")) {
      storage.clearHistory();
      setEntries([]);
    }
  };

  const handleImageSelected = async (base64: string) => {
    setCapturedImage(base64);
    setIsAnalyzing(true);
    setError(null);

    try {
      const result = await gemini.analyzeImageForSugar(base64);
      setAnalysisResult(result);
    } catch (err) {
      setError("We couldn't analyze that image. Please try again.");
      console.error(err);
      setCapturedImage(null); // Reset to allow retry
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleConfirmEntry = (finalData: AnalysisResult) => {
    if (!capturedImage) return;

    // Use current time but on the selected date
    const now = new Date();
    const entryTimestamp = new Date(selectedDate);
    entryTimestamp.setHours(now.getHours(), now.getMinutes(), now.getSeconds());

    const newEntry: SugarEntry = {
      id: generateId(),
      timestamp: entryTimestamp.getTime(),
      foodName: finalData.foodName,
      sugarGrams: finalData.sugarGrams,
      explanation: finalData.explanation,
      thumbnail: capturedImage
    };

    const updated = storage.saveEntry(newEntry);
    setEntries(updated);
    
    // Reset states
    setCapturedImage(null);
    setAnalysisResult(null);

    // Show visualizer automatically after adding
    setShowVisualizer(true);
  };

  const handleCancelAnalysis = () => {
    setCapturedImage(null);
    setAnalysisResult(null);
    setError(null);
  };

  // Filter entries for the selected date
  const displayedEntries = entries.filter(e => 
    new Date(e.timestamp).toDateString() === selectedDate.toDateString()
  );

  // Calculate totals for the selected date
  const displayedDateTotal = displayedEntries.reduce((sum, e) => sum + e.sugarGrams, 0);

  const isToday = new Date().toDateString() === selectedDate.toDateString();
  const dateLabel = isToday ? "Today's" : `${selectedDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}'s`;
  const buttonLabel = isToday 
    ? "Scan Food" 
    : `Scan Food (${selectedDate.getMonth() + 1}/${selectedDate.getDate()})`;

  return (
    <div className="min-h-screen bg-slate-50 pb-safe">
      {/* Header */}
      <header className="bg-white sticky top-0 z-30 border-b border-slate-100 shadow-sm px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-pink-500 rounded-lg flex items-center justify-center text-white font-bold text-lg transform rotate-3">
            S
          </div>
          <h1 className="text-xl font-black tracking-tight text-slate-900">Sugar Stack</h1>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 py-6">
        
        {/* Error Toast */}
        {error && (
          <div className="mb-4 bg-red-50 border border-red-100 text-red-600 p-4 rounded-xl flex items-center gap-3">
            <AlertCircle size={20} />
            <p className="text-sm font-medium">{error}</p>
            <button onClick={() => setError(null)} className="ml-auto text-red-400 hover:text-red-700">X</button>
          </div>
        )}

        {/* Dashboard Cards */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between h-40 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
              <Target size={64} className="text-pink-500" />
            </div>
            <div>
              <span className="text-sm font-medium text-slate-500">{dateLabel} Intake</span>
              <div className="mt-1">
                <span className="text-4xl font-black text-slate-900">{Math.round(displayedDateTotal)}</span>
                <span className="text-slate-400 text-sm font-medium ml-1">g</span>
              </div>
            </div>
            
            <button 
              onClick={() => setShowVisualizer(true)}
              className="mt-2 text-xs font-bold text-pink-500 hover:text-pink-600 flex items-center gap-1 bg-pink-50 w-fit px-2 py-1.5 rounded-md transition-colors"
            >
              <Box size={14} />
              Visualize 3D
            </button>
          </div>
          
          <div className="bg-slate-900 p-5 rounded-2xl shadow-sm shadow-slate-900/10 flex flex-col justify-between h-40">
            <div>
                <span className="text-sm font-medium text-slate-400">Status</span>
                <div className="flex items-center gap-2 mt-1">
                <div className={`w-3 h-3 rounded-full ${displayedDateTotal > 50 ? 'bg-red-500 animate-pulse' : 'bg-green-500'}`}></div>
                <span className="text-white font-bold">
                    {displayedDateTotal > 50 ? 'High' : displayedDateTotal > 25 ? 'Moderate' : 'Good'}
                </span>
                </div>
            </div>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Daily Limit: ~50g<br/>
                <span className="text-slate-600">Keep it up!</span>
            </p>
          </div>
        </div>

        {/* Chart */}
        <div className="mb-8">
           <SugarChart 
             entries={entries} 
             selectedDate={selectedDate}
             onDateSelect={setSelectedDate}
           />
        </div>

        {/* AI Advice Banner - Cleaner Design */}
        <button
          onClick={() => setShowAdvice(true)}
          disabled={entries.length === 0}
          className="w-full mb-8 bg-white border border-purple-100 p-4 rounded-2xl shadow-sm flex items-center justify-between group transition-all hover:border-purple-200 hover:shadow-md active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none disabled:hover:border-purple-100 disabled:active:scale-100"
        >
          <div className="flex items-center gap-4">
            <div className={`bg-purple-50 p-3 rounded-xl text-purple-600 ${entries.length > 0 ? 'group-hover:bg-purple-100' : ''} transition-colors`}>
              <Sparkles size={20} />
            </div>
            <div className="text-left">
              <h3 className="font-bold text-slate-800 text-sm">Get AI Health Insights</h3>
              <p className="text-slate-500 text-xs mt-0.5">
                {entries.length > 0 ? "Analyze your sugar history" : "Log data to unlock insights"}
              </p>
            </div>
          </div>
          <div className="text-slate-300 group-hover:text-purple-400 transition-colors">
            {entries.length > 0 && <ChevronRight size={20} />}
          </div>
        </button>

        {/* Entries Header */}
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800">
             {isToday ? "Recent Stacks" : `Stacks for ${selectedDate.getMonth() + 1}/${selectedDate.getDate()}`}
          </h2>
          <div className="flex items-center gap-2">
            {/* Show Clear button only if there are entries to clear and it is today (or allow clearing history generally) */}
            {entries.length > 0 && (
              <button 
                onClick={handleClearHistory}
                className="text-xs font-semibold text-red-400 hover:text-red-600 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1"
              >
                Clear All
              </button>
            )}
            <span className="text-xs font-semibold text-slate-400 bg-slate-100 px-2 py-1.5 rounded-lg min-w-[3rem] text-center">
                {displayedEntries.length}
            </span>
          </div>
        </div>
        
        {/* Filtered Entry List */}
        <EntryList entries={displayedEntries} onDelete={handleDelete} />

      </main>

      {/* Floating Action Button Location - Sticky Bottom */}
      <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-slate-50 via-slate-50/90 to-transparent z-20 pointer-events-none flex justify-center">
         <div className="pointer-events-auto shadow-2xl shadow-pink-500/20 rounded-full">
            <CameraInput 
              onImageSelected={handleImageSelected} 
              buttonLabel={buttonLabel}
            />
         </div>
      </div>

      {/* Modals & Overlays */}
      {isAnalyzing && capturedImage && (
        <LoadingOverlay imageSrc={capturedImage} />
      )}

      {analysisResult && capturedImage && !isAnalyzing && (
        <ConfirmationModal 
          result={analysisResult} 
          imageSrc={capturedImage} 
          onConfirm={handleConfirmEntry}
          onCancel={handleCancelAnalysis}
        />
      )}

      {showVisualizer && (
        <SugarCubesVisualizer 
          totalSugarGrams={displayedDateTotal} 
          onClose={() => setShowVisualizer(false)} 
        />
      )}

      {showAdvice && (
        <AdviceModal 
          entries={entries} 
          onClose={() => setShowAdvice(false)} 
        />
      )}

    </div>
  );
}

export default App;