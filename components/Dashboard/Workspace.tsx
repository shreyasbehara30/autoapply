import React, { useRef, useState, useMemo } from 'react';
import { UploadCloud, FileText, Loader2, Play, Pause, RotateCcw, BrainCircuit, CheckCircle, MapPin, Briefcase, Target, ChevronDown, ChevronUp, Clock, Lock, ShieldCheck, Send, Lightbulb, TrendingUp, GitBranch, Zap, Database, UserCheck, ArrowRight, CheckSquare } from 'lucide-react';
import { SystemStatus, OrchestratorState, Agent, CandidateProfile, JobOpportunity, LearningArtifacts } from '../../types';
import { MOCK_RESUME_TEXT } from '../../constants';

interface WorkspaceProps {
  state: OrchestratorState;
  activeAgent: Agent | null;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  insight: string;
  onFileUpload: (file: File) => void;
  resumeText: string | null;
}

// ----------------------------------------------------------------------
// USER TRANSPARENCY LAYER COMPONENTS (PHASE 7)
// ----------------------------------------------------------------------

const TransparencyReport: React.FC<{ 
  jobs: JobOpportunity[], 
  learning: LearningArtifacts,
  originalResume: string 
}> = ({ jobs, learning, originalResume }) => {
  const submittedJobs = jobs.filter(j => j.status === 'SUBMITTED');
  const [selectedJobId, setSelectedJobId] = useState<string>(submittedJobs[0]?.id || '');
  
  // Guard clause if no jobs were submitted (e.g. error or empty run)
  if (submittedJobs.length === 0) {
      return (
          <div className="w-full max-w-5xl mx-auto pb-20 text-center animate-in fade-in slide-in-from-bottom-4">
              <div className="bg-slate-900/50 border border-white/5 rounded-xl p-8">
                  <p className="text-slate-400">No applications were fully submitted in this run.</p>
              </div>
          </div>
      );
  }

  const selectedJob = submittedJobs.find(j => j.id === selectedJobId) || submittedJobs[0];
  
  // Helper to parse changes for display
  const getImprovements = (job: JobOpportunity) => {
    if (!job.optimizationHistory) return ["General formatting improvements", "Keyword alignment"];
    return job.optimizationHistory.map(h => h.changes).slice(-3); // Top 3 changes
  };

  // Helper to "simulate" an optimized resume for visualization
  const ResumeDiffView = ({ original, improvements }: { original: string, improvements: string[] }) => {
     // Robust splitting of resume text
     const sections = original.trim().split(/\n\n+/);
     
     return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-96">
            {/* Before Panel */}
            <div className="bg-slate-900/50 rounded-lg p-4 overflow-y-auto border border-white/5 font-mono text-[10px] leading-relaxed text-slate-400">
                <div className="mb-4 text-xs font-bold text-slate-500 uppercase tracking-widest sticky top-0 bg-slate-900/95 py-2 backdrop-blur border-b border-white/5 w-full flex items-center justify-between z-10">
                    <span>Original Resume</span>
                    <span className="text-[9px] bg-slate-800 px-1.5 rounded text-slate-500">v1.0</span>
                </div>
                {sections.map((sec, i) => (
                    <div key={i} className="mb-4 opacity-70 hover:opacity-100 transition-opacity">{sec}</div>
                ))}
            </div>

            {/* After Panel */}
            <div className="bg-slate-900/50 rounded-lg p-4 overflow-y-auto border border-emerald-500/20 font-mono text-[10px] leading-relaxed text-slate-300 relative">
                 <div className="mb-4 text-xs font-bold text-emerald-400 uppercase tracking-widest sticky top-0 bg-slate-900/95 py-2 backdrop-blur border-b border-emerald-500/20 w-full flex justify-between items-center z-10">
                    <span className="flex items-center gap-2"><Zap size={10} /> Optimized Resume</span>
                    <span className="text-[9px] bg-emerald-500/20 px-1.5 rounded text-emerald-300">v{selectedJob?.optimizationHistory?.length || 2}.0</span>
                 </div>
                 {sections.map((sec, i) => {
                    // Logic to highlight sections based on keywords in improvements
                    let isHighlighted = false;
                    const secLower = sec.toLowerCase();
                    const improvementText = improvements.join(' ').toLowerCase();
                    
                    if ((secLower.includes('summary') && improvementText.includes('summary')) ||
                        (secLower.includes('experience') && improvementText.includes('bullet')) ||
                        (secLower.includes('skills') && improvementText.includes('keyword')) ||
                        (secLower.includes('project') && improvementText.includes('project'))) {
                        isHighlighted = true;
                    }

                    return (
                        <div key={i} className={`mb-4 transition-all duration-500 p-2 rounded ${isHighlighted ? 'bg-emerald-500/10 border-l-2 border-emerald-500 text-emerald-100 shadow-[0_0_10px_rgba(16,185,129,0.05)]' : ''}`}>
                            {sec}
                        </div>
                    );
                 })}
            </div>
        </div>
     );
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-12 pb-20 animate-in fade-in slide-in-from-bottom-4 duration-700">
        
        {/* SECTION 1: APPLICATIONS SUBMITTED */}
        <div className="space-y-4">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Send size={20} className="text-blue-400" />
                Applications Submitted
            </h3>
            <div className="glass-card rounded-xl border border-white/5 overflow-hidden">
                <table className="w-full text-left text-sm">
                    <thead className="bg-white/5 text-slate-400 font-medium uppercase text-xs">
                        <tr>
                            <th className="px-6 py-4">Company</th>
                            <th className="px-6 py-4">Role</th>
                            <th className="px-6 py-4">Resume Version</th>
                            <th className="px-6 py-4">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-slate-300">
                        {submittedJobs.map(job => (
                            <tr key={job.id} className="hover:bg-white/5 transition-colors">
                                <td className="px-6 py-4 font-bold text-white">{job.company}</td>
                                <td className="px-6 py-4">{job.role}</td>
                                <td className="px-6 py-4 flex items-center gap-2">
                                    <span className="bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded text-xs font-mono border border-emerald-500/20">
                                        Optimized v{job.optimizationHistory?.length || 1}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
                                        <CheckCircle size={14} /> Submitted
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>

        {/* SECTION 2 & 3 & 4: RESUME IMPROVEMENTS */}
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                 <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <FileText size={20} className="text-emerald-400" />
                    How Your Resume Was Improved
                </h3>
                
                {/* Per-Job Selector */}
                {submittedJobs.length > 0 && (
                     <div className="flex items-center gap-3">
                        <span className="text-sm text-slate-400">Viewing changes for:</span>
                        <div className="relative">
                            <select 
                                value={selectedJobId}
                                onChange={(e) => setSelectedJobId(e.target.value)}
                                className="appearance-none bg-slate-900 border border-white/10 text-white pl-4 pr-10 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 cursor-pointer shadow-sm hover:border-emerald-500/30 transition-colors"
                            >
                                {submittedJobs.map(job => (
                                    <option key={job.id} value={job.id}>
                                        {job.company} — {job.role}
                                    </option>
                                ))}
                            </select>
                            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                        </div>
                     </div>
                )}
            </div>

            {selectedJob && (
                <div className="glass-card rounded-xl border border-white/5 p-6 space-y-6">
                    {/* Improvement Highlights */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                            <h4 className="text-sm font-bold text-slate-300 uppercase tracking-wide mb-4 flex items-center gap-2">
                                <Zap size={16} className="text-amber-400" /> Improvement Highlights
                            </h4>
                            <ul className="space-y-3">
                                {getImprovements(selectedJob).map((change, idx) => (
                                    <li key={idx} className="flex items-start gap-3 text-sm text-slate-300 bg-slate-800/50 p-3 rounded-lg border border-white/5">
                                        <CheckSquare size={16} className="text-emerald-400 shrink-0 mt-0.5" />
                                        <span>{change}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div>
                             <h4 className="text-sm font-bold text-slate-300 uppercase tracking-wide mb-4 flex items-center gap-2">
                                <Lightbulb size={16} className="text-indigo-400" /> Why We Made These Changes
                            </h4>
                            <div className="space-y-3">
                                <div className="flex items-start gap-3 text-sm text-slate-400">
                                    <ArrowRight size={16} className="text-indigo-400 shrink-0 mt-0.5" />
                                    <span>To align your terminology with the specific job description for {selectedJob.role}.</span>
                                </div>
                                <div className="flex items-start gap-3 text-sm text-slate-400">
                                    <ArrowRight size={16} className="text-indigo-400 shrink-0 mt-0.5" />
                                    <span>To ensure your resume passes automated screening filters used by {selectedJob.company}.</span>
                                </div>
                                <div className="flex items-start gap-3 text-sm text-slate-400">
                                    <ArrowRight size={16} className="text-indigo-400 shrink-0 mt-0.5" />
                                    <span>To visually emphasize the skills that are most critical for this role.</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Diff View */}
                    <div className="border-t border-white/5 pt-6">
                        <h4 className="text-sm font-bold text-slate-300 uppercase tracking-wide mb-4 flex items-center gap-2">
                            <GitBranch size={16} className="text-slate-400" />
                            Before & After Comparison
                        </h4>
                        <ResumeDiffView original={originalResume || MOCK_RESUME_TEXT} improvements={getImprovements(selectedJob)} />
                    </div>
                </div>
            )}
        </div>

        {/* SECTION 6: PROFILE & STRATEGY UPDATES */}
        <div className="space-y-4">
             <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <BrainCircuit size={20} className="text-violet-400" />
                What We Updated About Your Profile
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {learning.directives.map((dir, idx) => (
                    <div key={idx} className="glass-card p-5 rounded-xl border border-white/5 relative overflow-hidden group hover:border-violet-500/30 transition-colors">
                        <div className={`absolute top-0 left-0 w-1 h-full ${
                             dir.action === 'PRIORITIZE' ? 'bg-emerald-500' :
                             dir.action === 'AVOID' ? 'bg-rose-500' : 'bg-indigo-500'
                        }`}></div>
                        <h5 className="font-bold text-slate-200 mb-1">{
                            dir.action === 'PRIORITIZE' ? 'We will focus more on...' :
                            dir.action === 'AVOID' ? 'We will avoid...' :
                            dir.action === 'EMPHASIZE' ? 'We will highlight...' : 'We will expand to...'
                        }</h5>
                        <p className="text-lg font-medium text-white mb-2">{dir.target}</p>
                        <p className="text-xs text-slate-400 leading-relaxed">{dir.reasoning}</p>
                    </div>
                ))}
            </div>
        </div>

        {/* SECTION 7: WHAT HAPPENS NEXT */}
        <div className="bg-gradient-to-r from-slate-900 to-slate-900/50 border border-white/10 rounded-xl p-8 text-center max-w-2xl mx-auto shadow-2xl">
             <h3 className="text-lg font-bold text-white mb-2">What Happens Next?</h3>
             <p className="text-slate-400 mb-6 max-w-lg mx-auto">
                 We've stored these learnings. The next time you run AutoApply.ai, we'll use these insights to target even better roles and further refine your applications.
             </p>
             <button disabled className="px-6 py-2 bg-white/5 text-slate-500 rounded-lg text-sm font-medium cursor-not-allowed border border-white/5 flex items-center gap-2 mx-auto hover:bg-white/10 transition-colors">
                 <Lock size={14} /> System Idle - Ready for Next Run
             </button>
        </div>

    </div>
  );
};

// ----------------------------------------------------------------------
// HERO SUMMARY
// ----------------------------------------------------------------------
const HeroSummary: React.FC<{ learning: LearningArtifacts }> = ({ learning }) => (
    <div className="flex flex-col items-center justify-center animate-in fade-in zoom-in duration-700 py-16">
        
        {/* Status Badge */}
        <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 mb-8 shadow-[0_0_20px_rgba(16,185,129,0.2)]">
             <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
             <span className="text-xs font-bold tracking-widest uppercase">Mission Successful</span>
        </div>

        <h2 className="text-4xl font-bold text-white mb-2 text-center bg-clip-text text-transparent bg-gradient-to-b from-white to-slate-400">
            Autonomous Loop Completed
        </h2>
        <p className="text-slate-400 mb-12 text-center max-w-lg leading-relaxed">
            The Orchestrator has successfully executed the full career lifecycle: Analysis, Strategy, Optimization, and Execution.
        </p>

        {/* Process Flow Visualization */}
        <div className="flex items-center gap-4 mb-16 overflow-x-auto p-4 max-w-full">
            {[
                { icon: BrainCircuit, label: 'Analyzed', color: 'text-indigo-400', bg: 'bg-indigo-500/10', border: 'border-indigo-500/20' },
                { icon: Target, label: 'Targeted', color: 'text-cyan-400', bg: 'bg-cyan-500/10', border: 'border-cyan-500/20' },
                { icon: Zap, label: 'Optimized', color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
                { icon: Send, label: 'Executed', color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
                { icon: GitBranch, label: 'Adapted', color: 'text-violet-400', bg: 'bg-violet-500/10', border: 'border-violet-500/20' },
            ].map((step, i) => (
                <div key={i} className="flex items-center gap-4 shrink-0">
                    <div className={`flex flex-col items-center gap-3`}>
                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${step.bg} ${step.border} border backdrop-blur-xl shadow-lg`}>
                            <step.icon size={28} className={step.color} />
                        </div>
                        <span className="text-xs font-medium text-slate-500 uppercase tracking-widest">{step.label}</span>
                    </div>
                    {i !== 4 && <div className="w-8 h-px bg-gradient-to-r from-slate-700 to-slate-800 -mt-6"></div>}
                </div>
            ))}
        </div>

        {/* Next Run Prep Card */}
        <div className="w-full max-w-2xl glass-card rounded-xl p-1 border-t border-t-white/10">
            <div className="bg-slate-950/50 rounded-lg p-6 flex items-center justify-between">
                 <div className="flex items-center gap-4">
                     <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                         <Database size={24} />
                     </div>
                     <div>
                         <h3 className="text-white font-bold text-lg">System Ready for Next Run</h3>
                         <p className="text-slate-400 text-sm">
                             {learning.directives.length} new strategic directives encoded into memory core.
                         </p>
                     </div>
                 </div>
                 <div className="text-right">
                     <div className="text-xs text-slate-500 uppercase tracking-widest mb-1">Confidence Score</div>
                     <div className="text-2xl font-bold text-white">98.5%</div>
                 </div>
            </div>
        </div>

    </div>
);


const ProfileView: React.FC<{ profile: CandidateProfile }> = ({ profile }) => (
  <div className="flex-1 overflow-y-auto pr-2 animate-in fade-in slide-in-from-bottom-4 duration-500">
    {/* Header Summary */}
    <div className="glass-card p-6 rounded-xl border border-indigo-500/20 shadow-[0_0_30px_rgba(99,102,241,0.05)] mb-6 bg-gradient-to-br from-indigo-500/5 to-transparent">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <UserCheck size={20} className="text-indigo-400" />
              Candidate Profile Model
          </h3>
          <p className="text-sm text-slate-400 flex items-center gap-2 mt-1">
            <CheckCircle size={14} className="text-emerald-400" />
            Verified • {profile.seniority} Level • {profile.experienceYears}+ Years Exp.
          </p>
        </div>
        <div className="bg-indigo-500/10 text-indigo-300 px-3 py-1 rounded-full text-xs font-semibold border border-indigo-500/20 flex items-center gap-2">
          <BrainCircuit size={14} /> Gemini 3 Pro
        </div>
      </div>
      <p className="text-slate-300 leading-relaxed text-sm bg-slate-950/50 p-4 rounded-lg border border-white/5">
        "{profile.summary}"
      </p>
    </div>

    <div className="grid grid-cols-2 gap-6">
      {/* Skills Column */}
      <div className="space-y-4">
        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 px-1">Competency Map</h4>
        {profile.skills.map((skillGroup, idx) => (
          <div key={idx} className="glass-card p-4 rounded-lg border border-white/5">
            <p className="text-sm font-semibold text-slate-200 mb-3">{skillGroup.category}</p>
            <div className="flex flex-wrap gap-2">
              {skillGroup.items.map((skill) => (
                <span key={skill} className="text-xs bg-slate-800 text-slate-300 px-2 py-1 rounded border border-slate-700">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Role Fit & Analysis */}
      <div className="space-y-4">
        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 px-1">Role Suitability</h4>
        {profile.roleFit.map((fit, idx) => (
          <div key={idx} className="glass-card p-4 rounded-lg border border-white/5">
             <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-semibold text-slate-200">{fit.role}</span>
                <span className={`text-xs font-bold px-2 py-0.5 rounded ${fit.match > 85 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'}`}>
                  {fit.match}% Match
                </span>
             </div>
             <div className="w-full bg-slate-800 rounded-full h-1.5 mb-3">
                <div className="bg-gradient-to-r from-indigo-500 to-purple-500 h-1.5 rounded-full" style={{ width: `${fit.match}%` }}></div>
             </div>
             <p className="text-xs text-slate-400 leading-normal border-l-2 border-slate-700 pl-2">
               {fit.reasoning}
             </p>
          </div>
        ))}

        {/* Locations */}
        {profile.locations.length > 0 && (
          <div className="bg-slate-900/50 p-4 rounded-lg border border-white/5 mt-4">
            <div className="flex items-center gap-2 text-slate-500 mb-2">
               <MapPin size={14} />
               <span className="text-xs font-semibold uppercase">Target Locations</span>
            </div>
            <div className="flex flex-wrap gap-2">
               {profile.locations.map(loc => (
                 <span key={loc} className="text-xs font-medium text-slate-300">{loc}</span>
               ))}
            </div>
          </div>
        )}
      </div>
    </div>
  </div>
);

const JobTargetingView: React.FC<{ jobs: JobOpportunity[] }> = ({ jobs }) => {
    const [expandedId, setExpandedId] = useState<string | null>(null);

    return (
        <div className="flex-1 overflow-y-auto pr-2 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <Target size={20} className="text-cyan-400"/>
                        Market Intelligence Grid
                    </h3>
                    <p className="text-sm text-slate-400 mt-1">
                        Displaying {jobs.length} high-probability opportunities filtered from global sources.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-500">Global Match Threshold:</span>
                    <span className="text-xs font-bold bg-slate-800 text-slate-300 px-2 py-1 rounded border border-white/5">85%</span>
                </div>
            </div>

            <div className="space-y-3">
                {jobs.map((job) => (
                    <div key={job.id} className="glass-card rounded-lg border border-white/5 hover:border-cyan-500/30 transition-colors overflow-hidden group">
                        <div 
                            className="p-4 flex items-center justify-between cursor-pointer"
                            onClick={() => setExpandedId(expandedId === job.id ? null : job.id)}
                        >
                            <div className="flex items-center gap-4 flex-1">
                                <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-sm shadow-lg ${
                                    job.matchScore >= 95 ? 'bg-indigo-600' : 
                                    job.matchScore >= 90 ? 'bg-violet-600' : 'bg-slate-700'
                                }`}>
                                    {job.company.substring(0, 2).toUpperCase()}
                                </div>
                                <div>
                                    <h4 className="font-semibold text-slate-200 group-hover:text-cyan-400 transition-colors">{job.role}</h4>
                                    <p className="text-xs text-slate-500 flex items-center gap-2">
                                        {job.company} • {job.location} • via {job.source}
                                    </p>
                                </div>
                            </div>
                            
                            <div className="flex items-center gap-6">
                                {/* Status Pill */}
                                {job.status === 'OPTIMIZATION_QUEUED' || job.status === 'OPTIMIZING' || job.status === 'READY_FOR_EXECUTION' ? (
                                   <div className="flex items-center gap-1.5 bg-indigo-500/10 px-2 py-1 rounded border border-indigo-500/20 animate-in fade-in duration-500">
                                      <Lock size={12} className="text-indigo-400" />
                                      <span className="text-xs font-bold text-indigo-400">LOCKED</span>
                                   </div>
                                ) : (
                                    <div className="flex items-center gap-1.5 bg-slate-800/50 px-2 py-1 rounded border border-white/5">
                                        <Clock size={12} className="text-slate-500" />
                                        <span className="text-xs font-semibold text-slate-500">{job.status}</span>
                                    </div>
                                )}

                                <div className="text-right w-16">
                                    <div className="text-lg font-bold text-white">{job.matchScore}%</div>
                                    <div className="text-[10px] text-slate-500 uppercase tracking-wide">Match</div>
                                </div>
                                <div className="p-1 rounded-full hover:bg-white/5 text-slate-500">
                                    {expandedId === job.id ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                                </div>
                            </div>
                        </div>

                        {/* Expanded Details */}
                        {expandedId === job.id && (
                            <div className="bg-slate-950/30 px-4 py-3 border-t border-white/5 flex items-start gap-3">
                                <div className="mt-1 text-cyan-500">
                                    <BrainCircuit size={16} />
                                </div>
                                <div className="flex-1">
                                    <p className="text-xs font-bold text-slate-500 uppercase mb-1">AI Reasoning Engine</p>
                                    <p className="text-sm text-slate-300 leading-relaxed">
                                        {job.reasoning}
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

const ATSOptimizationView: React.FC<{ jobs: JobOpportunity[] }> = ({ jobs }) => {
    const optimizationJobs = jobs.filter(j => 
        ['OPTIMIZATION_QUEUED', 'OPTIMIZING', 'READY_FOR_EXECUTION'].includes(j.status)
    );

    return (
        <div className="flex-1 overflow-y-auto pr-2 animate-in fade-in slide-in-from-right-4 duration-500">
             <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <Briefcase size={20} className="text-emerald-400"/>
                        ATS Vibe Optimization
                    </h3>
                    <p className="text-sm text-slate-400 mt-1">
                        Iteratively regenerating resumes to maximize ATS scores for specific roles.
                    </p>
                </div>
            </div>

            <div className="space-y-4">
                {optimizationJobs.map(job => (
                    <div key={job.id} className="glass-card rounded-xl border border-white/5 shadow-lg overflow-hidden transition-all duration-300">
                        {/* Header */}
                        <div className="p-4 bg-white/5 border-b border-white/5 flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <div className="font-bold text-slate-200">{job.role}</div>
                                <span className="text-slate-500 text-sm">at</span>
                                <div className="font-bold text-slate-200">{job.company}</div>
                            </div>
                            
                            <div className="flex items-center gap-2">
                                {job.status === 'READY_FOR_EXECUTION' ? (
                                    <span className="flex items-center gap-1.5 bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-full text-xs font-bold border border-emerald-500/20">
                                        <CheckCircle size={12} /> READY
                                    </span>
                                ) : job.status === 'OPTIMIZING' ? (
                                    <span className="flex items-center gap-1.5 bg-indigo-500/10 text-indigo-400 px-3 py-1 rounded-full text-xs font-bold animate-pulse border border-indigo-500/20">
                                        <Loader2 size={12} className="animate-spin" /> OPTIMIZING
                                    </span>
                                ) : (
                                    <span className="flex items-center gap-1.5 bg-slate-800 text-slate-500 px-3 py-1 rounded-full text-xs font-bold border border-white/5">
                                        QUEUED
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Optimization History / Progress */}
                        <div className="p-4">
                           {(!job.optimizationHistory || job.optimizationHistory.length === 0) ? (
                               <div className="text-center py-6 text-slate-500 text-sm">
                                   Waiting for optimization agent...
                               </div>
                           ) : (
                               <div className="space-y-4">
                                   {job.optimizationHistory.map((iter, idx) => (
                                       <div key={idx} className="flex items-start gap-4 animate-in fade-in slide-in-from-left-2">
                                           <div className="flex flex-col items-center gap-1 mt-1">
                                               <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border ${
                                                   iter.score >= 85 ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-slate-800 text-slate-400 border-slate-700'
                                               }`}>
                                                   v{iter.version}
                                               </div>
                                               {idx !== job.optimizationHistory!.length - 1 && <div className="w-px h-full bg-slate-800 min-h-[20px]"></div>}
                                           </div>
                                           <div className="flex-1">
                                               <div className="flex items-center justify-between mb-1">
                                                   <span className="text-xs font-semibold text-slate-400">Iteration {iter.version}</span>
                                                   <span className={`text-xs font-bold ${iter.score >= 85 ? 'text-emerald-400' : 'text-amber-400'}`}>
                                                       ATS Score: {iter.score}/100
                                                   </span>
                                               </div>
                                               {/* Score Bar */}
                                               <div className="w-full h-1.5 bg-slate-800 rounded-full mb-2 overflow-hidden">
                                                   <div 
                                                     className={`h-full rounded-full transition-all duration-1000 ${iter.score >= 85 ? 'bg-emerald-500' : 'bg-amber-500'}`}
                                                     style={{ width: `${iter.score}%` }}
                                                   ></div>
                                               </div>
                                               <p className="text-xs text-slate-400 bg-slate-900/50 p-2 rounded border border-white/5">
                                                   {iter.changes}
                                               </p>
                                           </div>
                                       </div>
                                   ))}
                               </div>
                           )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const ExecutionView: React.FC<{ jobs: JobOpportunity[] }> = ({ jobs }) => {
    const executionJobs = jobs.filter(j => 
        ['SUBMITTING', 'SUBMITTED'].includes(j.status)
    );

    return (
        <div className="flex-1 overflow-y-auto pr-2 animate-in fade-in slide-in-from-right-4 duration-500">
             <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <Send size={20} className="text-blue-400"/>
                        Autonomous Execution Log
                    </h3>
                    <p className="text-sm text-slate-400 mt-1">
                        Real-time tracking of autonomous application submissions and artifact verification.
                    </p>
                </div>
                <div className="bg-blue-500/10 text-blue-400 px-3 py-1 rounded-full text-xs font-bold border border-blue-500/20 flex items-center gap-2">
                    <ShieldCheck size={14} /> SAFE SIMULATION MODE
                </div>
            </div>

            <div className="space-y-4">
                {executionJobs.map(job => (
                    <div key={job.id} className="glass-card rounded-xl border border-white/5 shadow-lg overflow-hidden">
                         <div className="p-4 flex items-start gap-4">
                             {/* Visual Thumbnail Artifact - Mock Browser Window */}
                             <div className="w-32 h-24 bg-slate-900 rounded-lg border border-slate-700 flex flex-col items-center justify-center shrink-0 relative overflow-hidden group shadow-md transition-all">
                                 {job.status === 'SUBMITTED' ? (
                                     <div className="relative w-full h-full bg-slate-800 flex flex-col">
                                         {/* Browser Header */}
                                         <div className="h-4 bg-slate-700 w-full flex items-center px-1.5 gap-0.5 border-b border-slate-600">
                                             <div className="w-1.5 h-1.5 rounded-full bg-red-400"></div>
                                             <div className="w-1.5 h-1.5 rounded-full bg-amber-400"></div>
                                             <div className="w-1.5 h-1.5 rounded-full bg-emerald-400"></div>
                                         </div>
                                         {/* Fake Content */}
                                         <div className="p-2 space-y-1.5 opacity-60">
                                            <div className="h-2 w-1/2 bg-slate-600 rounded-sm"></div>
                                            <div className="h-1.5 w-3/4 bg-slate-700 rounded-sm"></div>
                                            <div className="h-1.5 w-2/3 bg-slate-700 rounded-sm"></div>
                                            
                                            <div className="h-5 w-full bg-emerald-500/20 rounded mt-1 border border-emerald-500/30 flex items-center justify-center text-[7px] text-emerald-400 font-bold tracking-tight">
                                                APPLICATION SENT
                                            </div>
                                         </div>
                                         
                                         {/* Overlay Check */}
                                         <div className="absolute inset-0 bg-emerald-500/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                             <CheckCircle size={16} className="text-emerald-400" />
                                         </div>
                                     </div>
                                 ) : (
                                     <div className="flex flex-col items-center justify-center gap-2">
                                         <Loader2 size={20} className="text-slate-500 animate-spin" />
                                         <span className="text-[9px] text-slate-500 font-medium">CONNECTING...</span>
                                     </div>
                                 )}
                             </div>

                             <div className="flex-1">
                                 <div className="flex justify-between items-start mb-2">
                                     <div>
                                         <h4 className="font-bold text-white text-lg">{job.company}</h4>
                                         <p className="text-sm text-slate-400">{job.role}</p>
                                     </div>
                                     {job.status === 'SUBMITTED' ? (
                                         <span className="bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-full text-xs font-bold border border-emerald-500/20 flex items-center gap-1">
                                             SUBMITTED
                                         </span>
                                     ) : (
                                        <span className="bg-blue-500/10 text-blue-400 px-3 py-1 rounded-full text-xs font-bold border border-blue-500/20 animate-pulse flex items-center gap-1">
                                            EXECUTING...
                                        </span>
                                     )}
                                 </div>
                                 
                                 <div className="grid grid-cols-2 gap-4 mt-3">
                                     <div className="bg-slate-900/50 p-2 rounded border border-white/5">
                                         <p className="text-[10px] text-slate-500 uppercase">Method</p>
                                         <p className="text-xs font-semibold text-slate-300">
                                             {job.submissionArtifact?.method || 'Detecting portal...'}
                                         </p>
                                     </div>
                                     <div className="bg-slate-900/50 p-2 rounded border border-white/5">
                                         <p className="text-[10px] text-slate-500 uppercase">Artifact</p>
                                         <p className="text-xs font-semibold text-slate-300 truncate">
                                             {job.submissionArtifact ? `Proof #${job.submissionArtifact.id}` : 'Pending...'}
                                         </p>
                                     </div>
                                 </div>
                                 
                                 {job.submissionArtifact && (
                                     <div className="mt-2 flex items-center gap-2 text-[10px] text-slate-500">
                                         <Clock size={10} />
                                         <span>Timestamp: {new Date(job.submissionArtifact.timestamp).toLocaleTimeString()}</span>
                                         <span>•</span>
                                         <span>Resume v{job.submissionArtifact.resumeVersionUsed}</span>
                                     </div>
                                 )}
                             </div>
                         </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

const LearningSummaryView: React.FC<{ learning: LearningArtifacts }> = ({ learning }) => {
  return (
    <div className="flex-1 overflow-y-auto pr-2 animate-in fade-in slide-in-from-right-4 duration-500">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <BrainCircuit size={20} className="text-violet-400"/>
            Learning & Strategy Core
          </h3>
          <p className="text-sm text-slate-400 mt-1">
            Analyzing autonomous run to update heuristics and improve future performance.
          </p>
        </div>
        <div className="bg-violet-500/10 text-violet-400 px-3 py-1 rounded-full text-xs font-bold border border-violet-500/20 flex items-center gap-2">
          <CheckCircle size={14} /> SYSTEM READY FOR NEXT RUN
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Insights Column */}
        <div className="space-y-4">
          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <Lightbulb size={14} /> Identified Patterns
          </h4>
          {learning.insights.map((insight, idx) => (
            <div key={idx} className="glass-card p-4 rounded-xl border border-white/5 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wide ${
                  insight.type === 'PATTERN' ? 'bg-blue-500/10 text-blue-400' :
                  insight.type === 'PERFORMANCE' ? 'bg-emerald-500/10 text-emerald-400' :
                  'bg-amber-500/10 text-amber-400'
                }`}>
                  {insight.type}
                </span>
                <span className="text-[10px] text-slate-500 font-mono">
                  CONFIDENCE: {(insight.confidence * 100).toFixed(0)}%
                </span>
              </div>
              <p className="text-sm font-medium text-slate-300 leading-relaxed">
                {insight.description}
              </p>
            </div>
          ))}
        </div>

        {/* Directives Column */}
        <div className="space-y-4">
          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <GitBranch size={14} /> Strategic Directives
          </h4>
          {learning.directives.map((directive, idx) => (
            <div key={idx} className="glass-card p-4 rounded-xl border border-white/5 shadow-sm border-l-4 border-l-violet-500">
              <div className="flex items-center gap-2 mb-2">
                <span className={`text-xs font-bold px-2 py-1 rounded uppercase ${
                   directive.action === 'PRIORITIZE' ? 'bg-emerald-500/10 text-emerald-400' :
                   directive.action === 'AVOID' ? 'bg-rose-500/10 text-rose-400' :
                   'bg-indigo-500/10 text-indigo-400'
                }`}>
                  {directive.action}
                </span>
                <span className="text-sm font-bold text-white truncate flex-1">
                  {directive.target}
                </span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed bg-slate-900/30 p-3 rounded-lg border border-white/5">
                <span className="font-semibold text-slate-300">Reasoning: </span> 
                {directive.reasoning}
              </p>
            </div>
          ))}
          
          <div className="mt-4 bg-violet-500/10 border border-violet-500/20 rounded-lg p-4 flex items-center gap-4">
             <div className="w-10 h-10 bg-slate-900 rounded-full flex items-center justify-center text-violet-400 shadow-sm">
                <TrendingUp size={20} />
             </div>
             <div>
                <p className="text-sm font-bold text-violet-300">Long-Term Memory Updated</p>
                <p className="text-xs text-violet-400/70">Directives persisted for SEQ-006 optimization.</p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Workspace: React.FC<WorkspaceProps> = ({ state, activeAgent, onStart, onPause, onReset, insight, onFileUpload, resumeText }) => {
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      onFileUpload(selectedFile);
    }
  };

  const triggerUpload = () => {
    fileInputRef.current?.click();
  };

  const isRunning = state.status === SystemStatus.RUNNING;
  const isPaused = state.status === SystemStatus.PAUSED;
  const isIdle = state.status === SystemStatus.IDLE;
  const isCompleted = state.status === SystemStatus.COMPLETED;
  
  // View Logic
  const isLearningPhase = !!state.learningArtifacts && !isCompleted; 
  const isExecutionPhase = !isLearningPhase && state.jobOpportunities.some(j => ['SUBMITTING', 'SUBMITTED'].includes(j.status)) && !isCompleted;
  const isATSPhase = !isLearningPhase && !isExecutionPhase && state.jobOpportunities.some(j => ['OPTIMIZATION_QUEUED', 'OPTIMIZING', 'READY_FOR_EXECUTION'].includes(j.status)) && !isCompleted;
  const showJobs = !isLearningPhase && state.jobOpportunities.length > 0 && !isATSPhase && !isExecutionPhase && !isCompleted;
  const showProfile = !isLearningPhase && state.candidateProfile && !showJobs && !isATSPhase && !isExecutionPhase && !isCompleted;
  const showIdle = !file && isIdle;

  return (
    <div className="flex-1 p-6 flex flex-col gap-6 overflow-hidden relative">
      
      {/* Background Ambience */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
          <div className="absolute top-[-10%] left-[20%] w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[100px]"></div>
          <div className="absolute bottom-[-10%] right-[20%] w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-[100px]"></div>
      </div>

      {/* Top Action Bar */}
      <div className="flex items-center justify-between glass-panel p-4 rounded-xl z-10 shrink-0">
        <div>
          <h2 className="text-lg font-semibold text-white tracking-tight">Mission Workspace</h2>
          <p className="text-sm text-slate-400">
            {isRunning ? 'Autonomous sequence running...' : isCompleted ? 'Mission phase completed.' : 'Configure inputs and monitor agent outputs.'}
          </p>
        </div>
        <div className="flex gap-2">
           
          {isRunning && (
            <button 
              onClick={onPause}
              className="flex items-center gap-2 px-4 py-2 bg-amber-500/10 text-amber-400 rounded-lg font-medium hover:bg-amber-500/20 transition-colors border border-amber-500/20"
            >
              <Pause size={16} fill="currentColor" />
              Pause
            </button>
          )}

          {isPaused && (
             <button 
             onClick={onStart}
             className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-500/25"
           >
             <Play size={16} fill="currentColor" />
             Resume
           </button>
          )}

          <button 
            onClick={() => { setFile(null); onReset(); }}
            className="flex items-center gap-2 px-4 py-2 bg-white/5 text-slate-300 rounded-lg font-medium hover:bg-white/10 transition-colors border border-white/10"
            title="Reset Mission"
          >
            <RotateCcw size={16} />
          </button>
        </div>
      </div>

      {/* Main Visualizer Area */}
      <div className="flex-1 glass-card rounded-xl shadow-2xl flex flex-col overflow-hidden relative z-10">
        
        {/* Inner Grid Pattern */}
        <div className="absolute inset-0 opacity-[0.05]" style={{ backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.1) 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>

        {/* Content */}
        <div className="relative z-10 flex-1 flex flex-col p-8 overflow-y-auto overflow-x-hidden">
          
          {/* Phase 0: Upload & Persistence Status */}
          {showIdle && (
            <div className="flex-1 flex flex-col items-center justify-center text-center max-w-md mx-auto animate-in fade-in zoom-in duration-500">
              <div className="w-24 h-24 bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl flex items-center justify-center mb-8 border border-white/10 shadow-2xl">
                <UploadCloud size={48} className="text-indigo-400 drop-shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-3 tracking-tight">Initialize Candidate Profile</h3>
              <p className="text-slate-400 mb-8 leading-relaxed">Upload a resume to instantiate the Candidate Understanding Agent and begin the autonomous loop.</p>
              
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                className="hidden" 
                accept=".pdf,.txt,.docx" 
              />
              <button 
                onClick={triggerUpload}
                className="px-8 py-3 bg-white text-slate-950 font-bold rounded-lg hover:bg-slate-200 transition-all shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:scale-105 active:scale-95"
              >
                Select Resume File
              </button>

              {/* Memory Persistence Indicator */}
              {state.learningArtifacts && (
                 <div className="mt-12 bg-emerald-500/5 border border-emerald-500/20 p-4 rounded-xl flex items-center gap-3 text-left w-full animate-in slide-in-from-bottom-2 fade-in backdrop-blur-sm">
                    <div className="w-10 h-10 bg-emerald-500/10 rounded-full flex items-center justify-center text-emerald-400 shadow-sm shrink-0 border border-emerald-500/20">
                        <BrainCircuit size={20} />
                    </div>
                    <div>
                        <p className="text-sm font-bold text-emerald-400 flex items-center gap-2">
                           Memory Core Active <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded-full border border-emerald-500/30">v2.1</span>
                        </p>
                        <p className="text-xs text-emerald-500/70 mt-0.5">
                           Loaded {state.learningArtifacts.directives.length} strategic directives from previous run.
                        </p>
                    </div>
                 </div>
              )}
            </div>
          )}

          {/* Phase 1: Uploaded but Pre-Analysis */}
          {file && !state.candidateProfile && (
             <div className="flex-1 flex flex-col items-center justify-center gap-6">
                {/* Resume Card */}
                <div className="glass-panel rounded-lg p-4 flex items-center justify-between w-full max-w-lg border-l-4 border-l-indigo-500">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-slate-800 rounded-lg border border-slate-700 flex items-center justify-center text-slate-400">
                            <FileText size={20} />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-white">{file.name}</p>
                            <p className="text-xs text-slate-500">{(file.size / 1024).toFixed(0)} KB • Awaiting Analysis</p>
                        </div>
                    </div>
                </div>

                {/* Active Agent Visualization during Analysis */}
                {activeAgent && (
                     <div className="glass-card rounded-xl p-6 shadow-[0_0_30px_rgba(0,0,0,0.3)] w-full max-w-lg animate-pulse border border-indigo-500/30">
                        <div className="flex items-center gap-4 mb-4">
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-lg ${activeAgent.color}`}>
                                <Loader2 size={24} className="animate-spin" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-white">{activeAgent.name} Working...</h3>
                                <p className="text-sm text-slate-400">{activeAgent.description}</p>
                            </div>
                        </div>
                        
                        <div className="bg-slate-950 rounded-lg p-4 font-mono text-xs text-emerald-400 overflow-hidden relative min-h-[80px] border border-white/5 shadow-inner">
                            <div className="absolute top-2 right-2 text-slate-600 flex items-center gap-1">
                                <BrainCircuit size={14} />
                                <span>GEMINI 3 PRO</span>
                            </div>
                            <p className="mb-2 text-slate-500">// Thinking Process</p>
                            <p className="typing-cursor text-emerald-200">{insight}</p>
                        </div>
                     </div>
                )}
             </div>
          )}
          
          {/* Phase 2: Analysis Complete - Show Profile */}
          {showProfile && (
            <ProfileView profile={state.candidateProfile!} />
          )}

           {/* Phase 3: Analysis Complete - Show Jobs */}
           {showJobs && (
            <JobTargetingView jobs={state.jobOpportunities} />
           )}
           
           {/* Phase 4: ATS Optimization */}
           {isATSPhase && (
               <ATSOptimizationView jobs={state.jobOpportunities} />
           )}
           
           {/* Phase 5: Execution */}
           {isExecutionPhase && (
               <ExecutionView jobs={state.jobOpportunities} />
           )}
           
           {/* Phase 6: Learning & Strategy - Running */}
           {isLearningPhase && (
             <LearningSummaryView learning={state.learningArtifacts!} />
           )}

           {/* COMPLETED: Hero Summary + User Transparency Layer */}
           {isCompleted && state.learningArtifacts && (
             <>
                <HeroSummary learning={state.learningArtifacts} />
                <div className="border-t border-white/5 my-12 w-full"></div>
                <TransparencyReport 
                    jobs={state.jobOpportunities} 
                    learning={state.learningArtifacts} 
                    originalResume={resumeText || MOCK_RESUME_TEXT} 
                />
             </>
           )}

        </div>
      </div>
    </div>
  );
};

export default Workspace;