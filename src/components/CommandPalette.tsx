import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Search,
  Sparkles,
  Shield,
  Zap,
  Wrench,
  FileCode,
  Layers,
  BarChart2,
  Key,
  Settings,
  X,
  ArrowRight,
  FolderGit2,
  Code2,
  History,
  Copy,
  Check,
  AlertCircle,
  CornerDownLeft,
  Terminal,
  Home,
} from "lucide-react";
import { Project } from "../types";
import {
  searchProjectsAndCode,
  FileJumpTarget,
  FileSearchMatch,
  CodeSearchMatch,
  buildSearchRegex,
} from "../utils/globalSearch";

export type { FileJumpTarget };

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  projects: Project[];
  activeProjectId?: string;
  onSelectProject: (projectId: string) => void;
  onOpenFile: (target: FileJumpTarget) => void;
  onNavigate: (view: string) => void;
  onRunAnalysis?: () => void;
  onRefactor?: () => void;
  onGenerateTests?: () => void;
  onOpenSecurity?: () => void;
}

type SearchScope = "all" | "code" | "files" | "commands";

interface CommandAction {
  type: "command";
  id: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  category: string;
  handler: () => void;
}

type PaletteItem = CodeSearchMatch | FileSearchMatch | CommandAction;

const SCOPE_ORDER: SearchScope[] = ["all", "code", "files", "commands"];

