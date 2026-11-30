import React, { useState, useEffect, useRef, useMemo } from "react";
import Editor from "@monaco-editor/react";
import confetti from "canvas-confetti";
import {
  Play,
  Sparkles,
  Shield,
  Wrench,
  FileCheck,
  MessageSquare,
  AlertTriangle,
  CheckCircle2,
  Copy,
  Check,
  ChevronDown,
  RefreshCw,
  FileCode,
  Folder,
  Send,
  Terminal,
  Eye,
  EyeOff,
  SkipForward,
} from "lucide-react";
import {
  Project,
  AnalysisResult,
  RefactorResult,
  TestSuiteResult,
  ChatMessage,
} from "../types";
import { FileJumpTarget } from "../utils/globalSearch";
import { computeFileCoverage } from "../utils/codeCoverage";

interface WorkspaceViewProps {
  project: Project;
  jumpTarget?: (FileJumpTarget & { nonce: number }) | null;
  workspaceAction?: {
    type: "analyze" | "refactor" | "tests" | "security";
    nonce: number;
  } | null;
  onUpdateProjectCode: (fileName: string, newCode: string) => void;
  onUpdateProjectAnalysis: (analysis: AnalysisResult) => void;
  onActiveFileChange?: (filePath: string) => void;
  onNavigate: (view: string) => void;
}

