import { Agent, AgentStatus, ExecutionStep } from './types';

export const MOCK_RESUME_TEXT = `
ALEXANDER CHEN
Senior Software Architect

SUMMARY
Results-driven software architect with 10 years of experience designing scalable distributed systems.
Expertise in React, Node.js, and Cloud Infrastructure. Passionate about AI integration and developer tooling.

EXPERIENCE
Staff Engineer | TechFlow Systems | 2020 - Present
- Led migration of legacy monolith to microservices architecture using Node.js and Kubernetes.
- Improved system uptime by 99.9% and reduced latency by 40%.
- Mentored a team of 12 senior engineers.

Senior Developer | CodeStream Inc | 2016 - 2020
- Built real-time collaboration tools using WebSockets and React.
- Optimized frontend performance, achieving a 95+ Lighthouse score.

SKILLS
- Languages: TypeScript, JavaScript, Python, Go
- Frontend: React, Next.js, Redux, Tailwind CSS
- Backend: Node.js, Express, NestJS, GraphQL
- Cloud: AWS (Lambda, ECS, S3), Google Cloud Platform
- Database: PostgreSQL, MongoDB, Redis

EDUCATION
B.S. Computer Science, University of California, Berkeley
`;

export const AGENTS: Record<string, Agent> = {
  ORCHESTRATOR: {
    id: 'ORCHESTRATOR',
    name: 'Orchestrator',
    role: 'System Controller',
    description: 'Manages global state, delegates tasks, and maintains the execution timeline.',
    status: AgentStatus.IDLE,
    color: 'bg-slate-800'
  },
  CANDIDATE: {
    id: 'CANDIDATE',
    name: 'Candidate Agent',
    role: 'Profile Analyst',
    description: 'Analyzes resume, extracts skills, and builds the user profile.',
    status: AgentStatus.IDLE,
    color: 'bg-blue-600'
  },
  MARKET: {
    id: 'MARKET',
    name: 'Market Intel Agent',
    role: 'Job Scout',
    description: 'Scans job boards and aggregates opportunities matching the profile.',
    status: AgentStatus.IDLE,
    color: 'bg-indigo-600'
  },
  STRATEGY: {
    id: 'STRATEGY',
    name: 'Strategy Agent',
    role: 'Decision Maker',
    description: 'Filters opportunities and formulates application strategies.',
    status: AgentStatus.IDLE,
    color: 'bg-violet-600'
  },
  ATS: {
    id: 'ATS',
    name: 'ATS Optimizer',
    role: 'Content Engineer',
    description: 'Optimizes resume keywords and structure for specific job descriptions.',
    status: AgentStatus.IDLE,
    color: 'bg-emerald-600'
  },
  EXECUTION: {
    id: 'EXECUTION',
    name: 'Execution Agent',
    role: 'Application Bot',
    description: 'Submits applications and tracks status.',
    status: AgentStatus.IDLE,
    color: 'bg-rose-600'
  }
};