function HighlightedText({
  text,
  query,
  caseSensitive,
  useRegex,
}: {
  text: string;
  query: string;
  caseSensitive: boolean;
  useRegex: boolean;
}) {
  const trimmed = query.trim();
  if (!trimmed) return <>{text}</>;

  const { regex } = buildSearchRegex(trimmed, caseSensitive, useRegex);
  if (!regex) return <>{text}</>;

  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let guard = 0;

  regex.lastIndex = 0;
  while ((match = regex.exec(text)) !== null && guard < 20) {
    guard++;
    if (match[0].length === 0) {
      regex.lastIndex++;
      continue;
    }
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    parts.push(
      <mark
        key={`${match.index}-${guard}`}
        className="bg-[#DBEAFE] text-[#1E3A8A] rounded-xs px-0.5 font-semibold"
      >
        {match[0]}
      </mark>
    );
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return <>{parts.length > 0 ? parts : text}</>;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  projects,
  activeProjectId,
  onOpenFile,
  onNavigate,
  onRunAnalysis,
  onRefactor,
  onGenerateTests,
  onOpenSecurity,
}) => {
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState<SearchScope>("all");
  const [projectFilterId, setProjectFilterId] = useState<string>("ALL");
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [useRegex, setUseRegex] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copiedPreview, setCopiedPreview] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const activeProject =
    projects.find((p) => p.id === activeProjectId) || projects[0];
  const activeProjectName = activeProject?.name || "payment-service";

  useEffect(() => {
    if (isOpen) {
      setSelectedIndex(0);
      setCopiedPreview(false);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  const commands: CommandAction[] = useMemo(
    () => [
      {
        type: "command",
        id: "nav-landing",
        icon: <Home className="w-4 h-4 text-[#1D4ED8]" />,
        title: "Go to Front Page & Overview",
        description: "Return to the main front page showcasing capabilities and live examples.",
        category: "Navigation",
        handler: () => {
          onNavigate("landing");
          onClose();
        },
      },
      {
        type: "command",
        id: "run-analysis",
        icon: <Sparkles className="w-4 h-4 text-[#1D4ED8]" />,
        title: `Run Full Analysis on ${activeProjectName}`,
        description:
          "Execute static AST checks, OWASP audit, and AI reasoning on the active project.",
        category: "Analysis",
        handler: () => {
          if (onRunAnalysis) onRunAnalysis();
          else onNavigate("workspace");
          onClose();
        },
      },
      {
        type: "command",
        id: "refactor",
        icon: <Wrench className="w-4 h-4 text-[#15803D]" />,
        title: "Open Refactoring Studio",
        description:
          "Transform complex code blocks, eliminate O(N²) loops, and preview diffs.",
        category: "Refactoring",
        handler: () => {
          if (onRefactor) onRefactor();
          else onNavigate("workspace");
          onClose();
        },
      },
      {
        type: "command",
        id: "tests",
        icon: <Zap className="w-4 h-4 text-[#B45309]" />,
        title: "Generate Unit & Edge Case Test Suite",
        description:
          "Synthesize automated unit, security, and boundary regression tests.",
        category: "Testing",
        handler: () => {
          if (onGenerateTests) onGenerateTests();
          else onNavigate("workspace");
          onClose();
        },
      },
      {
        type: "command",
        id: "security",
        icon: <Shield className="w-4 h-4 text-[#B91C1C]" />,
        title: "Open OWASP Security Vulnerability Scan",
        description:
          "Inspect CWE vulnerabilities, hardcoded secrets, and injection surfaces.",
        category: "Security",
        handler: () => {
          if (onOpenSecurity) onOpenSecurity();
          else onNavigate("workspace");
          onClose();
        },
      },
      {
        type: "command",
        id: "nav-workspace",
        icon: <FileCode className="w-4 h-4 text-[#1D4ED8]" />,
        title: "Go to IDE Workspace & Code Editor",
        description:
          "Open the multi-pane Monaco editor, file explorer, and inspection dock.",
        category: "Navigation",
        handler: () => {
          onNavigate("workspace");
          onClose();
        },
      },
      {
        type: "command",
        id: "nav-projects",
        icon: <FolderGit2 className="w-4 h-4 text-[#1D4ED8]" />,
        title: "Manage Projects & Repositories",
        description:
          "Browse active repositories, upload files, or create a new project.",
        category: "Navigation",
        handler: () => {
          onNavigate("projects");
          onClose();
        },
      },
      {
        type: "command",
        id: "nav-architecture",
        icon: <Layers className="w-4 h-4 text-[#475569]" />,
        title: "View Project Architecture Topology Map",
        description:
          "Inspect microservice dependencies, latency metrics, and risk hotspots.",
        category: "Architecture",
        handler: () => {
          onNavigate("architecture");
          onClose();
        },
      },
      {
        type: "command",
        id: "nav-dashboard",
        icon: <BarChart2 className="w-4 h-4 text-[#1D4ED8]" />,
        title: "Go to Health Dashboard",
        description:
          "Review workspace health trends, severity distribution, and prioritized fixes.",
        category: "Navigation",
        handler: () => {
          onNavigate("dashboard");
          onClose();
        },
      },
      {
        type: "command",
        id: "nav-history",
        icon: <History className="w-4 h-4 text-[#475569]" />,
        title: "View Analysis History & Delta Comparison",
        description:
          "Compare past audit snapshots side-by-side to track resolved issues.",
        category: "History",
        handler: () => {
          onNavigate("history");
          onClose();
        },
      },
      {
        type: "command",
        id: "nav-api",
        icon: <Key className="w-4 h-4 text-[#B45309]" />,
        title: "API Keys & Developer Platform",
        description:
          "Test REST endpoints interactively and manage CI/CD bearer keys.",
        category: "API",
        handler: () => {
          onNavigate("api");
          onClose();
        },
      },
      {
        type: "command",
        id: "nav-settings",
        icon: <Settings className="w-4 h-4 text-[#475569]" />,
        title: "Platform Settings & Model Preferences",
        description:
          "Adjust default reasoning model, thinking effort, and privacy policies.",
        category: "Settings",
        handler: () => {
          onNavigate("settings");
          onClose();
        },
      },
    ],
    [
      activeProjectName,
      onClose,
      onGenerateTests,
      onNavigate,
      onOpenSecurity,
      onRefactor,
      onRunAnalysis,
    ]
  );

  const searchResults = useMemo(
    () =>
      searchProjectsAndCode(projects, query, {
        caseSensitive,
        useRegex,
        projectFilterId,
        maxCodeMatchesPerFile: 6,
        maxTotalCodeMatches: 60,
        contextLines: 4,
      }),
    [projects, query, caseSensitive, useRegex, projectFilterId]
  );

  const filteredCommands = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) return commands;
    const lower = trimmed.toLowerCase();
    return commands.filter(
      (c) =>
        c.title.toLowerCase().includes(lower) ||
        c.category.toLowerCase().includes(lower) ||
        c.description.toLowerCase().includes(lower)
    );
  }, [commands, query]);

  const visibleSections = useMemo(() => {
    const hasQuery = query.trim().length > 0;
    const sections: {
      id: string;
      label: string;
      badge?: string;
      items: PaletteItem[];
    }[] = [];

    if (scope === "code") {
      if (searchResults.codeMatches.length > 0) {
        sections.push({
          id: "code",
          label: "Code Snippets",
          badge: `${searchResults.totalCodeMatchesFound} matches`,
          items: searchResults.codeMatches,
        });
      }
    } else if (scope === "files") {
      if (searchResults.files.length > 0) {
        sections.push({
          id: "files",
          label: "Project Files",
          badge: `${searchResults.files.length}`,
          items: searchResults.files,
        });
      }
    } else if (scope === "commands") {
      if (filteredCommands.length > 0) {
        sections.push({
          id: "commands",
          label: "Quick Actions & Navigation",
          badge: `${filteredCommands.length}`,
          items: filteredCommands,
        });
      }
    } else {
      if (hasQuery) {
        if (searchResults.files.length > 0) {
          sections.push({
            id: "files",
            label: "Matching Files",
            badge: `${searchResults.files.length}`,
            items: searchResults.files.slice(0, 8),
          });
        }
        if (searchResults.codeMatches.length > 0) {
          sections.push({
            id: "code",
            label: "Code Snippets",
            badge: `${searchResults.totalCodeMatchesFound} ${
              searchResults.totalCodeMatchesFound === 1 ? "match" : "matches"
            }`,
            items: searchResults.codeMatches,
          });
        }
        if (filteredCommands.length > 0) {
          sections.push({
            id: "commands",
            label: "Commands & Navigation",
            badge: `${filteredCommands.length}`,
            items: filteredCommands,
          });
        }
      } else {
        if (searchResults.files.length > 0) {
          sections.push({
            id: "files",
            label: "Files Across Active Projects",
            badge: `${searchResults.files.length}`,
            items: searchResults.files,
          });
        }
        if (filteredCommands.length > 0) {
          sections.push({
            id: "commands",
            label: "Quick Actions & Navigation",
            badge: `${filteredCommands.length}`,
            items: filteredCommands,
          });
        }
      }
    }

    return sections;
  }, [scope, query, searchResults, filteredCommands]);

  const flatItems: PaletteItem[] = useMemo(
    () => visibleSections.flatMap((s) => s.items),
    [visibleSections]
  );

  useEffect(() => {
    setSelectedIndex(0);
  }, [query, scope, projectFilterId, caseSensitive, useRegex]);

  useEffect(() => {
    const el = itemRefs.current[selectedIndex];
    if (el) {
      el.scrollIntoView({ block: "nearest" });
    }
  }, [selectedIndex]);

  const executeItem = (item: PaletteItem) => {
    if (item.type === "command") {
      item.handler();
    } else if (item.type === "file") {
      onOpenFile({
        projectId: item.projectId,
        filePath: item.file.path,
      });
      onClose();
    } else if (item.type === "code") {
      onOpenFile({
        projectId: item.projectId,
        filePath: item.file.path,
        lineNumber: item.lineNumber,
        column: item.column,
        matchLength: item.matchLength,
        query: query.trim(),
      });
      onClose();
    }
  };

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) =>
          flatItems.length === 0 ? 0 : (prev + 1) % flatItems.length
        );
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) =>
          flatItems.length === 0
            ? 0
            : (prev - 1 + flatItems.length) % flatItems.length
        );
        return;
      }
      if (e.key === "Enter" && flatItems[selectedIndex]) {
        e.preventDefault();
        executeItem(flatItems[selectedIndex]);
        return;
      }
      if (e.key === "Tab") {
        e.preventDefault();
        setScope((prev) => {
          const idx = SCOPE_ORDER.indexOf(prev);
          return SCOPE_ORDER[(idx + 1) % SCOPE_ORDER.length];
        });
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, flatItems, selectedIndex, onClose]);

  if (!isOpen) return null;

  const selectedItem = flatItems[selectedIndex] || null;

  const handleCopyPreviewCode = () => {
    if (!selectedItem || selectedItem.type === "command") return;
    const textToCopy =
      selectedItem.type === "code"
        ? [
            ...selectedItem.contextBefore.map((l) => l.text),
            selectedItem.lineText,
            ...selectedItem.contextAfter.map((l) => l.text),
          ].join("\n")
        : selectedItem.file.content;
    navigator.clipboard.writeText(textToCopy);
    setCopiedPreview(true);
    setTimeout(() => setCopiedPreview(false), 1800);
  };

  let runningIndex = -1;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-14 sm:pt-20 px-4 bg-[#0F172A]/45 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-white border border-[#DCE3EE] rounded-2xl shadow-2xl overflow-hidden text-[#0F172A] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Search Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-[#E2E8F0] gap-3 bg-white">
          <Search className="w-5 h-5 text-[#1D4ED8] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search code snippets, files, or commands across all projects (e.g. 'SELECT', 'payment.ts', 'md5')..."
            className="w-full bg-transparent border-none outline-none text-[#0F172A] placeholder-[#94A3B8] text-sm font-medium"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setCaseSensitive((prev) => !prev)}
              title="Match Case"
              className={`px-2 py-1 rounded-md text-[11px] font-mono font-bold border transition-colors cursor-pointer ${
                caseSensitive
                  ? "bg-[#EFF6FF] text-[#1D4ED8] border-[#93C5FD]"
                  : "bg-[#F8FAFC] text-[#64748B] border-[#DCE3EE] hover:text-[#0F172A]"
              }`}
            >
              Aa
            </button>
            <button
              type="button"
              onClick={() => setUseRegex((prev) => !prev)}
              title="Use Regular Expression"
              className={`px-2 py-1 rounded-md text-[11px] font-mono font-bold border transition-colors cursor-pointer ${
                useRegex
                  ? "bg-[#EFF6FF] text-[#1D4ED8] border-[#93C5FD]"
                  : "bg-[#F8FAFC] text-[#64748B] border-[#DCE3EE] hover:text-[#0F172A]"
              }`}
            >
              .*
            </button>
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
                title="Clear search"
                className="p-1 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <kbd className="hidden sm:inline px-1.5 py-0.5 text-[10px] font-mono font-medium text-[#64748B] bg-[#F8FAFC] border border-[#DCE3EE] rounded ml-1">
              ESC
            </kbd>
          </div>
        </div>

        {/* Scope Tabs & Project Filter Bar */}
        <div className="px-4 py-2 bg-[#F8FAFC] border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1 font-mono">
            {[
              {
                id: "all" as SearchScope,
                label: "All",
                count:
                  searchResults.files.length +
                  searchResults.totalCodeMatchesFound +
                  filteredCommands.length,
              },
              {
                id: "code" as SearchScope,
                label: "Code",
                count: searchResults.totalCodeMatchesFound,
              },
              {
                id: "files" as SearchScope,
                label: "Files",
                count: searchResults.files.length,
              },
              {
                id: "commands" as SearchScope,
                label: "Commands",
                count: filteredCommands.length,
              },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setScope(tab.id)}
                className={`px-2.5 py-1 rounded-md transition-colors flex items-center gap-1.5 cursor-pointer tabular-nums ${
                  scope === tab.id
                    ? "bg-white text-[#1D4ED8] border border-[#DCE3EE] font-semibold shadow-xs"
                    : "text-[#64748B] hover:text-[#0F172A] border border-transparent"
                }`}
              >
                <span>{tab.label}</span>
                <span className="text-[10px] text-[#64748B]">{tab.count}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 font-mono text-[11px]">
            <FolderGit2 className="w-3.5 h-3.5 text-[#64748B]" />
            <select
              value={projectFilterId}
              onChange={(e) => setProjectFilterId(e.target.value)}
              className="bg-white border border-[#DCE3EE] text-[#334155] rounded-md px-2 py-1 text-[11px] outline-none focus:border-[#1D4ED8] cursor-pointer"
            >
              <option value="ALL">All Projects ({projects.length})</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.files.length} {p.files.length === 1 ? "file" : "files"})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Regex Error Banner */}
        {searchResults.regexError && (
          <div className="px-4 py-2 bg-[#FEF2F2] border-b border-[#FECACA] flex items-center gap-2 text-xs text-[#B91C1C] font-mono">
            <AlertCircle className="w-3.5 h-3.5 shrink-0 text-[#DC2626]" />
            <span>Regex syntax error: {searchResults.regexError}</span>
          </div>
        )}

        {/* Main Split Body */}
        <div className="flex h-[430px] overflow-hidden">
          {/* Left: Results List */}
          <div className="flex-1 overflow-y-auto p-2 space-y-3 bg-white">
            {flatItems.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-6 py-10">
                <Code2 className="w-8 h-8 text-[#94A3B8] mb-3" />
                <div className="text-sm font-semibold text-[#0F172A]">
                  {scope === "code" && !query.trim()
                    ? "Start typing to search code across all projects"
                    : "No matching code snippets, files, or commands"}
                </div>
                <p className="text-xs text-[#64748B] mt-1 max-w-sm">
                  {scope === "code" && !query.trim()
                    ? "Try searching for function names, SQL queries, secrets, or symbols like 'processPayment', 'SELECT', or 'hashlib'."
                    : "Try broadening your search term, switching to All Projects, or turning off Case/Regex modifiers."}
                </p>
                {!query.trim() && (
                  <div className="flex flex-wrap items-center justify-center gap-1.5 mt-4 font-mono text-[11px]">
                    {["SELECT", "processPayment", "STRIPE_SECRET_KEY", "hashlib", "Map"].map(
                      (sample) => (
                        <button
                          key={sample}
                          type="button"
                          onClick={() => {
                            setQuery(sample);
                            inputRef.current?.focus();
                          }}
                          className="px-2.5 py-1 rounded-md bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] border border-[#BFDBFE] transition-colors cursor-pointer"
                        >
                          {sample}
                        </button>
                      )
                    )}
                  </div>
                )}
              </div>
            ) : (
              visibleSections.map((section) => (
                <div key={section.id} className="space-y-1">
                  <div className="px-2.5 py-1 flex items-center justify-between text-[11px] font-medium text-[#64748B]">
                    <span>{section.label}</span>
                    {section.badge && (
                      <span className="font-mono text-[10px] tabular-nums">{section.badge}</span>
                    )}
                  </div>

                  {section.items.map((item) => {
                    runningIndex++;
                    const currentIdx = runningIndex;
                    const isSelected = currentIdx === selectedIndex;

                    if (item.type === "code") {
                      return (
                        <button
                          key={item.id}
                          ref={(el) => {
                            itemRefs.current[currentIdx] = el;
                          }}
                          type="button"
                          onMouseEnter={() => setSelectedIndex(currentIdx)}
                          onClick={() => executeItem(item)}
                          className={`w-full text-left px-3 py-2.5 rounded-lg border transition-colors cursor-pointer ${
                            isSelected
                              ? "bg-[#EFF6FF] border-[#93C5FD]"
                              : "bg-transparent border-transparent hover:bg-[#F8FAFC]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <div className="flex items-center gap-1.5 min-w-0 font-mono text-[11px]">
                              <Code2 className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                              <span className="text-[#64748B] truncate">
                                {item.projectName}
                              </span>
                              <span className="text-[#CBD5E1]">/</span>
                              <span className="text-[#0F172A] font-semibold truncate">
                                {item.file.path}
                              </span>
                              <span className="text-[#1D4ED8] font-bold shrink-0 tabular-nums">
                                :{item.lineNumber}
                              </span>
                            </div>
                            <span className="text-[10px] font-mono text-[#64748B] shrink-0">
                              {item.file.language}
                            </span>
                          </div>
                          <div className="pl-5 font-mono text-xs text-[#334155] truncate bg-[#F8FAFC] px-2 py-1 rounded border border-[#E2E8F0]">
                            <HighlightedText
                              text={item.lineText.trim()}
                              query={query}
                              caseSensitive={caseSensitive}
                              useRegex={useRegex}
                            />
                          </div>
                        </button>
                      );
                    }

                    if (item.type === "file") {
                      return (
                        <button
                          key={item.id}
                          ref={(el) => {
                            itemRefs.current[currentIdx] = el;
                          }}
                          type="button"
                          onMouseEnter={() => setSelectedIndex(currentIdx)}
                          onClick={() => executeItem(item)}
                          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                            isSelected
                              ? "bg-[#EFF6FF] border-[#93C5FD]"
                              : "bg-transparent border-transparent hover:bg-[#F8FAFC]"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`p-1.5 rounded-md border shrink-0 ${
                                isSelected
                                  ? "bg-white border-[#93C5FD] text-[#1D4ED8]"
                                  : "bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]"
                              }`}
                            >
                              <FileCode className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-mono font-semibold text-[#0F172A] truncate">
                                <HighlightedText
                                  text={item.file.name}
                                  query={query}
                                  caseSensitive={caseSensitive}
                                  useRegex={useRegex}
                                />
                              </div>
                              <div className="text-[11px] font-mono text-[#64748B] truncate">
                                <span className="text-[#1D4ED8]">{item.projectName}</span>
                                <span className="mx-1">/</span>
                                <HighlightedText
                                  text={item.file.path}
                                  query={query}
                                  caseSensitive={caseSensitive}
                                  useRegex={useRegex}
                                />
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0 font-mono text-[10px] text-[#64748B] tabular-nums">
                            <span>{item.file.language}</span>
                            <span>·</span>
                            <span>{item.lineCount}L</span>
                          </div>
                        </button>
                      );
                    }

                    return (
                      <button
                        key={item.id}
                        ref={(el) => {
                          itemRefs.current[currentIdx] = el;
                        }}
                        type="button"
                        onMouseEnter={() => setSelectedIndex(currentIdx)}
                        onClick={() => executeItem(item)}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-[#EFF6FF] border-[#93C5FD]"
                            : "bg-transparent border-transparent hover:bg-[#F8FAFC]"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`p-1.5 rounded-md border shrink-0 ${
                              isSelected
                                ? "bg-white border-[#93C5FD]"
                                : "bg-[#F8FAFC] border-[#E2E8F0]"
                            }`}
                          >
                            {item.icon}
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-[#0F172A] truncate">
                              {item.title}
                            </div>
                            <div className="text-[11px] text-[#64748B]">{item.category}</div>
                          </div>
                        </div>
                        <ArrowRight
                          className={`w-3.5 h-3.5 shrink-0 transition-opacity ${
                            isSelected ? "text-[#1D4ED8] opacity-100" : "opacity-0"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>

          {/* Right: Live Code & Context Preview Pane */}
          <div className="hidden lg:flex w-[44%] border-l border-[#E2E8F0] bg-[#F8FAFC] flex-col shrink-0">
            {selectedItem && selectedItem.type === "code" ? (
              <>
                <div className="px-3.5 py-2.5 bg-white border-b border-[#E2E8F0] flex items-center justify-between gap-2">
                  <div className="min-w-0 font-mono">
                    <div className="text-[11px] font-semibold text-[#0F172A] truncate tabular-nums">
                      {selectedItem.file.name}
                      <span className="text-[#1D4ED8] ml-1">
                        :{selectedItem.lineNumber}:{selectedItem.column}
                      </span>
                    </div>
                    <div className="text-[10px] text-[#64748B] truncate">
                      {selectedItem.projectName} / {selectedItem.file.path}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyPreviewCode}
                    className="p-1.5 rounded-md bg-[#F8FAFC] hover:bg-[#EEF2F7] text-[#475569] border border-[#DCE3EE] transition-colors cursor-pointer shrink-0"
                    title="Copy snippet context"
                  >
                    {copiedPreview ? (
                      <Check className="w-3.5 h-3.5 text-[#15803D]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                <div className="flex-1 overflow-auto p-3 font-mono text-[11px] leading-relaxed">
                  {selectedItem.contextBefore.map((ctx) => (
                    <div key={`b-${ctx.lineNumber}`} className="flex gap-3 text-[#64748B]">
                      <span className="w-7 text-right select-none shrink-0 text-[#94A3B8] tabular-nums">
                        {ctx.lineNumber}
                      </span>
                      <pre className="whitespace-pre overflow-x-visible">{ctx.text || " "}</pre>
                    </div>
                  ))}
                  <div className="flex gap-3 bg-[#EFF6FF] -mx-3 px-3 py-0.5 text-[#0F172A] font-medium">
                    <span className="w-7 text-right select-none shrink-0 text-[#1D4ED8] font-bold tabular-nums">
                      {selectedItem.lineNumber}
                    </span>
                    <pre className="whitespace-pre overflow-x-visible">
                      <HighlightedText
                        text={selectedItem.lineText || " "}
                        query={query}
                        caseSensitive={caseSensitive}
                        useRegex={useRegex}
                      />
                    </pre>
                  </div>
                  {selectedItem.contextAfter.map((ctx) => (
                    <div key={`a-${ctx.lineNumber}`} className="flex gap-3 text-[#64748B]">
                      <span className="w-7 text-right select-none shrink-0 text-[#94A3B8] tabular-nums">
                        {ctx.lineNumber}
                      </span>
                      <pre className="whitespace-pre overflow-x-visible">{ctx.text || " "}</pre>
                    </div>
                  ))}
                </div>

                <div className="px-3.5 py-2.5 bg-white border-t border-[#E2E8F0] flex items-center justify-between text-[11px] font-mono">
                  <span className="text-[#64748B] tabular-nums">
                    {selectedItem.totalMatchesInFile}{" "}
                    {selectedItem.totalMatchesInFile === 1 ? "match" : "matches"} in file
                  </span>
                  <button
                    type="button"
                    onClick={() => executeItem(selectedItem)}
                    className="px-2.5 py-1 rounded-md bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    Jump to Line <CornerDownLeft className="w-3 h-3" />
                  </button>
                </div>
              </>
            ) : selectedItem && selectedItem.type === "file" ? (
              <>
                <div className="px-3.5 py-2.5 bg-white border-b border-[#E2E8F0] flex items-center justify-between gap-2">
                  <div className="min-w-0 font-mono">
                    <div className="text-[11px] font-semibold text-[#0F172A] truncate">
                      {selectedItem.file.name}
                    </div>
                    <div className="text-[10px] text-[#64748B] truncate">
                      {selectedItem.projectName} / {selectedItem.file.path}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyPreviewCode}
                    className="p-1.5 rounded-md bg-[#F8FAFC] hover:bg-[#EEF2F7] text-[#475569] border border-[#DCE3EE] transition-colors cursor-pointer shrink-0"
                    title="Copy file content"
                  >
                    {copiedPreview ? (
                      <Check className="w-3.5 h-3.5 text-[#15803D]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                <div className="flex-1 overflow-auto p-3 font-mono text-[11px] leading-relaxed">
                  {selectedItem.file.content
                    .split("\n")
                    .slice(0, 22)
                    .map((line, i) => (
                      <div key={i} className="flex gap-3 text-[#475569]">
                        <span className="w-6 text-right select-none shrink-0 text-[#94A3B8] tabular-nums">
                          {i + 1}
                        </span>
                        <pre className="whitespace-pre overflow-x-visible">{line || " "}</pre>
                      </div>
                    ))}
                  {selectedItem.lineCount > 22 && (
                    <div className="mt-2 pl-9 text-[10px] text-[#64748B] italic">
                      + {selectedItem.lineCount - 22} more lines...
                    </div>
                  )}
                </div>

                <div className="px-3.5 py-2.5 bg-white border-t border-[#E2E8F0] flex items-center justify-between text-[11px] font-mono">
                  <span className="text-[#64748B]">{selectedItem.file.language}</span>
                  <button
                    type="button"
                    onClick={() => executeItem(selectedItem)}
                    className="px-2.5 py-1 rounded-md bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    Open File <CornerDownLeft className="w-3 h-3" />
                  </button>
                </div>
              </>
            ) : selectedItem && selectedItem.type === "command" ? (
              <div className="h-full flex flex-col justify-between p-5">
                <div className="space-y-4">
                  <div className="w-10 h-10 rounded-xl bg-white border border-[#E2E8F0] flex items-center justify-center">
                    {selectedItem.icon}
                  </div>
                  <div>
                    <div className="text-xs font-medium text-[#1D4ED8] mb-1">
                      {selectedItem.category}
                    </div>
                    <h4 className="font-display text-sm font-bold text-[#0F172A]">
                      {selectedItem.title}
                    </h4>
                    <p className="text-xs text-[#475569] mt-2 leading-relaxed">
                      {selectedItem.description}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-white border border-[#E2E8F0] font-mono text-[11px] text-[#475569] space-y-1">
                    <div className="flex items-center gap-1.5 text-[#0F172A] font-semibold">
                      <Terminal className="w-3.5 h-3.5 text-[#1D4ED8]" />
                      <span>Active Context</span>
                    </div>
                    <div>
                      Project: <span className="text-[#1D4ED8]">{activeProjectName}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between">
                  <span className="text-[11px] text-[#64748B] font-mono">Command Action</span>
                  <button
                    type="button"
                    onClick={() => executeItem(selectedItem)}
                    className="px-3 py-1.5 rounded-md bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-mono text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    Execute <CornerDownLeft className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center p-6 text-center text-[#64748B] text-xs font-mono">
                <Search className="w-6 h-6 mb-2 text-[#94A3B8]" />
                <div>Select a file or snippet to preview code</div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 bg-[#F8FAFC] border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
          <div className="flex items-center gap-3 flex-wrap">
            <span>
              <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-white border border-[#DCE3EE] rounded text-[#475569] mr-1">
                ↑
              </kbd>
              <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-white border border-[#DCE3EE] rounded text-[#475569] mr-1">
                ↓
              </kbd>
              Navigate
            </span>
            <span>
              <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-white border border-[#DCE3EE] rounded text-[#475569] mr-1">
                ↵
              </kbd>
              Open
            </span>
            <span>
              <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-white border border-[#DCE3EE] rounded text-[#475569] mr-1">
                Tab
              </kbd>
              Switch Scope
            </span>
          </div>
          <div className="font-mono text-[11px] text-[#475569] tabular-nums">
            {searchResults.totalFilesScanned}{" "}
            {searchResults.totalFilesScanned === 1 ? "file" : "files"} indexed across{" "}
            {projectFilterId === "ALL" ? projects.length : 1}{" "}
            {(projectFilterId === "ALL" ? projects.length : 1) === 1
              ? "project"
              : "projects"}
          </div>
        </div>
      </div>
    </div>
  );
};
