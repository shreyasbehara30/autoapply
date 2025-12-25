import React from 'react';
import { Agent, OrchestratorState } from '../../types';
import { Zap, Layers, Database, ShieldCheck, UserCheck, Briefcase, CircleArrowRight, FileCode, Send, CheckCircle, Server } from 'lucide-react';

interface RightPanelProps {
  agents: Record<string, Agent>;
  state: OrchestratorState;
}

const RightPanel: React.FC<RightPanelProps> = ({ agents, state }) => {
  const agentList = Object.values(agents);
  const profile = state.candidateProfile;
  const totalSkills = profile ? profile.skills.reduce((acc, cat) => acc + cat.items.length, 0) : 0;
  const jobCount = state.jobOpportunities.length;
  
  // Phase 4 Stats
  const optimizedCount = state.jobOpportunities.filter(j => 
      ['READY_FOR_EXECUTION', 'SUBMITTING', 'SUBMITTED'].includes(j.status)
  ).length;

  // Phase 5 Stats
  const submittedCount = state.jobOpportunities.filter(j => j.status === 'SUBMITTED').length;

  // Phase 6 Check
  const isLearningComplete = !!state.learningArtifacts;
  
  return (
    <div className="w-80 bg-slate-950/50 border-l border-white/5 flex flex-col h-full overflow-y-auto backdrop-blur-sm">
      
      {/* AUTONOMY VALIDATION PANEL (NEW) */}
      <div className="p-4 border-b border-white/5 bg-gradient-to-b from-indigo-500/5 to-transparent">
        <h2 className="text-xs font-bold text-indigo-300 uppercase tracking-widest flex items-center gap-2 mb-3">
            <ShieldCheck size={14} /> System Validation
        </h2>
        <div className="space-y-2">
            {[
                { label: 'Multi-Agent Orchestration', active: true },
                { label: 'Long-Running Execution', active: true },
                { label: 'Artifact Persistence', active: true },
                { label: 'Strategy Learning', active: isLearningComplete },
                { label: 'Memory Reuse', active: !!state.learningArtifacts }
            ].map((check, idx) => (
                <div key={idx} className="flex items-center justify-between group">
                    <span className={`text-xs ${check.active ? 'text-slate-300' : 'text-slate-600'} transition-colors`}>{check.label}</span>
                    {check.active ? (
                        <CheckCircle size={12} className="text-emerald-400 drop-shadow-[0_0_5px_rgba(52,211,153,0.5)]" />
                    ) : (
                        <div className="w-3 h-3 rounded-full border border-slate-700"></div>
                    )}
                </div>
            ))}
        </div>
      </div>

      <div className="p-4 space-y-6">
        
        {/* Candidate Stats (Conditional) */}
        {profile && (
          <div className="glass-card rounded-lg p-3 animate-in fade-in slide-in-from-right-4 border-l-2 border-l-indigo-500">
             <div className="flex items-center gap-2 mb-3 text-indigo-300">
                <UserCheck size={16} />
                <span className="text-xs font-bold uppercase">Candidate Loaded</span>
             </div>
             <div className="grid grid-cols-2 gap-2">
                <div className="bg-slate-900/50 p-2 rounded border border-white/5">
                   <p className="text-[10px] text-slate-500 uppercase">Exp Lvl</p>
                   <p className="text-xs font-bold text-slate-200 truncate">{profile.seniority}</p>
                </div>
                <div className="bg-slate-900/50 p-2 rounded border border-white/5">
                   <p className="text-[10px] text-slate-500 uppercase">Skills</p>
                   <p className="text-xs font-bold text-slate-200">{totalSkills} Detected</p>
                </div>
             </div>
          </div>
        )}

        {/* Phase 3, 4, 5 & 6 Stats */}
        {jobCount > 0 && (
             <div className="glass-card rounded-lg p-3 animate-in fade-in slide-in-from-right-4 border-l-2 border-l-cyan-500">
                <div className="flex items-center gap-2 mb-2 text-cyan-300">
                    <Briefcase size={16} />
                    <span className="text-xs font-bold uppercase">Pipeline Stats</span>
                </div>
                
                {/* Phase 3: Targeting */}
                <div className="flex items-center justify-between bg-slate-900/50 p-2 rounded border border-white/5 mb-2">
                    <span className="text-[10px] text-slate-500 uppercase">Targeting</span>
                    <span className="text-sm font-bold text-slate-200">{jobCount} Roles</span>
                </div>

                {/* Phase 4: Optimization */}
                {optimizedCount > 0 && (
                    <div className="flex items-center justify-between bg-slate-900/50 p-2 rounded border border-white/5 mb-2 animate-in fade-in">
                         <div className="flex items-center gap-2">
                            <FileCode size={12} className="text-emerald-400" />
                            <span className="text-[10px] text-slate-500 uppercase">Optimized</span>
                         </div>
                        <span className="text-sm font-bold text-emerald-400">{optimizedCount}/{jobCount}</span>
                    </div>
                )}
                
                {/* Phase 5: Submission */}
                {submittedCount > 0 && (
                     <div className="flex items-center justify-between bg-slate-900/50 p-2 rounded border border-white/5 mb-2 animate-in fade-in">
                         <div className="flex items-center gap-2">
                            <Send size={12} className="text-blue-400" />
                            <span className="text-[10px] text-slate-500 uppercase">Submitted</span>
                         </div>
                        <span className="text-sm font-bold text-blue-400">{submittedCount}/{jobCount}</span>
                    </div>
                )}
                
                {/* Next Agent Indicator */}
                <div className="flex items-center justify-between bg-slate-900/50 p-2 rounded border border-white/5">
                    <span className="text-[10px] text-slate-500 uppercase">Current Op</span>
                    <div className="flex items-center gap-1 text-xs font-bold text-indigo-400">
                        {isLearningComplete ? 'READY' : submittedCount === jobCount ? 'Learning' : optimizedCount === jobCount ? 'Execution' : 'ATS Opt'}
                        <CircleArrowRight size={10} />
                    </div>
                </div>
             </div>
        )}

        {/* Status Card */}
        <div className="glass-card rounded-lg p-3 border-l-2 border-l-pink-500">
            <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-500">MEMORY CORE</span>
                <span className="text-xs font-mono text-pink-400">{state.memoryUsage.toFixed(1)} MB</span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                <div 
                    className="bg-gradient-to-r from-pink-500 to-violet-500 h-1.5 rounded-full transition-all duration-500" 
                    style={{ width: `${Math.min(state.memoryUsage, 100)}%` }}
                ></div>
            </div>
        </div>

        {/* Agent Registry */}
        <div>
            <h3 className="text-xs font-semibold text-slate-400 mb-3 flex items-center gap-2 px-1">
                <Layers size={14} />
                AGENT REGISTRY
            </h3>
            <div className="space-y-1">
                {agentList.map(agent => (
                    <div key={agent.id} className={`flex items-center justify-between p-2 rounded-md border border-transparent transition-all duration-300 ${
                        agent.status === 'RUNNING' ? 'bg-white/5 border-white/10 shadow-[0_0_15px_rgba(255,255,255,0.05)]' : 'hover:bg-white/5'
                    }`}>
                        <div className="flex items-center gap-2">
                            <div className={`w-1.5 h-1.5 rounded-full ${agent.status === 'RUNNING' ? 'bg-emerald-400 animate-pulse box-shadow-glow' : (agent.status === 'COMPLETED' ? 'bg-emerald-500' : 'bg-slate-600')}`}></div>
                            <span className={`text-xs font-medium ${agent.status === 'RUNNING' ? 'text-white' : 'text-slate-400'}`}>{agent.name}</span>
                        </div>
                        {agent.status === 'RUNNING' && <Zap size={10} className="text-amber-400" />}
                        {agent.status === 'COMPLETED' && <ShieldCheck size={10} className="text-emerald-500" />}
                    </div>
                ))}
            </div>
        </div>

        {/* Phase Info */}
        <div className="border-t border-white/5 pt-4">
             <h3 className="text-xs font-semibold text-slate-400 mb-3 flex items-center gap-2 px-1">
                <Database size={14} />
                EXECUTION STATE
            </h3>
            <div className="grid grid-cols-2 gap-2">
                 <div className="bg-slate-900/50 p-2 rounded border border-white/5">
                    <p className="text-[10px] text-slate-500 uppercase">Phase</p>
                    <p className="text-xs font-semibold text-slate-300 truncate">
                        {isLearningComplete ? 'Ph 6: Strategy' : submittedCount > 0 ? 'Ph 5: Exec' : optimizedCount > 0 ? 'Ph 4: ATS' : jobCount > 0 ? 'Ph 3: Market' : profile ? 'Ph 2: Profile' : 'Init'}
                    </p>
                 </div>
                 <div className="bg-slate-900/50 p-2 rounded border border-white/5">
                    <p className="text-[10px] text-slate-500 uppercase">Progress</p>
                    <p className="text-xs font-semibold text-slate-300">{state.progress}%</p>
                 </div>
            </div>
            
            {/* System Readiness Indicator */}
            {isLearningComplete && (
                <div className="mt-4 bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-lg flex items-center gap-3 animate-in fade-in">
                    <Server size={18} className="text-emerald-400" />
                    <div>
                        <p className="text-xs font-bold text-emerald-400">SYSTEM READY</p>
                        <p className="text-[10px] text-emerald-600">Adaptive logic updated.</p>
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default RightPanel;