// Simulation Sequence - Phases 2, 3, 4, 5 & 6
export const EXECUTION_PLAN: ExecutionStep[] = [
  // --- PHASE 2: Candidate Understanding ---
  { id: '1', agentId: 'ORCHESTRATOR', action: 'SEQ-001: Initializing autonomous protocols...', duration: 1000 },
  { id: '2', agentId: 'ORCHESTRATOR', action: 'Activating Candidate Understanding Agent...', duration: 800 },
  { id: '3', agentId: 'CANDIDATE', action: 'Candidate Understanding Agent started', duration: 1000 },
  { id: '4', agentId: 'CANDIDATE', action: 'Performing deep semantic analysis...', duration: 2500, details: { method: 'Gemini 3 Pro Context Window' } }, // Phase 2 Interception
  { id: '5', agentId: 'CANDIDATE', action: 'Constructing structured profile object...', duration: 1200 },
  { id: '6', agentId: 'ORCHESTRATOR', action: 'Candidate profile stored in memory', duration: 800 },
  { id: '7', agentId: 'ORCHESTRATOR', action: 'Phase 2: Candidate Analysis Completed', duration: 500 },

  // --- PHASE 3: Market Intelligence ---
  { id: '8', agentId: 'ORCHESTRATOR', action: 'SEQ-002: Initiating Market Intelligence protocols...', duration: 1000 },
  { id: '9', agentId: 'MARKET', action: 'Market Intelligence Agent started', duration: 800 },
  { id: '10', agentId: 'MARKET', action: 'Scanning decentralized job nodes (LinkedIn, BuiltIn, Indeed)...', duration: 3000 },
  { id: '11', agentId: 'MARKET', action: 'Applying semantic filters (Skills, Seniority, Location)...', duration: 2500, details: { filter: 'Probability > 85%' } }, // Phase 3 Interception (Data Load)
  
  { id: '11b', agentId: 'MARKET', action: 'Scoring roles against global match threshold...', duration: 1500, details: { threshold: '0.85', logic: 'Vector Cosine Similarity' } },
  { id: '11c', agentId: 'MARKET', action: 'Filtering low-probability opportunities...', duration: 1200 },
  
  { id: '12', agentId: 'ORCHESTRATOR', action: 'High-probability opportunities identified.', duration: 1000 },
  { id: '12b', agentId: 'ORCHESTRATOR', action: 'Locking targets for ATS Optimization sequence...', duration: 1000, details: { state: 'LOCKED', next: 'ATS_AGENT' } },
  { id: '13', agentId: 'ORCHESTRATOR', action: 'Phase 3: Market Intelligence Completed', duration: 500 },

  // --- PHASE 4: ATS Optimization ---
  { id: '14', agentId: 'ORCHESTRATOR', action: 'SEQ-003: Activating ATS Optimization Agent...', duration: 1000 },
  { id: '15', agentId: 'ATS', action: 'ATS Optimization Agent started', duration: 800 },
  { id: '16', agentId: 'ATS', action: 'Loading locked targets from memory...', duration: 1000 },
  { id: '17', agentId: 'ATS', action: 'Executing Vibe Engineering Loop (Generate -> Verify -> Refine)...', duration: 1000 }, // Phase 4 Interception (Iterative Loop)
  { id: '18', agentId: 'ORCHESTRATOR', action: 'Phase 4: Optimization Completed. Ready for Execution.', duration: 800 },

  // --- PHASE 5: Application Execution ---
  { id: '19', agentId: 'ORCHESTRATOR', action: 'SEQ-004: Initiating Final Execution Protocol...', duration: 1000 },
  { id: '20', agentId: 'EXECUTION', action: 'Application Execution Agent started', duration: 800 },
  { id: '21', agentId: 'EXECUTION', action: 'Mounting optimized artifacts...', duration: 1000 },
  { id: '22', agentId: 'EXECUTION', action: 'Executing autonomous submission sequence (Plan -> Act -> Record)...', duration: 1000 }, // Phase 5 Interception
  { id: '23', agentId: 'ORCHESTRATOR', action: 'Phase 5: Execution Completed. Handing off to Strategy.', duration: 800 },

  // --- PHASE 6: Learning & Strategy (NEW) ---
  { id: '24', agentId: 'ORCHESTRATOR', action: 'SEQ-005: Activating Learning & Strategy Protocols...', duration: 1000 },
  { id: '25', agentId: 'STRATEGY', action: 'Learning & Strategy Agent started', duration: 800 },
  { id: '26', agentId: 'STRATEGY', action: 'Analyzing execution telemetry & ATS feedback loops...', duration: 1500 }, // Phase 6 Interception (Analysis)
  { id: '27', agentId: 'STRATEGY', action: 'Synthesizing adaptive strategy directives...', duration: 1500 },
  { id: '28', agentId: 'STRATEGY', action: 'Updating persistent memory core with new heuristics...', duration: 1000 },
  { id: '29', agentId: 'ORCHESTRATOR', action: 'Mission Complete. System entering idle state.', duration: 1000 }
];