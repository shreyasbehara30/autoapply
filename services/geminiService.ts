import { GoogleGenAI } from "@google/genai";
import { LogEntry, CandidateProfile, JobOpportunity, SubmissionArtifact, LearningArtifacts, StrategyDirective } from "../types";

// Helper to check if API key is set
const hasApiKey = () => !!process.env.API_KEY;

let aiClient: GoogleGenAI | null = null;
let isRateLimited = false; // Circuit breaker for API quota exhaustion

const getClient = () => {
  if (isRateLimited) return null; // Fast failover if we already hit quota
  if (!aiClient) {
    if (process.env.API_KEY) {
      aiClient = new GoogleGenAI({ apiKey: process.env.API_KEY });
    } else {
        console.warn("API Key missing or invalid. Please set API_KEY in your .env file.");
    }
  }
  return aiClient;
};

const handleApiError = (error: any, context: string) => {
  const errStr = JSON.stringify(error);
  if (errStr.includes('429') || errStr.includes('RESOURCE_EXHAUSTED') || (error as any)?.status === 429) {
    if (!isRateLimited) {
        console.warn(`Gemini API Quota Exceeded in ${context}. Switching to autonomous simulation mode.`);
        isRateLimited = true;
    }
  } else {
    console.error(`Gemini API Error in ${context}:`, error);
  }
};

/**
 * Simulates the Orchestrator "thinking" by asking Gemini to generate a 
 * strategic insight based on the current logs.
 */
export const getOrchestratorInsight = async (logs: LogEntry[]): Promise<string> => {
  const client = getClient();
  if (!client) {
    return "AI Core Offline: Using heuristic logic fallback.";
  }

  const recentLogs = logs.slice(-5).map(l => `[${l.agentId}]: ${l.message}`).join('\n');
  
  const prompt = `
    You are the Central Orchestrator of a high-tech autonomous career agent system called AutoApply.ai.
    Review the recent system logs:
    ${recentLogs}
    
    Provide a single, short, futuristic system status update (max 15 words).
    Style: Sci-fi interface, precise, analytical. (e.g., "Optimizing neural pathways for market scan.", "Resynchronizing agent directives.").
    Do not use markdown.
  `;

  try {
    const response = await client.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text?.trim() || "System executing planned sequence.";
  } catch (error) {
    handleApiError(error, "Orchestrator Insight");
    return "System optimizing execution metrics.";
  }
};

/**
 * Uses Gemini 3 Pro to analyze a resume and return a structured profile.
 */
export const analyzeResume = async (resumeText: string): Promise<CandidateProfile> => {
  const client = getClient();
  
  // Fallback mock data
  const fallbackProfile: CandidateProfile = {
    summary: "Senior Full Stack Engineer with 8+ years of experience in React, Node.js, and Cloud Architecture. Proven track record in scaling high-load applications.",
    skills: [
      { category: "Frontend", items: ["React", "TypeScript", "Tailwind CSS", "Next.js"] },
      { category: "Backend", items: ["Node.js", "Python", "PostgreSQL", "Redis"] },
      { category: "DevOps", items: ["AWS", "Docker", "Kubernetes", "CI/CD"] }
    ],
    experienceYears: 8,
    seniority: "Senior / Lead",
    roleFit: [
      { role: "Senior Frontend Engineer", match: 95, reasoning: "Strong React/TS mastery matched with modern UI frameworks." },
      { role: "Full Stack Developer", match: 90, reasoning: "Solid backend foundations complement frontend expertise." },
      { role: "Engineering Lead", match: 80, reasoning: "Experience indicates readiness for leadership, though management specifics are implied." }
    ],
    locations: ["Remote", "San Francisco, CA", "New York, NY"]
  };

  if (!client) {
    if (!hasApiKey()) console.warn("No API Key found, returning mock profile.");
    return new Promise(resolve => setTimeout(() => resolve(fallbackProfile), 2000));
  }

  const prompt = `
    You are the Candidate Understanding Agent for AutoApply.ai.
    Analyze the following resume text deeply using your long-context capabilities. 
    Do not just extract keywords; infer seniority, strengths, and role suitability based on project complexity and impact.

    RESUME TEXT:
    ${resumeText.slice(0, 15000)}

    Return a purely JSON object (no markdown formatting) with the following structure:
    {
      "summary": "2-sentence professional summary highlighting unique value proposition.",
      "skills": [
        { "category": "Domain (e.g. Frontend, Data)", "items": ["Skill1", "Skill2"] }
      ],
      "experienceYears": number (estimated total),
      "seniority": "Junior / Mid / Senior / Staff / Lead",
      "roleFit": [
        { "role": "Job Title", "match": number (0-100), "reasoning": "Why this fits" }
      ],
      "locations": ["List of inferred or explicit locations"]
    }
  `;

  try {
    const response = await client.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text || "{}";
    const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(jsonStr) as CandidateProfile;

  } catch (error) {
    handleApiError(error, "Candidate Analysis");
    return fallbackProfile;
  }
};

