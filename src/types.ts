export type Severity = "Critical" | "High" | "Medium" | "Low" | "Suggestion";
export type Category = "Bug" | "Security" | "Performance" | "Quality" | "Maintainability" | "Architecture";
export type Confidence = "High" | "Medium" | "Low";

export interface Finding {
  id: string;
  severity: Severity;
  category: Category;
  title: string;
  description: string;
  file: string;
  line: number;
  column: number;
  codeSnippet: string;
  impact: string;
  confidence: Confidence;
  recommendation: string;
  suggestedFix: string;
  references: string[];
}

export interface HealthScore {
  overallScore: number;
  rating: string;
  breakdown: {
    bugRisk: number;
    security: number;
    performance: number;
    maintainability: number;
    readability: number;
    testing: number;
  };
}

export interface AnalysisResult {
  analysisId: string;
  timestamp: string;
  fileName: string;
  language: string;
  linesCount: number;
  findings: Finding[];
  healthScore: HealthScore;
  executiveSummary: string;
  architectureNotes: string;
  metrics: {
    totalFindings: number;
    critical: number;
    high: number;
    medium: number;
    low: number;
    suggestions: number;
  };
}

export interface ProjectFile {
  name: string;
  path: string;
  content: string;
  language: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  language: string;
  files: ProjectFile[];
  activeFile: string;
  lastAnalysis?: AnalysisResult;
  history: AnalysisResult[];
  healthScore: number;
  securityScore: number;
  status: "healthy" | "at_risk" | "revived" | "unscanned";
  createdAt: string;
  updatedAt: string;
}

export interface TestCase {
  name: string;
  type: "unit" | "edge_case" | "security" | "regression";
  description: string;
  status: "passed" | "failed" | "pending";
  executionTimeMs?: number;
}

export interface TestSuiteResult {
  framework: string;
  testCode: string;
  testCases: TestCase[];
  coverageEstimate: number;
}

export interface RefactorResult {
  action: string;
  refactoredCode: string;
  summary: string;
  changes: string[];
  estimatedImprovement: {
    healthGain: number;
    performanceGain: number;
    securityGain: number;
  };
}

export interface CodeExplanation {
  depth: "beginner" | "developer" | "expert";
  overview: string;
  complexity: {
    time: string;
    space: string;
  };
  breakdown: {
    section: string;
    explanation: string;
  }[];
  edgeCases: string[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: string;
  codeSnippet?: string;
}

export interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  createdDate: string;
  lastUsed: string;
  status: "active" | "revoked";
}

export interface AuditLog {
  id: string;
  action: string;
  target: string;
  user: string;
  timestamp: string;
  status: "success" | "warning" | "error";
}
