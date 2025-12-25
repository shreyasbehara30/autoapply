export enum AgentStatus {
  IDLE = 'IDLE',
  QUEUED = 'QUEUED',
  RUNNING = 'RUNNING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED'
}

export enum SystemStatus {
  IDLE = 'IDLE',
  RUNNING = 'RUNNING',
  PAUSED = 'PAUSED',
  COMPLETED = 'COMPLETED'
}

export interface Agent {
  id: string;
  name: string;
  role: string;
  description: string;
  status: AgentStatus;
  color: string;
}

export interface LogEntry {
  id: string;
  timestamp: number;
  agentId: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'action';
  details?: string;
}

export interface ExecutionStep {
  id: string;
  agentId: string;
  action: string;
  duration: number; // Simulated duration in ms
  details?: any;
}

export interface CandidateProfile {
  summary: string;
  skills: {
    category: string;
    items: string[];
  }[];
  experienceYears: number;
  seniority: string;
  roleFit: {
    role: string;
    match: number; // 0-100
    reasoning: string;
  }[];
  locations: string[];
}

export interface OptimizationIteration {
  version: number;
  score: number;
  changes: string;
  timestamp: number;
}

export interface SubmissionArtifact {
  id: string;
  timestamp: number;
  screenshotMock: string; // CSS/Visual representation
  method: 'Portal (Greenhouse)' | 'Portal (Lever)' | 'Portal (Workday)' | 'Email' | 'Easy Apply';
  resumeVersionUsed: number;
  status: 'SUBMITTED';
}

export interface JobOpportunity {
  id: string;
  company: string;
  role: string;
  location: string;
  source: string;
  matchScore: number; // 0-100
  reasoning: string;
  status: 'QUEUED' | 'OPTIMIZATION_QUEUED' | 'OPTIMIZING' | 'READY_FOR_EXECUTION' | 'SUBMITTING' | 'SUBMITTED' | 'APPLIED' | 'REJECTED';
  optimizationHistory?: OptimizationIteration[];
  optimizedResume?: string;
  submissionArtifact?: SubmissionArtifact;
}

export interface LearningInsight {
  type: 'PATTERN' | 'PERFORMANCE' | 'ANOMALY';
  description: string;
  confidence: number;
}

export interface StrategyDirective {
  action: 'PRIORITIZE' | 'AVOID' | 'EMPHASIZE' | 'EXPAND';
  target: string;
  reasoning: string;
}

export interface LearningArtifacts {
  insights: LearningInsight[];
  directives: StrategyDirective[];
  timestamp: number;
}

export interface OrchestratorState {
  status: SystemStatus;
  currentPhase: string;
  activeAgentId: string | null;
  memoryUsage: number;
  logs: LogEntry[];
  progress: number;
  candidateProfile: CandidateProfile | null;
  jobOpportunities: JobOpportunity[];
  learningArtifacts?: LearningArtifacts;
}