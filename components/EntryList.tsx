import React from 'react';
import { SugarEntry } from '../types';
import { Trash2, Droplet } from 'lucide-react';

interface EntryListProps {
  entries: SugarEntry[];
  onDelete: (id: string) => void;
}

const EntryList: React.FC<EntryListProps> = ({ entries, onDelete }) => {
  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center pt-12 pb-32 text-slate-400">
        <Droplet className="w-12 h-12 mb-3 opacity-20" />
        <p>No entries for this date.</p>
        <p className="text-sm opacity-60">Scan something to start stacking!</p>
      </div>
    );
  }

  return (
    <div className="space-y-3 pb-24"> 
      {/* pb-24 ensures the list isn't hidden behind the sticky footer */}
      {entries.map((entry) => (
        <div key={entry.id} className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between transition-all hover:shadow-md">
          <div className="flex items-center gap-4">
            {/* Thumbnail */}
            <div className="w-12 h-12 shrink-0 rounded-lg overflow-hidden bg-slate-100 relative">
              {entry.thumbnail ? (
                <img src={entry.thumbnail} alt={entry.foodName} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-300">
                  <Droplet size={16} />
                </div>
              )}
            </div>
            
            <div>
              <h4 className="font-semibold text-slate-800">{entry.foodName}</h4>
              <p className="text-xs text-slate-500">
                {new Date(entry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                {' • '}
                <span className="text-slate-400">{entry.explanation}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
             <div className="text-right">
                <span className={`block text-lg font-bold ${entry.sugarGrams > 20 ? 'text-red-500' : 'text-pink-500'}`}>
                  {entry.sugarGrams}g
                </span>
             </div>
             <button 
              onClick={() => onDelete(entry.id)}
              className="text-slate-300 hover:text-red-400 p-2"
              aria-label="Delete entry"
             >
               <Trash2 size={16} />
             </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default EntryList;