/**
 * Uses Gemini 3 Pro to identify high-probability job opportunities.
 * optionally taking strategy directives from previous runs.
 */
export const findJobOpportunities = async (
  profile: CandidateProfile, 
  strategy?: StrategyDirective[]
): Promise<JobOpportunity[]> => {
  const client = getClient();

  // High-fidelity mock data for fallback
  const fallbackJobs: JobOpportunity[] = [
    { id: 'j1', company: 'OpenAI', role: 'Member of Technical Staff', location: 'San Francisco, CA', source: 'Direct', matchScore: 98, reasoning: 'Candidate\'s distributed systems depth aligns perfectly with scaling infrastructure needs.', status: 'QUEUED' },
    { id: 'j2', company: 'Linear', role: 'Senior Product Engineer', location: 'Remote', source: 'Work at a Startup', matchScore: 94, reasoning: 'Demonstrated craftsmanship in React/TS is a direct match for Linear\'s quality standards.', status: 'QUEUED' },
    { id: 'j3', company: 'Anthropic', role: 'Full Stack Engineer, Safety', location: 'San Francisco, CA', source: 'LinkedIn', matchScore: 91, reasoning: 'Strong backend fundamentals required for safety tooling infrastructure.', status: 'QUEUED' },
    { id: 'j4', company: 'Ramp', role: 'Staff Software Engineer', location: 'New York, NY', source: 'Referral Network', matchScore: 89, reasoning: 'FinTech complexity experience inferred from previous high-load architecture roles.', status: 'QUEUED' },
    { id: 'j5', company: 'Vercel', role: 'Senior Frontend Engineer', location: 'Remote', source: 'Indeed', matchScore: 87, reasoning: 'Next.js expertise is top-tier; immediate value add to core platform team.', status: 'QUEUED' },
    { id: 'j6', company: 'Stripe', role: 'Infrastructure Engineer', location: 'Seattle, WA', source: 'Careers Page', matchScore: 85, reasoning: 'Kubernetes and microservices migration experience is highly relevant.', status: 'QUEUED' }
  ];

  if (!client) {
    return new Promise(resolve => setTimeout(() => resolve(fallbackJobs), 2500));
  }

  // Construct strategy context if available
  const strategyContext = strategy && strategy.length > 0
    ? `
    STRATEGIC DIRECTIVES (FROM MEMORY CORE):
    The system has learned from previous runs. You MUST strictly adhere to these directives when selecting jobs:
    ${JSON.stringify(strategy.map(s => `[${s.action}] ${s.target}: ${s.reasoning}`).join('\n'))}
    
    If a directive says "AVOID", do not include those types of roles.
    If a directive says "PRIORITIZE", rank those higher.
    `
    : '';

  const prompt = `
    You are the Market Intelligence Agent for AutoApply.ai.
    Based on the following Candidate Profile, identify 5-7 high-probability job opportunities.
    
    CANDIDATE PROFILE:
    ${JSON.stringify(profile)}

    ${strategyContext}

    CRITERIA:
    - Roles must be highly relevant (Match Score > 80).
    - Respect location/remote preferences inferred in the profile.
    - Vary the sources (LinkedIn, Indeed, Direct, YC Work at a Startup).
    - Reasoning must be 1 concise, sharp sentence explaining *why* the candidate wins this role (and how it aligns with strategy if applicable).

    Return a purely JSON array (no markdown) of objects:
    [
      {
        "id": "unique_string",
        "company": "Name",
        "role": "Title",
        "location": "Loc",
        "source": "Source",
        "matchScore": number (0-100),
        "reasoning": "Reason",
        "status": "QUEUED"
      }
    ]
  `;

  try {
    const response = await client.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text || "[]";
    const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(jsonStr) as JobOpportunity[];

  } catch (error) {
    handleApiError(error, "Market Intelligence");
    return fallbackJobs;
  }
};

