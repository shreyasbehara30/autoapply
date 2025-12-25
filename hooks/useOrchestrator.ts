import { useState, useEffect, useRef, useCallback } from 'react';
import { OrchestratorState, SystemStatus, LogEntry, AgentStatus, CandidateProfile, JobOpportunity } from '../types';
import { AGENTS, EXECUTION_PLAN, MOCK_RESUME_TEXT } from '../constants';
import { getOrchestratorInsight, analyzeResume, findJobOpportunities, runOptimizationIteration, planExecution, executeApplication, generateLearningInsights } from '../services/geminiService';

const INITIAL_STATE: OrchestratorState = {
  status: SystemStatus.IDLE,
  currentPhase: 'Initialization',
  activeAgentId: null,
  memoryUsage: 12, // MB
  logs: [],
  progress: 0,
  candidateProfile: null,
  jobOpportunities: []
};

export const useOrchestrator = () => {
  const [state, setState] = useState<OrchestratorState>(INITIAL_STATE);
  const [agents, setAgents] = useState(AGENTS);
  const [planIndex, setPlanIndex] = useState(0);
  const [insight, setInsight] = useState<string>("System Ready.");
  const [resumeText, setResumeText] = useState<string | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  
  // Ref to access state inside callbacks without triggering dependency changes
  const stateRef = useRef(state);
  
  // Sync state to ref
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const toggleDemoMode = () => setIsDemoMode(prev => !prev);

  const addLog = useCallback((agentId: string, message: string, type: LogEntry['type'] = 'info') => {
    setState(prev => ({
      ...prev,
      logs: [
        ...prev.logs,
        {
          id: Math.random().toString(36).substr(2, 9),
          timestamp: Date.now(),
          agentId,
          message,
          type
        }
      ],
      memoryUsage: prev.memoryUsage + (Math.random() * 0.8)
    }));
  }, []);

  const updateAgentStatus = (agentId: string, status: AgentStatus) => {
    setAgents(prev => ({
      ...prev,
      [agentId]: { ...prev[agentId], status }
    }));
  };

  const startSequence = useCallback(() => {
    if (state.status === SystemStatus.IDLE || state.status === SystemStatus.PAUSED) {
      setState(prev => ({ ...prev, status: SystemStatus.RUNNING }));
    }
  }, [state.status]);

  const setResumeFile = async (file: File) => {
    addLog('ORCHESTRATOR', `SEQ-001: Resume '${file.name}' received. Storing in volatile memory.`, 'info');
    
    // If we have memory from a previous run, log it
    if (state.learningArtifacts) {
       addLog('STRATEGY', `Long-Term Memory Loaded: ${state.learningArtifacts.directives.length} directives applied to current context.`, 'success');
    }

    startSequence();
    try {
      const text = await file.text();
      if (text.length < 50 || text.includes('\0')) {
        console.log("Binary file detected, using high-fidelity mock data for demo.");
        setResumeText(MOCK_RESUME_TEXT);
      } else {
        setResumeText(text);
      }
    } catch (e) {
      console.log("Error reading file, using mock.", e);
      setResumeText(MOCK_RESUME_TEXT);
    }
  };

  const processNextStep = useCallback(async () => {
    const currentState = stateRef.current; // Use Ref to get latest state without causing re-renders loop

    if (planIndex >= EXECUTION_PLAN.length) {
      setState(prev => ({ ...prev, status: SystemStatus.COMPLETED, activeAgentId: null, progress: 100 }));
      addLog('ORCHESTRATOR', 'All planned phases completed successfully.', 'success');
      return;
    }

    const step = EXECUTION_PLAN[planIndex];
    // Calculate duration based on Demo Mode (5x speed if demo)
    const stepDuration = isDemoMode ? Math.max(200, step.duration / 5) : step.duration;
    
    // Update State
    setState(prev => ({ 
      ...prev, 
      activeAgentId: step.agentId,
      progress: Math.round(((planIndex + 1) / EXECUTION_PLAN.length) * 100)
    }));
    updateAgentStatus(step.agentId, AgentStatus.RUNNING);

    // -- PHASE 2: CANDIDATE AGENT INTERCEPTION --
    if (step.agentId === 'CANDIDATE' && step.action.includes('semantic analysis')) {
       addLog(step.agentId, 'Deep semantic analysis initiated via Gemini 3 Pro...', 'info');
       // Fast track if demo mode
       const start = Date.now();
       const profile = await analyzeResume(resumeText || MOCK_RESUME_TEXT);
       const duration = Date.now() - start;
       setState(prev => ({ ...prev, candidateProfile: profile }));
       addLog('CANDIDATE', `Profile generated successfully (${duration}ms).`, 'success');
       updateAgentStatus(step.agentId, AgentStatus.COMPLETED);
       setPlanIndex(prev => prev + 1);
       return;
    }

    // -- PHASE 3: MARKET AGENT INTERCEPTION (DATA FETCH) --
    if (step.agentId === 'MARKET' && step.action.includes('Applying semantic filters')) {
        addLog(step.agentId, 'Cross-referencing candidate vector with global job index...', 'info');
        const start = Date.now();
        const profileToUse = currentState.candidateProfile || await analyzeResume(resumeText || MOCK_RESUME_TEXT);
        
        // Use strategies from memory if available
        const opportunities = await findJobOpportunities(
            profileToUse, 
            currentState.learningArtifacts?.directives
        );
        const duration = Date.now() - start;
        
        setState(prev => ({ ...prev, jobOpportunities: opportunities }));
        addLog('MARKET', `Initial filter passed: ${opportunities.length} candidates found (${duration}ms).`, 'success');
        
        setPlanIndex(prev => prev + 1);
        return;
    }

    // -- PHASE 3: LOCKING TARGETS INTERCEPTION --
    if (step.agentId === 'ORCHESTRATOR' && step.action.includes('Locking targets')) {
      addLog('ORCHESTRATOR', 'Freezing state for optimization sequence...', 'action');
      
      setState(prev => ({
        ...prev,
        jobOpportunities: prev.jobOpportunities.map(job => ({
          ...job,
          status: 'OPTIMIZATION_QUEUED'
        }))
      }));
      
      addLog('ORCHESTRATOR', 'Targets locked. Ready for ATS Agent handover.', 'success');
      setPlanIndex(prev => prev + 1);
      return;
    }

    // -- PHASE 4: ATS OPTIMIZATION LOOP INTERCEPTION --
    if (step.agentId === 'ATS' && step.action.includes('Executing Vibe Engineering Loop')) {
       const jobsToOptimize = currentState.jobOpportunities.filter(j => j.status === 'OPTIMIZATION_QUEUED');
       
       for (const job of jobsToOptimize) {
          addLog('ATS', `SEQ-003: Initiating Optimization for role: ${job.role} @ ${job.company}`, 'action');
          
          setState(prev => ({
             ...prev,
             jobOpportunities: prev.jobOpportunities.map(j => 
                j.id === job.id ? { ...j, status: 'OPTIMIZING', optimizationHistory: [] } : j
             )
          }));

          let currentScore = 0;
          const iterations = isDemoMode ? 2 : 3; // Reduce iterations in demo mode
          
          for (let i = 1; i <= iterations; i++) {
             addLog('ATS', `SEQ-003: [${job.company}] Iteration ${i}: Generating Variant -> Verifying ATS Score...`, 'info');
             const result = await runOptimizationIteration(job, i);
             currentScore = result.score;
             
             setState(prev => ({
                ...prev,
                jobOpportunities: prev.jobOpportunities.map(j => 
                   j.id === job.id ? {
                      ...j, 
                      optimizationHistory: [...(j.optimizationHistory || []), {
                         version: i,
                         score: result.score,
                         changes: result.changes,
                         timestamp: Date.now()
                      }]
                   } : j
                )
             }));

             if (currentScore < 85 && i < 3) {
                addLog('ATS', `SEQ-003: [${job.company}] ATS Score: ${currentScore} (Threshold not met). Refining...`, 'warning');
             } else {
                addLog('ATS', `SEQ-003: [${job.company}] ATS Score: ${currentScore} (Confidence Threshold Met).`, 'success');
                break;
             }
             
             await new Promise(r => setTimeout(r, isDemoMode ? 400 : 1200));
          }
          
          setState(prev => ({
             ...prev,
             jobOpportunities: prev.jobOpportunities.map(j => 
                j.id === job.id ? { 
                  ...j, 
                  status: 'READY_FOR_EXECUTION',
                  optimizedResume: `[Optimized Resume Data for ${job.company} - v${j.optimizationHistory?.length || 1}]`
                } : j
             )
          }));
          addLog('ATS', `SEQ-003: [${job.company}] Optimized resume locked for execution.`, 'success');
          await new Promise(r => setTimeout(r, isDemoMode ? 200 : 800)); 
       }

       setPlanIndex(prev => prev + 1);
       return;
    }

    // -- PHASE 5: EXECUTION AGENT INTERCEPTION --
    if (step.agentId === 'EXECUTION' && step.action.includes('Executing autonomous submission')) {
        const jobsToExecute = currentState.jobOpportunities.filter(j => j.status === 'READY_FOR_EXECUTION');
        
        for (const job of jobsToExecute) {
            addLog('EXECUTION', `SEQ-004: Starting execution sequence for ${job.company}`, 'action');
            
            // Set status to SUBMITTING
            setState(prev => ({
                ...prev,
                jobOpportunities: prev.jobOpportunities.map(j => j.id === job.id ? { ...j, status: 'SUBMITTING' } : j)
            }));

            // Step A: Planning
            const planLog = await planExecution(job);
            addLog('EXECUTION', `SEQ-004: [${job.company}] ${planLog}`, 'info');
            await new Promise(r => setTimeout(r, isDemoMode ? 200 : 800));

            // Step B: Execution Simulation
            addLog('EXECUTION', `SEQ-004: [${job.company}] Filling form data (Name, Email, Exp)...`, 'info');
            await new Promise(r => setTimeout(r, isDemoMode ? 200 : 800));
            
            addLog('EXECUTION', `SEQ-004: [${job.company}] Uploading optimized resume artifact...`, 'info');
            
            // Step C: Artifact Capture
            const artifact = await executeApplication(job);
            
            // Step D: Finalize
            setState(prev => ({
                ...prev,
                jobOpportunities: prev.jobOpportunities.map(j => j.id === job.id ? {
                    ...j,
                    status: 'SUBMITTED',
                    submissionArtifact: artifact
                } : j)
            }));
            
            addLog('EXECUTION', `SEQ-004: [${job.company}] Application successfully submitted. Proof stored.`, 'success');
            await new Promise(r => setTimeout(r, isDemoMode ? 300 : 1000));
        }
        
        setPlanIndex(prev => prev + 1);
        return;
    }

    // -- PHASE 6: LEARNING & STRATEGY INTERCEPTION --
    if (step.agentId === 'STRATEGY' && step.action.includes('Analyzing execution telemetry')) {
        addLog('STRATEGY', 'SEQ-005: Reading execution artifacts and ATS feedback...', 'info');
        
        const learningData = await generateLearningInsights(
            currentState.candidateProfile || await analyzeResume(resumeText || MOCK_RESUME_TEXT),
            currentState.jobOpportunities
        );
        
        setState(prev => ({
            ...prev,
            learningArtifacts: learningData
        }));

        addLog('STRATEGY', 'SEQ-005: Pattern analysis complete. Directives synthesized.', 'success');
        addLog('STRATEGY', 'SEQ-005: Memory core updated with 3 strategic adjustments.', 'action');
        
        setPlanIndex(prev => prev + 1);
        return;
    }

    // -- STANDARD MOCK EXECUTION --
    addLog(step.agentId, step.action, 'action');

    // Get Gemini Insight periodically
    if (planIndex % 3 === 0) {
      const thought = await getOrchestratorInsight(currentState.logs);
      setInsight(thought);
    }

    // Schedule next step
    timerRef.current = setTimeout(() => {
      // Transition Handling
      if (step.action.includes('Completed') || step.action.includes('Mission Complete')) {
         if (step.agentId === 'MARKET') updateAgentStatus('MARKET', AgentStatus.COMPLETED);
         if (step.agentId === 'CANDIDATE') updateAgentStatus('CANDIDATE', AgentStatus.COMPLETED);
         if (step.agentId === 'ATS') updateAgentStatus('ATS', AgentStatus.COMPLETED);
         if (step.agentId === 'EXECUTION') updateAgentStatus('EXECUTION', AgentStatus.COMPLETED);
         if (step.agentId === 'STRATEGY') updateAgentStatus('STRATEGY', AgentStatus.COMPLETED);
      } else if (step.agentId === 'ORCHESTRATOR') {
        // Orchestrator stays active
      } else {
         if (step.agentId !== 'MARKET' || step.action.includes('Completed')) {
             updateAgentStatus(step.agentId, AgentStatus.IDLE);
         }
      }
      
      setPlanIndex(prev => prev + 1);
    }, stepDuration);

  }, [planIndex, addLog, resumeText, isDemoMode]); // Stable dependencies (mostly)

  // Main Loop
  useEffect(() => {
    if (state.status === SystemStatus.RUNNING && !timerRef.current) {
      processNextStep();
    }
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [state.status, planIndex, processNextStep]);

  const pauseSequence = () => {
    setState(prev => ({ ...prev, status: SystemStatus.PAUSED }));
    addLog('ORCHESTRATOR', 'System paused by user.', 'warning');
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const resetSequence = () => {
    // PERSISTENCE: Keep learning artifacts from the previous run to simulate long-term memory
    const existingMemory = state.learningArtifacts;
    
    setState({
      ...INITIAL_STATE,
      learningArtifacts: existingMemory // Inject memory into new state
    });
    setAgents(AGENTS);
    setPlanIndex(0);
    setInsight(existingMemory ? "Memory Core Loaded. Waiting for inputs." : "System Ready.");
    setResumeText(null);
    if (timerRef.current) clearTimeout(timerRef.current);
  };

  return {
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
  };
};