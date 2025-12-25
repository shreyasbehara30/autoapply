import React from 'react';
import Header from './components/Layout/Header';
import Timeline from './components/Dashboard/Timeline';
import Workspace from './components/Dashboard/Workspace';
import RightPanel from './components/Dashboard/RightPanel';
import { useOrchestrator } from './hooks/useOrchestrator';

const App: React.FC = () => {
  const { 
    state, 
    agents, 
    startSequence, 
    pauseSequence, 
    resetSequence,
    insight,
    setResumeFile,
    resumeText,
    isDemoMode,
    toggleDemoMode
  } = useOrchestrator();

  const activeAgent = state.activeAgentId ? agents[state.activeAgentId] : null;

  return (
    <div className="h-screen w-screen flex flex-col bg-[#020617] text-slate-100 overflow-hidden relative">
       {/* Global Ambient Glow */}
       <div className="absolute top-[-20%] left-[-10%] w-[800px] h-[800px] bg-indigo-900/10 rounded-full blur-[120px] pointer-events-none"></div>
       <div className="absolute bottom-[-20%] right-[-10%] w-[800px] h-[800px] bg-blue-900/10 rounded-full blur-[120px] pointer-events-none"></div>

      <Header 
        status={state.status} 
        isDemoMode={isDemoMode}
        toggleDemoMode={toggleDemoMode}
      />
      
      <main className="flex-1 flex overflow-hidden relative z-10">
        {/* Left Panel: Timeline */}
        <Timeline logs={state.logs} />
        
        {/* Center Panel: Workspace */}
        <Workspace 
          state={state} 
          activeAgent={activeAgent}
          onStart={startSequence}
          onPause={pauseSequence}
          onReset={resetSequence}
          insight={insight}
          onFileUpload={setResumeFile}
          resumeText={resumeText}
        />
        
        {/* Right Panel: System Overview */}
        <RightPanel agents={agents} state={state} />
      </main>
    </div>
  );
};

export default App;