/**
 * Simulates a single iteration of ATS optimization.
 */
export const runOptimizationIteration = async (
  job: JobOpportunity, 
  iteration: number
): Promise<{ score: number; changes: string }> => {
  
  const client = getClient();
  
  // Heuristic simulation for demo progression
  // Iteration 1: Good score (60-75)
  // Iteration 2: Better score (76-88)
  // Iteration 3: Final score (89-98)
  let baseScore = 65;
  if (iteration === 2) baseScore = 78;
  if (iteration === 3) baseScore = 92;

  const score = Math.min(99, baseScore + Math.floor(Math.random() * 8));
  
  const mocks = [
    "Calibrated keyword density for 'Distributed Systems' and 'Kubernetes'.",
    "Restructured project bullet points to emphasize impact metrics (ROI/Latency).",
    "Final polish of summary section to match exact role terminology."
  ];
  const fallbackChanges = mocks[iteration - 1] || "Final polish.";

  if (!client) {
    await new Promise(r => setTimeout(r, 1500)); // Sim delay
    return { score, changes: fallbackChanges };
  }

  const prompt = `
    You are the ATS Optimization Agent. 
    We are refining a resume for the role of ${job.role} at ${job.company}.
    This is optimization iteration #${iteration}.
    
    Current Target Score: ${baseScore}+
    
    Provide a concise (max 12 words) technical summary of the changes made to the resume in this iteration to improve its ATS score.
    Examples: "Calibrated keyword density for 'React'.", "Restructured bullet points to emphasize leadership."
  `;

  try {
    const response = await client.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        maxOutputTokens: 50,
      },
    });
    return { score, changes: response.text?.trim() || "Optimized content alignment." };
  } catch (error) {
    handleApiError(error, "ATS Optimization");
    return { score, changes: fallbackChanges };
  }
};

/**
 * Phase 5: Simulates the execution agent planning the submission strategy.
 */
export const planExecution = async (job: JobOpportunity): Promise<string> => {
    const client = getClient();
    
    const mockMethods = [
        "Greenhouse iframe detected. Preparing DOM injection.", 
        "Workday portal identified. Configuring auto-fill map.", 
        "Lever API found. Formatting JSON payload."
    ];
    const fallbackPlan = mockMethods[Math.floor(Math.random() * mockMethods.length)];

    // Fallback if offline
    if (!client) {
        await new Promise(r => setTimeout(r, 1000));
        return fallbackPlan;
    }

    const prompt = `
      You are the Application Execution Agent.
      You are preparing to autonomously apply for the role of ${job.role} at ${job.company}.
      Source: ${job.source}.
      
      Analyze the likely portal structure (Greenhouse, Lever, Workday, etc.) based on standard industry patterns for this company type.
      
      Return a single, high-tech log message (max 12 words) describing the detected portal and the planned action.
      Example: "Greenhouse iframe detected. Initializing DOM injection sequence."
    `;

    try {
        const response = await client.models.generateContent({
            model: 'gemini-3-pro-preview', // UPGRADED to Pro for planning logic
            contents: prompt,
            config: { maxOutputTokens: 30 }
        });
        return response.text?.trim() || "Analyzing portal structure...";
    } catch (e) {
        handleApiError(e, "Execution Planning");
        return fallbackPlan;
    }
};

