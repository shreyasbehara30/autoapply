import React from 'react';
import { Activity, Radio, Cpu, ToggleLeft, ToggleRight } from 'lucide-react';
import { SystemStatus } from '../../types';

interface HeaderProps {
  status: SystemStatus;
  isDemoMode: boolean;
  toggleDemoMode: () => void;
}

const Header: React.FC<HeaderProps> = ({ status, isDemoMode, toggleDemoMode }) => {
  const getStatusColor = () => {
    switch (status) {
      case SystemStatus.RUNNING: return 'text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.5)]';
      case SystemStatus.PAUSED: return 'text-amber-400';
      case SystemStatus.COMPLETED: return 'text-blue-400';
      default: return 'text-slate-500';
    }
  };

  return (
    <header className="h-16 glass-panel border-b border-white/5 px-6 flex items-center justify-between z-50 sticky top-0">
      <div className="flex items-center gap-4">
        {/* Logo */}
        <div className="relative group">
           <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg blur opacity-60 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
           <div className="relative w-9 h-9 bg-slate-950 rounded-lg flex items-center justify-center text-white ring-1 ring-white/10">
             <Cpu size={20} className="text-indigo-400" />
           </div>
        </div>
        
        <div>
          <h1 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400 tracking-tight leading-none">
            AutoApply.ai
          </h1>
          <p className="text-[10px] text-indigo-400 font-medium tracking-widest uppercase mt-0.5 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
            Autonomous Orchestrator v1.0
          </p>
        </div>
      </div>

      <div className="flex items-center gap-8">
        {/* Status Badge */}
        <div className="flex items-center gap-3 px-4 py-1.5 rounded-full bg-slate-900/50 border border-white/5 backdrop-blur-md shadow-inner">
          <Activity size={14} className={getStatusColor()} />
          <span className={`text-xs font-bold tracking-widest uppercase ${status === SystemStatus.RUNNING ? 'text-white' : 'text-slate-500'}`}>
            {status}
          </span>
          {status === SystemStatus.RUNNING && (
             <span className="flex h-2 w-2 relative">
               <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
               <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
             </span>
          )}
        </div>

        {/* Demo Mode Toggle */}
        <button 
          onClick={toggleDemoMode}
          className={`flex items-center gap-3 px-3 py-1.5 rounded-lg border transition-all duration-300 ${
            isDemoMode 
              ? 'bg-indigo-500/10 border-indigo-500/50 text-indigo-300' 
              : 'bg-transparent border-transparent text-slate-500 hover:text-slate-300'
          }`}
          disabled={status === SystemStatus.RUNNING}
        >
          <div className="flex flex-col items-end leading-none">
             <span className="text-[10px] font-bold uppercase tracking-wider">Demo Mode</span>
             <span className="text-[9px] opacity-70">Accelerated Run</span>
          </div>
          {isDemoMode ? (
             <ToggleRight size={24} className="text-indigo-400" />
          ) : (
             <ToggleLeft size={24} />
          )}
        </button>

        {/* Connection Status */}
        <div className="h-8 w-px bg-white/10 mx-2"></div>
        
        <div className="flex items-center gap-2 text-slate-500">
          <Radio size={14} className={status === SystemStatus.RUNNING ? "animate-pulse text-indigo-400" : ""} />
          <span className="text-xs font-medium">Live Uplink</span>
        </div>
      </div>
    </header>
  );
};

export default Header;