export const WorkspaceView: React.FC<WorkspaceViewProps> = ({
  project,
  jumpTarget,
  workspaceAction,
  onUpdateProjectCode,
  onUpdateProjectAnalysis,
  onActiveFileChange,
}) => {
  const editorRef = useRef<any>(null);
  const monacoRef = useRef<any>(null);
  const coverageDecorationsRef = useRef<any>(null);
  const pendingJumpRef = useRef<(FileJumpTarget & { nonce: number }) | null>(null);
  const lastHandledActionNonceRef = useRef<number | null>(null);
  const [editorReady, setEditorReady] = useState(false);
  const [showCoverageGutter, setShowCoverageGutter] = useState(true);
  const [boostedCoverageFiles, setBoostedCoverageFiles] = useState<Record<string, number>>({});

  const [activeFileName, setActiveFileName] = useState(
    (jumpTarget && jumpTarget.projectId === project.id ? jumpTarget.filePath : null) ||
      project.activeFile ||
      project.files[0]?.path ||
      "src/payment.ts"
  );
  const currentFile =
    project.files.find((f) => f.path === activeFileName) || project.files[0];
  const [codeContent, setCodeContent] = useState(currentFile?.content || "");

  const [activeDockTab, setActiveDockTab] = useState<
    "findings" | "refactor" | "tests" | "security" | "chat"
  >("findings");

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisMode, setAnalysisMode] = useState<string>("complete");
  const [selectedLanguage, setSelectedLanguage] = useState<string>(
    currentFile?.language || project.language || "typescript"
  );
  const [scanStepLabel, setScanStepLabel] = useState<string>("");
  const [currentAnalysis, setCurrentAnalysis] = useState<AnalysisResult | null>(
    project.lastAnalysis || null
  );

  const [findingSeverityFilter, setFindingSeverityFilter] = useState<string>("ALL");
  const [expandedFindingId, setExpandedFindingId] = useState<string | null>(null);

  const [refactorAction, setRefactorAction] = useState<string>("simplify");
  const [isRefactoring, setIsRefactoring] = useState(false);
  const [refactorResult, setRefactorResult] = useState<RefactorResult | null>(null);
  const [versionHistory, setVersionHistory] = useState<
    { id: string; timestamp: string; code: string; label: string }[]
  >([
    {
      id: "v1",
      timestamp: "Original",
      code: currentFile?.content || "",
      label: "Initial Snapshot",
    },
  ]);

  const [isGeneratingTests, setIsGeneratingTests] = useState(false);
  const [testResult, setTestResult] = useState<TestSuiteResult | null>(null);
  const [isRunningSimulatedTests, setIsRunningSimulatedTests] = useState(false);
  const [testRunCompleted, setTestRunCompleted] = useState(false);

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "msg-1",
      role: "assistant",
      content: `Loaded ${currentFile?.name}. Ask about complexity, security findings, edge cases, or automated refactoring.`,
      timestamp: "Just now",
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isChatSending, setIsChatSending] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const focusEditorLine = (target: FileJumpTarget) => {
    const editor = editorRef.current;
    if (!editor || !target.lineNumber) return;

    const line = target.lineNumber;
    const startCol = target.column || 1;
    const endCol = target.matchLength ? startCol + target.matchLength : startCol;

    setTimeout(() => {
      if (!editorRef.current) return;
      editorRef.current.revealLineInCenter(line);
      if (target.matchLength && target.matchLength > 0) {
        editorRef.current.setSelection({
          startLineNumber: line,
          startColumn: startCol,
          endLineNumber: line,
          endColumn: endCol,
        });
      } else {
        editorRef.current.setPosition({ lineNumber: line, column: startCol });
      }
      editorRef.current.focus();
    }, 60);
  };

  useEffect(() => {
    const nextFilePath =
      (jumpTarget && jumpTarget.projectId === project.id ? jumpTarget.filePath : null) ||
      project.activeFile ||
      project.files[0]?.path ||
      "";
    const file =
      project.files.find((f) => f.path === nextFilePath) || project.files[0];
    if (file) {
      setActiveFileName(file.path);
      setCodeContent(file.content);
      setSelectedLanguage(file.language || project.language || "typescript");
    }
    setCurrentAnalysis(project.lastAnalysis || null);
  }, [project.id]);

  useEffect(() => {
    const file = project.files.find((f) => f.path === activeFileName);
    if (file) {
      setCodeContent(file.content);
      setSelectedLanguage(file.language || project.language || "typescript");
      onActiveFileChange?.(file.path);
    }
  }, [activeFileName, project.files]);

  // Compute live coverage report for every file in the active project
  const fileCoverageMap = useMemo(() => {
    const map: Record<string, ReturnType<typeof computeFileCoverage>> = {};
    for (const file of project.files) {
      const text = file.path === activeFileName ? codeContent : file.content;
      const boostKey = `${project.id}:${file.path}`;
      const extraTests = boostedCoverageFiles[boostKey] || 0;
      map[file.path] = computeFileCoverage(file.path, text, file.language, {
        boostedByTestRun: extraTests > 0,
        extraCoveredTestCases: extraTests,
      });
    }
    return map;
  }, [project.id, project.files, activeFileName, codeContent, boostedCoverageFiles]);

  const activeCoverage =
    fileCoverageMap[activeFileName] ||
    computeFileCoverage(activeFileName, codeContent, selectedLanguage);

  // Sync green / red / amber coverage bars into Monaco Editor gutter
  useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    if (!editor || !monaco || !editorReady) return;

    if (!showCoverageGutter) {
      if (coverageDecorationsRef.current) {
        coverageDecorationsRef.current.clear();
      }
      return;
    }

    const newDecorations = activeCoverage.lines
      .filter((line) => line.status !== "none")
      .map((line) => {
        const gutterClass =
          line.status === "covered"
            ? "coverage-gutter-covered"
            : line.status === "uncovered"
            ? "coverage-gutter-uncovered"
            : "coverage-gutter-partial";

        const lineTintClass =
          line.status === "uncovered"
            ? "coverage-line-uncovered"
            : line.status === "partial"
            ? "coverage-line-partial"
            : undefined;

        const overviewColor =
          line.status === "covered"
            ? "#16A34A"
            : line.status === "uncovered"
            ? "#DC2626"
            : "#D97706";

        return {
          range: new monaco.Range(line.lineNumber, 1, line.lineNumber, 1),
          options: {
            isWholeLine: true,
            linesDecorationsClassName: gutterClass,
            className: lineTintClass,
            hoverMessage: {
              value: `**Test Coverage (Line ${line.lineNumber})** — ${line.reason}`,
            },
            overviewRuler: {
              color: overviewColor,
              position: monaco.editor.OverviewRulerLane.Left,
            },
          },
        };
      });

    if (coverageDecorationsRef.current) {
      coverageDecorationsRef.current.set(newDecorations);
    } else {
      coverageDecorationsRef.current = editor.createDecorationsCollection(newDecorations);
    }
  }, [activeCoverage, showCoverageGutter, editorReady]);

  // Step through uncovered lines in the Monaco editor
  const jumpToNextUncoveredLine = () => {
    const editor = editorRef.current;
    const uncoveredLines = activeCoverage.lines
      .filter((l) => l.status === "uncovered" || l.status === "partial")
      .map((l) => l.lineNumber);

    if (!editor || uncoveredLines.length === 0) return;

    const currentLine = editor.getPosition()?.lineNumber || 0;
    const nextLine =
      uncoveredLines.find((ln) => ln > currentLine) ?? uncoveredLines[0];

    editor.revealLineInCenter(nextLine);
    editor.setPosition({ lineNumber: nextLine, column: 1 });
    editor.focus();
  };

  useEffect(() => {
    if (!jumpTarget || jumpTarget.projectId !== project.id) return;
    const file = project.files.find((f) => f.path === jumpTarget.filePath);
    if (file) {
      setActiveFileName(file.path);
      setCodeContent(file.content);
      setSelectedLanguage(file.language || project.language || "typescript");
    }
    if (jumpTarget.lineNumber) {
      if (editorRef.current) {
        focusEditorLine(jumpTarget);
      } else {
        pendingJumpRef.current = jumpTarget;
      }
    }
  }, [jumpTarget?.nonce, project.id]);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const runAnalysis = async (mode = analysisMode) => {
    setIsAnalyzing(true);
    setScanStepLabel("Parsing AST syntax...");

    const steps = [
      "Checking static typing and syntax...",
      "Evaluating OWASP security rules...",
      "Profiling complexity hotspots...",
      "Synthesizing remediation report...",
    ];

    let stepIndex = 0;
    const interval = setInterval(() => {
      if (stepIndex < steps.length) {
        setScanStepLabel(steps[stepIndex]);
        stepIndex++;
      }
    }, 450);

    try {
      const response = await fetch("/api/v1/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: codeContent,
          language: selectedLanguage,
          fileName: activeFileName,
          mode,
          projectContext: `Project: ${project.name}, Active File: ${activeFileName}`,
        }),
      });

      clearInterval(interval);
      const data = await response.json();

      if (data.success) {
        setCurrentAnalysis(data);
        onUpdateProjectAnalysis(data);
        setActiveDockTab("findings");
      }
    } catch (err) {
      clearInterval(interval);
      console.error("Analysis failed:", err);
    } finally {
      setIsAnalyzing(false);
      setScanStepLabel("");
    }
  };

  useEffect(() => {
    if (!currentAnalysis && codeContent) {
      runAnalysis();
    }
  }, []);

  const runRefactor = async (action = refactorAction) => {
    setIsRefactoring(true);
    try {
      const response = await fetch("/api/v1/refactor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: codeContent,
          language: selectedLanguage,
          action,
        }),
      });
      const data = await response.json();
      if (data.success) {
        setRefactorResult(data);
        setActiveDockTab("refactor");
      }
    } catch (err) {
      console.error("Refactoring error:", err);
    } finally {
      setIsRefactoring(false);
    }
  };

  const acceptRefactor = () => {
    if (!refactorResult) return;
    const newCode = refactorResult.refactoredCode;
    setCodeContent(newCode);
    onUpdateProjectCode(activeFileName, newCode);

    const newVer = {
      id: `v${versionHistory.length + 1}`,
      timestamp: new Date().toLocaleTimeString(),
      code: newCode,
      label: `Refactored: ${refactorResult.action}`,
    };
    setVersionHistory([newVer, ...versionHistory]);

    confetti({
      particleCount: 40,
      spread: 55,
      origin: { y: 0.7 },
    });

    runAnalysis("complete");
  };

  const runGenerateTests = async () => {
    setIsGeneratingTests(true);
    setTestRunCompleted(false);
    try {
      const response = await fetch("/api/v1/tests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: codeContent,
          language: selectedLanguage,
          framework: selectedLanguage === "python" ? "pytest" : "vitest",
        }),
      });
      const data = await response.json();
      if (data.success) {
        setTestResult(data);
        setActiveDockTab("tests");
      }
    } catch (err) {
      console.error("Test generation error:", err);
    } finally {
      setIsGeneratingTests(false);
    }
  };

  useEffect(() => {
    if (!workspaceAction || workspaceAction.nonce === lastHandledActionNonceRef.current) {
      return;
    }
    lastHandledActionNonceRef.current = workspaceAction.nonce;

    if (workspaceAction.type === "analyze") {
      runAnalysis(analysisMode);
    } else if (workspaceAction.type === "refactor") {
      setActiveDockTab("refactor");
      runRefactor(refactorAction);
    } else if (workspaceAction.type === "tests") {
      setActiveDockTab("tests");
      runGenerateTests();
    } else if (workspaceAction.type === "security") {
      setActiveDockTab("security");
    }
  }, [workspaceAction?.nonce]);

  const executeSimulatedTests = () => {
    setIsRunningSimulatedTests(true);
    setTimeout(() => {
      setIsRunningSimulatedTests(false);
      setTestRunCompleted(true);
      const boostKey = `${project.id}:${activeFileName}`;
      setBoostedCoverageFiles((prev) => ({
        ...prev,
        [boostKey]: (testResult?.testCases.length || 4),
      }));
    }, 900);
  };

  const handleSendMessage = async (customText?: string) => {
    const text = customText || chatInput;
    if (!text.trim() || isChatSending) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      role: "user",
      content: text.trim(),
      timestamp: new Date().toLocaleTimeString(),
    };

    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput("");
    setIsChatSending(true);

    try {
      const response = await fetch("/api/v1/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...chatMessages, userMsg],
          codeContext: codeContent,
          findingsContext: currentAnalysis?.findings || [],
        }),
      });
      const data = await response.json();
      if (data.success) {
        setChatMessages((prev) => [
          ...prev,
          {
            id: `ai-${Date.now()}`,
            role: "assistant",
            content: data.reply,
            timestamp: new Date().toLocaleTimeString(),
          },
        ]);
      }
    } catch (err) {
      console.error("Chat error:", err);
    } finally {
      setIsChatSending(false);
    }
  };

  const findings = currentAnalysis?.findings || [];
  const filteredFindings = findings.filter(
    (f) =>
      findingSeverityFilter === "ALL" ||
      f.severity.toUpperCase() === findingSeverityFilter
  );

  return (
    <div className="w-full h-[calc(100vh-4rem)] flex flex-col bg-[#F6F8FB] text-[#0F172A] overflow-hidden font-sans">
      {/* Top Analysis Control Bar */}
      <div className="h-13 bg-white border-b border-[#E2E8F0] px-4 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-1.5 text-xs font-mono text-[#475569] truncate">
            <Folder className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
            <span className="truncate">{project.name}</span>
            <span className="text-[#CBD5E1]">/</span>
            <span className="font-semibold text-[#0F172A] truncate">
              {currentFile?.name}
            </span>
          </div>

          <select
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            className="bg-[#F8FAFC] border border-[#DCE3EE] text-[#0F172A] text-xs rounded-lg px-2.5 py-1 outline-none focus:border-[#1D4ED8] font-mono"
          >
            <option value="typescript">TypeScript</option>
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
            <option value="go">Go</option>
            <option value="rust">Rust</option>
            <option value="java">Java</option>
            <option value="cpp">C++</option>
            <option value="sql">SQL</option>
          </select>

          <select
            value={analysisMode}
            onChange={(e) => setAnalysisMode(e.target.value)}
            className="hidden sm:block bg-[#F8FAFC] border border-[#DCE3EE] text-[#0F172A] text-xs rounded-lg px-2.5 py-1 outline-none focus:border-[#1D4ED8] font-mono"
          >
            <option value="complete">Complete Analysis</option>
            <option value="bugs">Bug Detection</option>
            <option value="security">Security Audit</option>
            <option value="performance">Performance Profiling</option>
            <option value="quality">Clean Architecture</option>
          </select>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Code Coverage Gutter Toggle & Live Split Bar */}
          <button
            type="button"
            onClick={() => setShowCoverageGutter((prev) => !prev)}
            className={`hidden lg:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-mono transition-colors cursor-pointer whitespace-nowrap ${
              showCoverageGutter
                ? "bg-white border-[#DCE3EE] text-[#0F172A] hover:border-[#93C5FD]"
                : "bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]"
            }`}
            title={
              showCoverageGutter
                ? "Hide code coverage gutter bars"
                : "Show code coverage gutter bars"
            }
          >
            {showCoverageGutter ? (
              <Eye className="w-3.5 h-3.5 text-[#15803D]" />
            ) : (
              <EyeOff className="w-3.5 h-3.5 text-[#94A3B8]" />
            )}
            <span className="font-sans font-medium">Coverage</span>
            <span
              className={`font-bold tabular-nums ${
                activeCoverage.percentage >= 80
                  ? "text-[#15803D]"
                  : activeCoverage.percentage >= 60
                  ? "text-[#B45309]"
                  : "text-[#B91C1C]"
              }`}
            >
              {activeCoverage.percentage}%
            </span>
            <span className="w-10 h-1.5 rounded-full bg-[#FECACA] overflow-hidden inline-flex">
              <span
                className="h-full bg-[#16A34A]"
                style={{ width: `${activeCoverage.percentage}%` }}
              />
            </span>
          </button>

          {isAnalyzing ? (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] text-xs font-mono">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>{scanStepLabel || "Analyzing..."}</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => runAnalysis(analysisMode)}
              className="px-4 py-1.5 rounded-lg font-semibold text-xs bg-[#1D4ED8] hover:bg-[#1E40AF] text-white transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5" />
              Run Analysis
            </button>
          )}

          <button
            type="button"
            onClick={() => runRefactor("simplify")}
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F8FAFC] hover:bg-[#EEF2F7] text-[#0F172A] border border-[#DCE3EE] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            <Wrench className="w-3.5 h-3.5 text-[#15803D]" />
            Refactor
          </button>

          <button
            type="button"
            onClick={runGenerateTests}
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F8FAFC] hover:bg-[#EEF2F7] text-[#0F172A] border border-[#DCE3EE] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            <FileCheck className="w-3.5 h-3.5 text-[#B45309]" />
            Generate Tests
          </button>
        </div>
      </div>

      {/* Main 3-Pane Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Pane 1: File Explorer */}
        <div className="w-56 bg-[#F8FAFC] border-r border-[#E2E8F0] flex-col shrink-0 hidden md:flex">
          <div className="px-3 py-2.5 border-b border-[#E2E8F0] flex items-center justify-between text-xs font-semibold text-[#475569]">
            <span className="flex items-center gap-1.5">
              <Folder className="w-3.5 h-3.5 text-[#1D4ED8]" /> Files
            </span>
            <span className="text-[11px] text-[#64748B] font-mono tabular-nums">
              {project.files.length}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1 text-xs font-mono">
            {project.files.map((file) => {
              const cov = fileCoverageMap[file.path];
              const pct = cov ? cov.percentage : 100;
              const pctColor =
                pct >= 80
                  ? "text-[#15803D]"
                  : pct >= 60
                  ? "text-[#B45309]"
                  : "text-[#B91C1C]";

              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => {
                    setActiveFileName(file.path);
                    setCodeContent(file.content);
                  }}
                  className={`w-full px-2.5 py-2 rounded-lg text-left transition-colors cursor-pointer space-y-1.5 ${
                    activeFileName === file.path
                      ? "bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE] font-semibold"
                      : "text-[#475569] hover:text-[#0F172A] hover:bg-[#EEF2F7] border border-transparent"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 truncate min-w-0">
                      <FileCode className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{file.name}</span>
                    </div>
                    <span className={`text-[10px] font-bold tabular-nums shrink-0 ${pctColor}`}>
                      {pct}%
                    </span>
                  </div>
                  {/* Per-file green/red test coverage micro-bar */}
                  <div
                    className="w-full h-1 rounded-full bg-[#FECACA] overflow-hidden flex"
                    title={`${file.name}: ${pct}% test coverage (${cov?.coveredCount ?? 0} covered, ${cov?.uncoveredCount ?? 0} uncovered)`}
                  >
                    <div
                      className="h-full bg-[#16A34A] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {currentAnalysis && (
            <div className="p-3 bg-white border-t border-[#E2E8F0] text-xs font-mono tabular-nums space-y-2">
              <div>
                <div className="text-[11px] font-sans text-[#64748B]">Code Health</div>
                <div className="flex items-baseline justify-between mt-0.5">
                  <span className="text-base font-bold text-[#0F172A]">
                    {currentAnalysis.healthScore.overallScore} / 100
                  </span>
                  <span className="text-[11px] font-sans font-semibold text-[#15803D]">
                    {currentAnalysis.healthScore.rating}
                  </span>
                </div>
              </div>
              <div className="pt-2 border-t border-[#EEF2F7]">
                <div className="flex items-center justify-between text-[11px] font-sans text-[#64748B] mb-1">
                  <span>File Coverage</span>
                  <span className="font-mono font-semibold text-[#0F172A]">
                    {activeCoverage.percentage}%
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-[#FECACA] overflow-hidden">
                  <div
                    className="h-full bg-[#16A34A] transition-all"
                    style={{ width: `${activeCoverage.percentage}%` }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Pane 2: Monaco Editor (Light Theme with Coverage Gutter Bars) */}
        <div className="flex-1 flex flex-col bg-white overflow-hidden border-r border-[#E2E8F0]">
          <div className="h-9 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center px-2 gap-1 overflow-x-auto shrink-0">
            {project.files.map((file) => {
              const cov = fileCoverageMap[file.path];
              const pct = cov ? cov.percentage : 100;
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setActiveFileName(file.path)}
                  className={`flex items-center gap-2 px-3 py-1.5 text-xs font-mono border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                    activeFileName === file.path
                      ? "bg-white border-[#1D4ED8] text-[#0F172A] font-semibold"
                      : "border-transparent text-[#64748B] hover:text-[#0F172A]"
                  }`}
                >
                  <FileCode className="w-3 h-3 text-[#1D4ED8]" />
                  <span>{file.name}</span>
                  <span
                    className={`text-[10px] tabular-nums ${
                      pct >= 80
                        ? "text-[#15803D]"
                        : pct >= 60
                        ? "text-[#B45309]"
                        : "text-[#B91C1C]"
                    }`}
                  >
                    {pct}%
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex-1 relative overflow-hidden">
            <Editor
              height="100%"
              language={
                selectedLanguage === "typescript" ? "typescript" : selectedLanguage
              }
              theme="vs"
              value={codeContent}
              onMount={(editor, monaco) => {
                editorRef.current = editor;
                monacoRef.current = monaco;
                setEditorReady(true);
                if (pendingJumpRef.current) {
                  focusEditorLine(pendingJumpRef.current);
                  pendingJumpRef.current = null;
                }
              }}
              onChange={(val) => {
                const newCode = val || "";
                setCodeContent(newCode);
                onUpdateProjectCode(activeFileName, newCode);
              }}
              options={{
                fontFamily: "JetBrains Mono, monospace",
                fontSize: 13,
                minimap: { enabled: true },
                scrollBeyondLastLine: false,
                smoothScrolling: true,
                padding: { top: 12, bottom: 12 },
                lineNumbers: "on",
                glyphMargin: false,
                lineDecorationsWidth: 12,
                renderLineHighlight: "all",
                wordWrap: "on",
              }}
            />
          </div>

          <div className="h-8 bg-[#F8FAFC] border-t border-[#E2E8F0] px-4 flex items-center justify-between gap-3 text-[11px] font-mono text-[#64748B] shrink-0 tabular-nums">
            <div className="flex items-center gap-3 overflow-x-auto">
              <span className="flex items-center gap-1 text-[#334155] whitespace-nowrap">
                <Terminal className="w-3 h-3 text-[#1D4ED8]" />
                {currentFile?.name} ({codeContent.split("\n").length}L)
              </span>
              <span className="text-[#CBD5E1]">·</span>
              <span className="flex items-center gap-1.5 whitespace-nowrap">
                <span className="inline-block w-2 h-2 rounded-xs bg-[#16A34A]" />
                <span className="text-[#15803D] font-semibold">
                  {activeCoverage.coveredCount} covered
                </span>
              </span>
              <span className="flex items-center gap-1.5 whitespace-nowrap">
                <span className="inline-block w-2 h-2 rounded-xs bg-[#DC2626]" />
                <span className="text-[#B91C1C] font-semibold">
                  {activeCoverage.uncoveredCount} uncovered
                </span>
              </span>
              {activeCoverage.partialCount > 0 && (
                <span className="hidden sm:flex items-center gap-1.5 whitespace-nowrap">
                  <span className="inline-block w-2 h-2 rounded-xs bg-[#D97706]" />
                  <span className="text-[#B45309] font-semibold">
                    {activeCoverage.partialCount} partial
                  </span>
                </span>
              )}
              {activeCoverage.uncoveredCount + activeCoverage.partialCount > 0 && (
                <button
                  type="button"
                  onClick={jumpToNextUncoveredLine}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white hover:bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA] text-[10px] font-semibold cursor-pointer whitespace-nowrap transition-colors"
                  title="Jump to next uncovered line in editor"
                >
                  <SkipForward className="w-3 h-3" />
                  Next Uncovered
                </button>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {currentAnalysis && (
                <span className="hidden sm:inline-flex items-center gap-1 text-[#B91C1C] font-medium">
                  <AlertTriangle className="w-3 h-3" />
                  {currentAnalysis.metrics.critical} Critical
                </span>
              )}
              <span className="text-[#15803D]">Saved</span>
            </div>
          </div>
        </div>

        {/* Pane 3: Right Inspection Dock */}
        <div className="w-full md:w-96 lg:w-[420px] bg-white flex flex-col shrink-0 overflow-hidden">
          {/* Dock Tabs */}
          <div className="h-10 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center px-2 gap-1 overflow-x-auto shrink-0 text-xs">
            {[
              { id: "findings" as const, label: `Findings (${findings.length})`, icon: <AlertTriangle className="w-3.5 h-3.5 text-[#B45309]" /> },
              { id: "refactor" as const, label: "Refactor", icon: <Wrench className="w-3.5 h-3.5 text-[#15803D]" /> },
              { id: "tests" as const, label: "Tests", icon: <FileCheck className="w-3.5 h-3.5 text-[#1D4ED8]" /> },
              { id: "security" as const, label: "Security", icon: <Shield className="w-3.5 h-3.5 text-[#B91C1C]" /> },
              { id: "chat" as const, label: "Chat", icon: <MessageSquare className="w-3.5 h-3.5 text-[#475569]" /> },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveDockTab(tab.id)}
                className={`px-2.5 py-1.5 rounded-md transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                  activeDockTab === tab.id
                    ? "bg-white text-[#1D4ED8] font-semibold border border-[#DCE3EE] shadow-xs"
                    : "text-[#64748B] hover:text-[#0F172A] border border-transparent"
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* Tab 1: Findings */}
            {activeDockTab === "findings" && (
              <div className="space-y-4">
                {currentAnalysis && (
                  <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-semibold text-[#1D4ED8] flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5" /> Executive Summary
                      </span>
                      <span className="text-[11px] font-mono text-[#64748B]">
                        {currentAnalysis.analysisId}
                      </span>
                    </div>
                    <p className="text-[#334155] leading-relaxed">
                      {currentAnalysis.executiveSummary}
                    </p>
                  </div>
                )}

                <div className="flex items-center gap-1 p-1 bg-[#EEF2F7] rounded-lg font-mono text-[11px]">
                  {["ALL", "CRITICAL", "HIGH", "MEDIUM", "LOW"].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setFindingSeverityFilter(lvl)}
                      className={`flex-1 py-1 rounded-md cursor-pointer transition-colors ${
                        findingSeverityFilter === lvl
                          ? "bg-white text-[#0F172A] font-semibold shadow-xs"
                          : "text-[#64748B] hover:text-[#0F172A]"
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>

                {filteredFindings.length === 0 ? (
                  <div className="py-12 text-center text-[#64748B] text-xs">
                    <CheckCircle2 className="w-8 h-8 text-[#15803D] mx-auto mb-2" />
                    No findings match the selected severity filter.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredFindings.map((f) => {
                      const isExpanded = expandedFindingId === f.id;
                      const severityBorder =
                        f.severity === "Critical"
                          ? "border-[#FECACA] bg-[#FFFBFB]"
                          : f.severity === "High"
                          ? "border-[#FDE68A] bg-[#FFFDF5]"
                          : "border-[#E2E8F0] bg-white";

                      return (
                        <div
                          key={f.id}
                          className={`rounded-xl border transition-colors ${severityBorder} overflow-hidden`}
                        >
                          <button
                            type="button"
                            onClick={() => setExpandedFindingId(isExpanded ? null : f.id)}
                            className="w-full p-3 flex items-start justify-between gap-2 text-left cursor-pointer hover:bg-black/[0.02]"
                          >
                            <div>
                              <div className="flex items-center gap-1.5 mb-1 text-[11px] font-mono">
                                <span
                                  className={`font-semibold ${
                                    f.severity === "Critical"
                                      ? "text-[#B91C1C]"
                                      : f.severity === "High"
                                      ? "text-[#B45309]"
                                      : "text-[#1D4ED8]"
                                  }`}
                                >
                                  {f.severity}
                                </span>
                                <span className="text-[#94A3B8]">·</span>
                                <span className="text-[#64748B]">{f.category}</span>
                                <span className="text-[#94A3B8]">·</span>
                                <span className="text-[#64748B] tabular-nums">
                                  Line {f.line}
                                </span>
                              </div>
                              <h4 className="font-semibold text-xs text-[#0F172A]">
                                {f.title}
                              </h4>
                            </div>
                            <ChevronDown
                              className={`w-4 h-4 text-[#64748B] shrink-0 transition-transform ${
                                isExpanded ? "rotate-180" : ""
                              }`}
                            />
                          </button>

                          {isExpanded && (
                            <div className="p-3 pt-2 border-t border-[#E2E8F0] space-y-2.5 text-xs text-[#334155]">
                              <div>
                                <div className="text-[11px] font-semibold text-[#64748B]">
                                  Issue Detail
                                </div>
                                <p className="mt-0.5 leading-relaxed">{f.description}</p>
                              </div>

                              <div>
                                <div className="text-[11px] font-semibold text-[#64748B]">
                                  Impact
                                </div>
                                <p className="mt-0.5 text-[#B91C1C] leading-relaxed">
                                  {f.impact}
                                </p>
                              </div>

                              {f.codeSnippet && (
                                <pre className="p-2.5 rounded-lg bg-[#F8FAFC] font-mono text-[11px] text-[#0F172A] overflow-x-auto border border-[#E2E8F0]">
                                  {f.codeSnippet}
                                </pre>
                              )}

                              <div>
                                <div className="text-[11px] font-semibold text-[#64748B]">
                                  Recommended Fix
                                </div>
                                <p className="mt-0.5 text-[#15803D] leading-relaxed">
                                  {f.recommendation}
                                </p>
                              </div>

                              <div className="flex items-center gap-2 pt-2 border-t border-[#EEF2F7]">
                                <button
                                  type="button"
                                  onClick={() => runRefactor("simplify")}
                                  className="px-3 py-1.5 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-semibold flex items-center gap-1 cursor-pointer"
                                >
                                  <Wrench className="w-3 h-3" /> Auto-Fix
                                </button>
                                <button
                                  type="button"
                                  onClick={() => runGenerateTests()}
                                  className="px-3 py-1.5 rounded-lg bg-[#F8FAFC] hover:bg-[#EEF2F7] text-[#0F172A] border border-[#DCE3EE] flex items-center gap-1 cursor-pointer font-medium"
                                >
                                  <FileCheck className="w-3 h-3 text-[#1D4ED8]" /> Gen Test
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleCopy(f.suggestedFix || f.recommendation, f.id)
                                  }
                                  className="p-1.5 rounded-lg bg-[#F8FAFC] hover:bg-[#EEF2F7] text-[#475569] border border-[#DCE3EE] cursor-pointer"
                                  title="Copy Suggestion"
                                >
                                  {copiedId === f.id ? (
                                    <Check className="w-3.5 h-3.5 text-[#15803D]" />
                                  ) : (
                                    <Copy className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Tab 2: Refactor */}
            {activeDockTab === "refactor" && (
              <div className="space-y-4 text-xs">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-[#475569] block">
                    Refactoring Preset
                  </label>
                  <div className="grid grid-cols-2 gap-1.5 font-mono text-[11px]">
                    {[
                      { id: "simplify", label: "Simplify Logic" },
                      { id: "optimize", label: "Optimize O(1)" },
                      { id: "modernize", label: "Modernize Syntax" },
                      { id: "extract_function", label: "Extract Helpers" },
                      { id: "remove_duplication", label: "DRY Cleanup" },
                      { id: "improve_architecture", label: "Clean Architecture" },
                      { id: "improve_error_handling", label: "Error Boundaries" },
                      { id: "add_documentation", label: "JSDoc Types" },
                    ].map((act) => (
                      <button
                        key={act.id}
                        type="button"
                        onClick={() => {
                          setRefactorAction(act.id);
                          runRefactor(act.id);
                        }}
                        className={`p-2 rounded-lg text-left transition-colors cursor-pointer border ${
                          refactorAction === act.id
                            ? "bg-[#EFF6FF] text-[#1D4ED8] border-[#93C5FD] font-semibold"
                            : "bg-[#F8FAFC] text-[#475569] hover:text-[#0F172A] border-[#E2E8F0]"
                        }`}
                      >
                        {act.label}
                      </button>
                    ))}
                  </div>
                </div>

                {isRefactoring ? (
                  <div className="p-8 text-center text-[#64748B] space-y-2 font-mono">
                    <RefreshCw className="w-5 h-5 text-[#1D4ED8] animate-spin mx-auto" />
                    <div>Generating refactored output...</div>
                  </div>
                ) : refactorResult ? (
                  <div className="space-y-3">
                    <div className="p-3.5 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] flex items-center justify-between">
                      <div>
                        <div className="text-[11px] text-[#475569]">Estimated Gain</div>
                        <div className="text-[#15803D] font-bold font-mono text-sm tabular-nums">
                          +{refactorResult.estimatedImprovement.healthGain} Code Health
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={acceptRefactor}
                        className="px-3.5 py-1.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white font-semibold text-xs transition-colors cursor-pointer"
                      >
                        Apply Changes
                      </button>
                    </div>

                    <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
                      <div className="font-semibold text-[#0F172A]">
                        Applied Improvements
                      </div>
                      <ul className="space-y-1 text-[#475569]">
                        {refactorResult.changes.map((c, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] shrink-0 mt-0.5" />
                            <span>{c}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs text-[#64748B] mb-1">
                        <span className="font-medium">Refactored Code</span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy(refactorResult.refactoredCode, "refactor-code")
                          }
                          className="text-[#1D4ED8] hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Copy className="w-3 h-3" /> Copy
                        </button>
                      </div>
                      <pre className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] font-mono text-[11px] text-[#0F172A] max-h-72 overflow-y-auto leading-relaxed">
                        {refactorResult.refactoredCode}
                      </pre>
                    </div>
                  </div>
                ) : (
                  <div className="p-8 text-center text-[#64748B]">
                    Choose a preset above to generate an automated refactoring diff.
                  </div>
                )}
              </div>
            )}

            {/* Tab 3: Tests */}
            {activeDockTab === "tests" && (
              <div className="space-y-4 text-xs">
                <div className="flex items-center justify-between pb-2 border-b border-[#EEF2F7]">
                  <div>
                    <h4 className="font-semibold text-[#0F172A]">
                      Automated Test Suite
                    </h4>
                    <p className="text-[#64748B] text-[11px]">
                      Unit fixtures, edge cases, and regression checks
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={runGenerateTests}
                    disabled={isGeneratingTests}
                    className="px-3 py-1.5 rounded-lg bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE] font-semibold cursor-pointer hover:bg-[#DBEAFE]"
                  >
                    {isGeneratingTests ? "Generating..." : "Regenerate"}
                  </button>
                </div>

                {isGeneratingTests ? (
                  <div className="p-8 text-center text-[#64748B] space-y-2 font-mono">
                    <RefreshCw className="w-5 h-5 text-[#1D4ED8] animate-spin mx-auto" />
                    <div>Constructing test assertions...</div>
                  </div>
                ) : testResult ? (
                  <div className="space-y-4">
                    <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between">
                      <div>
                        <div className="text-[11px] font-mono text-[#64748B]">
                          Framework: {testResult.framework}
                        </div>
                        <div className="text-sm font-bold text-[#0F172A] font-mono tabular-nums">
                          {testResult.testCases.length} Test Cases Ready
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={executeSimulatedTests}
                        disabled={isRunningSimulatedTests}
                        className="px-3.5 py-1.5 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" />
                        {isRunningSimulatedTests ? "Running..." : "Run Suite"}
                      </button>
                    </div>

                    <div className="space-y-2">
                      {testResult.testCases.map((tc, idx) => (
                        <div
                          key={idx}
                          className="p-2.5 rounded-lg bg-white border border-[#E2E8F0] flex items-start justify-between gap-2"
                        >
                          <div>
                            <div className="font-mono font-semibold text-[#0F172A] text-[11px]">
                              {tc.name}
                            </div>
                            <p className="text-[11px] text-[#64748B] mt-0.5">
                              {tc.description}
                            </p>
                          </div>
                          {testRunCompleted && (
                            <span className="text-[11px] font-mono font-semibold text-[#15803D] shrink-0 tabular-nums">
                              PASS (12ms)
                            </span>
                          )}
                        </div>
                      ))}
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs text-[#64748B] mb-1">
                        <span className="font-medium">Generated Test Code</span>
                        <button
                          type="button"
                          onClick={() => handleCopy(testResult.testCode, "test-code")}
                          className="text-[#1D4ED8] hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Copy className="w-3 h-3" /> Copy
                        </button>
                      </div>
                      <pre className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] font-mono text-[11px] text-[#0F172A] max-h-56 overflow-y-auto leading-relaxed">
                        {testResult.testCode}
                      </pre>
                    </div>
                  </div>
                ) : (
                  <div className="p-8 text-center text-[#64748B]">
                    Click "Generate Tests" to build a unit test suite for this file.
                  </div>
                )}
              </div>
            )}

            {/* Tab 4: Security */}
            {activeDockTab === "security" && (
              <div className="space-y-4 text-xs">
                <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] flex items-center justify-between">
                  <div>
                    <div className="text-[11px] text-[#991B1B] font-medium">
                      OWASP Top 10 Posture
                    </div>
                    <div className="font-display text-2xl font-bold text-[#B91C1C] tabular-nums">
                      {project.securityScore}%
                    </div>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-white border border-[#FECACA] flex items-center justify-center text-[#DC2626]">
                    <Shield className="w-5 h-5" />
                  </div>
                </div>

                <div className="space-y-2.5">
                  <h4 className="font-semibold text-[#0F172A]">
                    Detected Threat Vectors
                  </h4>
                  <div className="p-3 rounded-xl bg-white border border-[#FECACA] space-y-1">
                    <div className="flex items-center justify-between font-mono text-[#B91C1C] font-semibold text-[11px]">
                      <span>SQL Injection Vector</span>
                      <span>CWE-89</span>
                    </div>
                    <p className="text-xs text-[#475569]">
                      String template interpolation allows untrusted input to alter SQL query structure.
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-white border border-[#FECACA] space-y-1">
                    <div className="flex items-center justify-between font-mono text-[#B91C1C] font-semibold text-[11px]">
                      <span>Hardcoded Credential</span>
                      <span>CWE-798</span>
                    </div>
                    <p className="text-xs text-[#475569]">
                      Live API secret token stored directly in source code instead of environment variables.
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-white border border-[#FDE68A] space-y-1">
                    <div className="flex items-center justify-between font-mono text-[#B45309] font-semibold text-[11px]">
                      <span>Unhandled Exception Surface</span>
                      <span>CWE-703</span>
                    </div>
                    <p className="text-xs text-[#475569]">
                      Async database and payment calls lack structured try-catch boundaries.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => runRefactor("simplify")}
                  className="w-full py-2.5 rounded-lg bg-[#B91C1C] hover:bg-[#991B1B] text-white font-semibold text-xs transition-colors cursor-pointer"
                >
                  Patch Security Vectors
                </button>
              </div>
            )}

            {/* Tab 5: Chat */}
            {activeDockTab === "chat" && (
              <div className="flex flex-col h-[480px] text-xs">
                <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                  {chatMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`p-3 rounded-xl leading-relaxed ${
                        msg.role === "user"
                          ? "bg-[#EFF6FF] border border-[#BFDBFE] text-[#1E3A8A] ml-6"
                          : "bg-[#F8FAFC] border border-[#E2E8F0] text-[#334155] mr-4"
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono text-[#64748B] mb-1">
                        <span>{msg.role === "user" ? "You" : "Code Assistant"}</span>
                        <span>{msg.timestamp}</span>
                      </div>
                      <div className="whitespace-pre-wrap">{msg.content}</div>
                    </div>
                  ))}
                  {isChatSending && (
                    <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-[#64748B] font-mono text-xs flex items-center gap-2">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#1D4ED8]" />
                      <span>Generating response...</span>
                    </div>
                  )}
                </div>

                <div className="py-2 flex items-center gap-1.5 overflow-x-auto font-mono text-[10px]">
                  {[
                    "Why is this slow?",
                    "Find edge cases",
                    "Explain this module",
                    "Fix SQL injection",
                  ].map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => handleSendMessage(chip)}
                      className="px-2.5 py-1 rounded-md bg-[#F8FAFC] hover:bg-[#EFF6FF] text-[#1D4ED8] border border-[#DCE3EE] shrink-0 transition-colors cursor-pointer"
                    >
                      {chip}
                    </button>
                  ))}
                </div>

                <div className="pt-2 border-t border-[#E2E8F0] flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Ask about your code, edge cases, or architecture..."
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                    className="flex-1 px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#DCE3EE] text-xs text-[#0F172A] placeholder-[#94A3B8] outline-none focus:border-[#1D4ED8] focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => handleSendMessage()}
                    disabled={isChatSending || !chatInput.trim()}
                    className="p-2 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-40 text-white transition-colors cursor-pointer"
                    title="Send message"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
