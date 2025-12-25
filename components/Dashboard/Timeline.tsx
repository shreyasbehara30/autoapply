import React, { useEffect, useRef } from 'react';
import { LogEntry } from '../../types';
import { Terminal, Clock, Activity, BrainCircuit, Zap, Search, Send } from 'lucide-react';
import { AGENTS } from '../../constants';

interface TimelineProps {
  logs: LogEntry[];
}

const Timeline: React.FC<TimelineProps> = ({ logs }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  // Map Agent ID to specific color/icon semantics
  const getAgentStyle = (agentId: string) => {
    switch (agentId) {
      case 'ORCHESTRATOR': return { color: 'text-pink-400', border: 'border-pink-500/30', bg: 'bg-pink-500/10', icon: Terminal };
      case 'CANDIDATE': return { color: 'text-indigo-400', border: 'border-indigo-500/30', bg: 'bg-indigo-500/10', icon: BrainCircuit };
      case 'MARKET': return { color: 'text-cyan-400', border: 'border-cyan-500/30', bg: 'bg-cyan-500/10', icon: Search };
      case 'ATS': return { color: 'text-emerald-400', border: 'border-emerald-500/30', bg: 'bg-emerald-500/10', icon: Zap };
      case 'EXECUTION': return { color: 'text-blue-400', border: 'border-blue-500/30', bg: 'bg-blue-500/10', icon: Send };
      case 'STRATEGY': return { color: 'text-violet-400', border: 'border-violet-500/30', bg: 'bg-violet-500/10', icon: BrainCircuit };
      default: return { color: 'text-slate-400', border: 'border-slate-700', bg: 'bg-slate-800', icon: Activity };
    }
  };

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    const time = d.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const ms = d.getMilliseconds().toString().padStart(3, '0');
    return `${time}.${ms}`;
  };

  return (
    <div className="flex flex-col h-full bg-slate-950/50 border-r border-white/5 w-96 shrink-0 backdrop-blur-sm">
      <div className="p-4 border-b border-white/5 bg-slate-900/50 flex justify-between items-center z-10">
        <div className="flex items-center gap-2">
           <Terminal size={16} className="text-indigo-400" />
           <h2 className="text-xs font-bold text-slate-300 uppercase tracking-widest">Mission Timeline</h2>
        </div>
        <span className="bg-slate-800 text-slate-400 px-2 py-1 rounded text-[10px] font-mono border border-white/5">
           SEQ: {logs.length.toString().padStart(3, '0')}
        </span>
      </div>
      
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-6 scroll-smooth relative">
        {/* Decorative Grid Line */}
        <div className="absolute left-[27px] top-0 bottom-0 w-px bg-white/5 z-0"></div>

        {logs.length === 0 && (
            <div className="flex flex-col items-center justify-center h-64 text-slate-600 gap-3 opacity-60">
                <Clock size={32} />
                <p className="text-sm font-medium">Awaiting Sequence Start</p>
            </div>
        )}
        {logs.map((log, index) => {
          const style = getAgentStyle(log.agentId);
          const AgentIcon = style.icon;
          const isLast = index === logs.length - 1;
          
          return (
            <div key={log.id} className={`relative pl-8 animate-in fade-in slide-in-from-left-2 duration-300 z-10`}>
              
              {/* Dot / Status Icon */}
              <div className={`absolute left-0 top-1 w-6 h-6 rounded-full bg-slate-950 border flex items-center justify-center shadow-lg z-20 ${style.border} ${isLast ? 'ring-2 ring-white/10 ring-offset-2 ring-offset-slate-950' : ''}`}>
                 {isLast ? (
                     <div className={`w-2 h-2 rounded-full ${style.bg.replace('/10', '')} animate-pulse`}></div>
                 ) : (
                     <AgentIcon size={10} className={style.color} />
                 )}
              </div>
              
              <div className={`flex flex-col gap-1 ${isLast ? 'opacity-100' : 'opacity-60'}`}>
                {/* Header: Step + Agent */}
                <div className="flex items-center justify-between">
                   <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-slate-500">#{ (index + 1).toString().padStart(3, '0') }</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border border-white/5 shadow-sm ${style.bg} ${style.color}`}>
                        {AGENTS[log.agentId]?.name || log.agentId}
                      </span>
                   </div>
                   <span className="text-[10px] text-slate-600 font-mono tracking-tight">
                      {formatTime(log.timestamp)}
                   </span>
                </div>
                
                {/* Body */}
                <div className={`text-sm text-slate-300 font-medium leading-relaxed p-3 glass-card rounded-lg mt-1 ${isLast ? 'border-indigo-500/30 shadow-[0_0_15px_rgba(99,102,241,0.1)]' : ''}`}>
                  {log.message}
                  {log.details && (
                     <div className="mt-2 pt-2 border-t border-white/5 text-xs text-slate-500 font-mono flex items-center gap-1">
                        <Terminal size={10} />
                        {log.details}
                     </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Timeline;