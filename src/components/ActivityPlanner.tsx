import React, { useState } from 'react';
import { 
  Sparkles, 
  Smile, 
  Wrench, 
  Activity,
  Award
} from 'lucide-react';
import { ActivityScore } from '../types';

interface ActivityPlannerProps {
  scores: ActivityScore[];
}

export default function ActivityPlanner({ scores }: ActivityPlannerProps) {
  const [filter, setFilter] = useState<'all' | 'sports' | 'leisure' | 'chores'>('all');

  const filteredScores = scores.filter(item => {
    if (filter === 'all') return true;
    return item.category === filter;
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'sports':
        return <Activity className="h-3 w-3 text-blue-600" />;
      case 'leisure':
        return <Smile className="h-3 w-3 text-blue-600" />;
      case 'chores':
      default:
        return <Wrench className="h-3 w-3 text-blue-600" />;
    }
  };

  return (
    <div id="activity-planner-section" className="flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs font-bold uppercase text-slate-400 tracking-[0.2em] font-mono">
          Activity Planner
        </p>
        
        {/* Simple inline category tabs */}
        <div className="flex bg-slate-100 p-0.5 rounded-lg text-[9px] font-bold font-mono">
          <button
            onClick={() => setFilter('all')}
            className={`px-2 py-1 rounded-md cursor-pointer transition-colors ${
              filter === 'all' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-500'
            }`}
          >
            ALL
          </button>
          <button
            onClick={() => setFilter('sports')}
            className={`px-2 py-1 rounded-md cursor-pointer transition-colors ${
              filter === 'sports' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-500'
            }`}
          >
            SPORT
          </button>
          <button
            onClick={() => setFilter('leisure')}
            className={`px-2 py-1 rounded-md cursor-pointer transition-colors ${
              filter === 'leisure' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-500'
            }`}
          >
            LEISURE
          </button>
          <button
            onClick={() => setFilter('chores')}
            className={`px-2 py-1 rounded-md cursor-pointer transition-colors ${
              filter === 'chores' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-500'
            }`}
          >
            CHORE
          </button>
        </div>
      </div>

      <div className="p-6 bg-slate-50/70 rounded-2xl border border-slate-100 flex flex-col gap-5">
        {filteredScores.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-4 font-mono">No matching activities found.</p>
        ) : (
          filteredScores.map((item, index) => (
            <div 
              key={item.activity}
              id={`activity-${index}`}
              className="flex items-start gap-3 border-b border-slate-200/60 pb-4 last:border-0 last:pb-0"
            >
              <div className="w-6 h-6 flex-shrink-0 bg-blue-100/60 text-blue-600 rounded flex items-center justify-center">
                {getCategoryIcon(item.category)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-slate-800 truncate">{item.activity}</p>
                  <span className={`text-[9px] font-mono font-bold tracking-wider uppercase px-1.5 py-0.5 rounded ${
                    item.score >= 80 ? 'text-emerald-600 bg-emerald-50' : 
                    item.score >= 50 ? 'text-blue-600 bg-blue-50' : 'text-amber-600 bg-amber-50'
                  }`}>
                    {item.score}%
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 leading-normal mt-1 font-sans">
                  {item.reason}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
