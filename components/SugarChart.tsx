import React, { useState, useMemo, useEffect } from 'react';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { SugarEntry } from '../types';
import { Calendar as CalendarIcon, BarChart2, ChevronLeft, ChevronRight } from 'lucide-react';

interface SugarChartProps {
  entries: SugarEntry[];
  selectedDate: Date;
  onDateSelect: (date: Date) => void;
}

const CustomTick = (props: any) => {
  const { x, y, payload, index, selectedIndex } = props;
  const isSelected = index === selectedIndex;

  return (
    <g transform={`translate(${x},${y})`}>
      <text
        x={0}
        y={0}
        dy={16}
        textAnchor="middle"
        fill={isSelected ? '#db2777' : '#94a3b8'} // Pink if selected, slate if not
        fontWeight={isSelected ? 'bold' : 'normal'}
        fontSize={10}
      >
        {payload.value}
      </text>
    </g>
  );
};

const SugarChart: React.FC<SugarChartProps> = ({ entries, selectedDate, onDateSelect }) => {
  const [viewMode, setViewMode] = useState<'WEEK' | 'MONTH'>('WEEK');
  const [currentMonth, setCurrentMonth] = useState(new Date(selectedDate));

  // Sync current calendar view if selectedDate changes drastically
  useEffect(() => {
    if (selectedDate.getMonth() !== currentMonth.getMonth() || selectedDate.getFullYear() !== currentMonth.getFullYear()) {
      setCurrentMonth(new Date(selectedDate));
    }
  }, [selectedDate]);

  // --- WEEKLY DATA PROCESSING ---
  const weeklyData = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return d;
    });

    return last7Days.map(date => {
      const dateStr = date.toLocaleDateString(undefined, { weekday: 'short' });
      const dayStart = new Date(date.setHours(0, 0, 0, 0)).getTime();
      const dayEnd = new Date(date.setHours(23, 59, 59, 999)).getTime();

      const totalSugar = entries
        .filter(e => e.timestamp >= dayStart && e.timestamp <= dayEnd)
        .reduce((sum, e) => sum + e.sugarGrams, 0);

      return {
        name: dateStr,
        sugar: totalSugar,
        fullDate: new Date(dayStart)
      };
    });
  }, [entries]);

  // --- MONTHLY DATA PROCESSING ---
  const monthlyData = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    
    const firstDayOfMonth = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const startDayOffset = firstDayOfMonth.getDay(); // 0 is Sunday

    const days = [];
    
    // Empty padding days for start of month
    for (let i = 0; i < startDayOffset; i++) {
      days.push(null);
    }

    // Actual days
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(year, month, d);
      const dayStart = new Date(year, month, d, 0, 0, 0).getTime();
      const dayEnd = new Date(year, month, d, 23, 59, 59).getTime();

      const totalSugar = entries
        .filter(e => e.timestamp >= dayStart && e.timestamp <= dayEnd)
        .reduce((sum, e) => sum + e.sugarGrams, 0);

      days.push({
        day: d,
        sugar: totalSugar,
        date: date
      });
    }

    // Fill remaining to ensure consistent grid size (42 cells = 6 rows)
    while (days.length < 42) {
      days.push(null);
    }

    return days;
  }, [entries, currentMonth]);

  // Find index of selected date for the axis highlighting (Weekly)
  const selectedIndex = weeklyData.findIndex(d => 
    d.fullDate.toDateString() === selectedDate.toDateString()
  );

  const getBarColor = (val: number) => {
    if (val > 50) return '#ef4444'; // Red
    if (val > 25) return '#f97316'; // Orange
    return '#ec4899'; // Pink (Brand color)
  };

  const handleWeeklyChartClick = (state: any) => {
    if (state) {
        if (state.activeLabel) {
            const selectedItem = weeklyData.find(item => item.name === state.activeLabel);
            if (selectedItem) {
                onDateSelect(selectedItem.fullDate);
                return;
            }
        }
        if (state.activePayload && state.activePayload.length > 0) {
            const payload = state.activePayload[0].payload;
            if (payload && payload.fullDate) {
                onDateSelect(payload.fullDate);
            }
        }
    }
  };

  const changeMonth = (delta: number) => {
    const newDate = new Date(currentMonth);
    newDate.setMonth(newDate.getMonth() + delta);
    setCurrentMonth(newDate);
  };

  const getDayClass = (sugar: number, isSelected: boolean) => {
    // Fixed height h-8 (32px) and rounded-md for a compact, consistent grid
    let base = "w-full h-8 rounded-md flex flex-col items-center justify-center text-xs relative transition-all border ";
    
    if (isSelected) {
      base += "border-pink-500 ring-2 ring-pink-200 z-10 ";
    } else {
      base += "border-transparent hover:bg-slate-50 ";
    }

    // Backgrounds based on sugar level
    if (sugar === 0) return base + "text-slate-400";
    if (sugar > 50) return base + "bg-red-100 text-red-700 font-bold";
    if (sugar > 25) return base + "bg-orange-100 text-orange-700 font-medium";
    return base + "bg-pink-100 text-pink-700 font-medium";
  };

  return (
    <div className={`w-full bg-white rounded-2xl p-4 shadow-sm border border-slate-100 transition-all flex flex-col ${viewMode === 'MONTH' ? 'h-auto' : 'h-72'}`}>
      
      {/* Header */}
      <div className="flex items-center justify-between mb-4 shrink-0">
        {viewMode === 'WEEK' ? (
           <h3 className="text-sm font-medium text-slate-500">Last 7 Days (grams)</h3>
        ) : (
           <div className="flex items-center gap-2">
             <button onClick={() => changeMonth(-1)} className="p-1 hover:bg-slate-100 rounded-full text-slate-400">
               <ChevronLeft size={16} />
             </button>
             <h3 className="text-sm font-bold text-slate-800 w-24 text-center">
               {currentMonth.toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}
             </h3>
             <button onClick={() => changeMonth(1)} className="p-1 hover:bg-slate-100 rounded-full text-slate-400">
               <ChevronRight size={16} />
             </button>
           </div>
        )}

        <button 
          onClick={() => setViewMode(viewMode === 'WEEK' ? 'MONTH' : 'WEEK')}
          className="p-2 bg-slate-50 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors flex items-center gap-2 text-xs font-medium"
        >
          {viewMode === 'WEEK' ? (
            <>
              <CalendarIcon size={14} /> View Month
            </>
          ) : (
            <>
              <BarChart2 size={14} /> View Week
            </>
          )}
        </button>
      </div>

      {/* Content */}
      {viewMode === 'WEEK' ? (
        <div className="flex-1 w-full min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart 
              data={weeklyData} 
              onClick={handleWeeklyChartClick}
              margin={{ top: 5, right: 5, bottom: 5, left: 5 }}
              style={{ cursor: 'pointer' }}
            >
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                interval={0}
                tick={(props) => <CustomTick {...props} selectedIndex={selectedIndex} />}
              />
              <Tooltip 
                cursor={{ fill: '#f1f5f9', radius: 4 }}
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Bar 
                dataKey="sugar" 
                radius={[4, 4, 4, 4]}
                minPointSize={2}
              >
                {weeklyData.map((entry, index) => {
                  const isSelected = entry.fullDate.toDateString() === selectedDate.toDateString();
                  return (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={getBarColor(entry.sugar)} 
                      opacity={isSelected ? 1 : 0.4}
                      stroke={isSelected ? "#db2777" : "none"}
                      strokeWidth={isSelected ? 2 : 0}
                      style={{ transition: 'all 0.3s ease' }}
                    />
                  );
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="animate-in fade-in duration-300">
          {/* Weekday Headers */}
          <div className="grid grid-cols-7 mb-1">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
              <div key={i} className="text-center text-[10px] text-slate-400 font-medium">
                {day}
              </div>
            ))}
          </div>
          
          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1">
            {monthlyData.map((data, i) => {
              // If it's a padding cell (null), render an empty placeholder to maintain grid shape
              if (!data) return <div key={`empty-${i}`} className="h-8" />;
              
              const isSelected = data.date.toDateString() === selectedDate.toDateString();
              const isToday = data.date.toDateString() === new Date().toDateString();

              return (
                <button
                  key={`day-${data.day}`}
                  onClick={() => onDateSelect(data.date)}
                  className={getDayClass(data.sugar, isSelected)}
                >
                  <span className={`text-[10px] ${isToday ? 'bg-slate-900 text-white w-4 h-4 rounded-full flex items-center justify-center -mt-1 mb-0.5' : ''}`}>
                    {data.day}
                  </span>
                  {data.sugar > 0 && (
                    <span className="text-[9px] leading-none">{Math.round(data.sugar)}</span>
                  )}
                </button>
              );
            })}
          </div>
          
          {/* Legend */}
          <div className="flex justify-center gap-3 mt-3 text-[10px] text-slate-400">
             <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-pink-200"></div> Low</div>
             <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-orange-200"></div> Mod</div>
             <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-red-200"></div> High</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SugarChart;