/**
 * Phase 5: Simulates the final submission and artifact generation.
 */
export const executeApplication = async (job: JobOpportunity): Promise<SubmissionArtifact> => {
    // Determine a random mock method based on company name hash or random
    const portals: SubmissionArtifact['method'][] = ['Portal (Greenhouse)', 'Portal (Lever)', 'Portal (Workday)', 'Easy Apply'];
    const method = portals[Math.floor(Math.random() * portals.length)];
    
    // Simulate delay
    await new Promise(r => setTimeout(r, 1500));

    return {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: Date.now(),
        method: method,
        resumeVersionUsed: job.optimizationHistory ? job.optimizationHistory.length : 1,
        status: 'SUBMITTED',
        screenshotMock: 'mock-visual-hash' 
    };
};

/**
 * Phase 6: Learning & Strategy Agent Logic.
 * Analyzes execution history to generate insights and future directives.
 */
export const generateLearningInsights = async (
  profile: CandidateProfile,
  jobs: JobOpportunity[]
): Promise<LearningArtifacts> => {
  const client = getClient();
  
  // Robust Fallback Data
  const fallbackArtifacts: LearningArtifacts = {
    timestamp: Date.now(),
    insights: [
      { type: 'PATTERN', description: "High conversion rate detected for 'Backend' and 'Platform' roles.", confidence: 0.92 },
      { type: 'PERFORMANCE', description: "Resume v3 (Leadership Focus) consistently scored highest on ATS checks.", confidence: 0.88 },
      { type: 'ANOMALY', description: "Frontend roles showed higher rejection probability despite skill match.", confidence: 0.75 }
    ],
    directives: [
      { action: 'PRIORITIZE', target: "Series B+ Startups", reasoning: "Optimal alignment with candidate's scaling experience." },
      { action: 'EMPHASIZE', target: "System Design Keywords", reasoning: "Correlation found between architecture terms and interview invites." },
      { action: 'AVOID', target: "Early-stage Seed Roles", reasoning: "Compensation and scope mismatch detected in market data." }
    ]
  };

  if (!client) {
    await new Promise(r => setTimeout(r, 2000));
    return fallbackArtifacts;
  }

  // Create a summarized context for the model
  const jobSummary = jobs.map(j => ({
    role: j.role,
    company: j.company,
    score: j.matchScore,
    status: j.status,
    finalAtsScore: j.optimizationHistory?.[j.optimizationHistory.length - 1]?.score || 0
  }));

  const prompt = `
    You are the Learning & Strategy Agent for AutoApply.ai.
    Phase 5 (Execution) has completed. You must now analyze the run to improve future autonomy.

    CANDIDATE PROFILE SUMMARY:
    ${profile.summary}
    Seniority: ${profile.seniority}

    EXECUTION OUTCOMES:
    ${JSON.stringify(jobSummary, null, 2)}

    TASK:
    1. Identify 3 key patterns or insights from this run (e.g., what roles worked best, what failed).
    2. Formulate 3 strategic directives for the *next* autonomous run (e.g., what to prioritize or avoid).

    Return a purely JSON object (no markdown) with this structure:
    {
      "insights": [
        { "type": "PATTERN" | "PERFORMANCE" | "ANOMALY", "description": "Short insight text", "confidence": number (0-1) }
      ],
      "directives": [
        { "action": "PRIORITIZE" | "AVOID" | "EMPHASIZE" | "EXPAND", "target": "Specific Area", "reasoning": "Why?" }
      ]
    }
  `;

  try {
    const response = await client.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text || "{}";
    const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
    const data = JSON.parse(jsonStr);
    
    return {
      timestamp: Date.now(),
      insights: data.insights || fallbackArtifacts.insights,
      directives: data.directives || fallbackArtifacts.directives
    };

  } catch (error) {
    handleApiError(error, "Strategy Learning");
    return fallbackArtifacts;
  }
};
