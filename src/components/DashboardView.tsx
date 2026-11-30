import React from "react";
import {
  ArrowUpRight,
  ChevronRight,
  Play,
  FolderGit2,
  History,
  Key,
  Settings,
} from "lucide-react";
import { Project } from "../types";

interface DashboardViewProps {
  projects: Project[];
  onOpenProject: (projectId: string) => void;
  onNavigate: (view: string) => void;
  onRunScratchpadAnalysis: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  projects,
  onOpenProject,
  onNavigate,
}) => {
  const stats = [
    { id: "projects", title: "Active Projects", value: String(projects.length), change: "+2 this week" },
    { id: "analyses", title: "Total Analyses", value: "48", change: "+12 this month" },
    { id: "issues-detected", title: "Issues Detected", value: "231", change: "14 critical open" },
    { id: "issues-resolved", title: "Issues Resolved", value: "187", change: "81% fix rate" },
    { id: "code-health", title: "Avg Code Health", value: "91%", change: "+14 pts over 30d" },
    { id: "security-score", title: "Security Rating", value: "96%", change: "0 critical CVEs" },
  ];

  const recentAnalyses = [
    {
      id: "a1",
      project: "payment-service",
      projectId: "payment-service-demo",
      file: "src/payment.ts",
      language: "TypeScript",
      score: 87,
      security: 62,
      time: "10m ago",
    },
    {
      id: "a2",
      project: "auth-gateway-api",
      projectId: "auth-gateway-py",
      file: "gateway/auth.py",
      language: "Python",
      score: 74,
      security: 68,
      time: "2h ago",
    },
    {
      id: "a3",
      project: "distributed-crawler",
      projectId: "fast-api-crawler",
      file: "src/worker.ts",
      language: "TypeScript",
      score: 95,
      security: 98,
      time: "1d ago",
    },
    {
      id: "a4",
      project: "telemetry-engine",
      projectId: "payment-service-demo",
      file: "core/metrics.go",
      language: "Go",
      score: 92,
      security: 96,
      time: "2d ago",
    },
  ];

  const recommendations = [
    {
      id: "r1",
      title: "Replace SQL string interpolation with parameterized queries",
      target: "payment-service / src/payment.ts:46",
      impact: "Critical · CWE-89 SQL Injection",
      severity: "critical",
      action: () => onOpenProject("payment-service-demo"),
    },
    {
      id: "r2",
      title: "Replace quadratic user search with O(1) Map lookup",
      target: "payment-service / src/payment.ts:60",
      impact: "High · ~70% lower latency on 500+ rows",
      severity: "high",
      action: () => onOpenProject("payment-service-demo"),
    },
    {
      id: "r3",
      title: "Migrate weak MD5 password digest to salted bcrypt",
      target: "auth-gateway-api / gateway/auth.py:9",
      impact: "Critical · CWE-327 Weak Hash",
      severity: "critical",
      action: () => onOpenProject("auth-gateway-py"),
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
        <div>
          <p className="text-xs font-medium text-[#1D4ED8] mb-1">
            Engineering Overview · {projects.length} active repositories
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
            Code Health Dashboard
          </h1>
          <p className="text-sm text-[#475569] mt-1">
            Review repository quality trends, prioritized remediation items, and recent static analysis audits.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate("workspace")}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] hover:bg-[#1E40AF] text-white transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5" />
            Open Workspace
          </button>
          <button
            type="button"
            onClick={() => onNavigate("projects")}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-white hover:bg-[#F1F5F9] text-[#0F172A] border border-[#DCE3EE] transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <FolderGit2 className="w-3.5 h-3.5 text-[#475569]" />
            Projects
          </button>
          <button
            type="button"
            onClick={() => onNavigate("history")}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-white hover:bg-[#F1F5F9] text-[#475569] border border-[#DCE3EE] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <History className="w-3.5 h-3.5" />
            History
          </button>
          <button
            type="button"
            onClick={() => onNavigate("api")}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-white hover:bg-[#F1F5F9] text-[#475569] border border-[#DCE3EE] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Key className="w-3.5 h-3.5" />
            API
          </button>
          <button
            type="button"
            onClick={() => onNavigate("settings")}
            className="px-3 py-2 rounded-lg text-xs font-semibold bg-white hover:bg-[#F1F5F9] text-[#475569] border border-[#DCE3EE] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            title="Workspace Settings"
          >
            <Settings className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Metrics Strip */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {stats.map((s) => (
          <div
            key={s.id}
            className="p-4 rounded-xl bg-white border border-[#E2E8F0]"
          >
            <div className="text-xs font-medium text-[#64748B]">{s.title}</div>
            <div className="font-display text-2xl font-bold text-[#0F172A] tabular-nums mt-2">
              {s.value}
            </div>
            <div className="text-xs text-[#475569] mt-1">{s.change}</div>
          </div>
        ))}
      </div>

      {/* Charts & Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Code Health Trend Chart */}
        <div className="lg:col-span-8 p-6 rounded-2xl bg-white border border-[#E2E8F0]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <div>
              <h2 className="font-display text-base font-bold text-[#0F172A]">
                Code Health & Security Trend
              </h2>
              <p className="text-xs text-[#64748B]">
                30-day score trajectory across analyzed repositories
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
              <span className="text-[#1D4ED8] font-medium">
                — Code Health (91%)
              </span>
              <span className="text-[#15803D] font-medium">
                -- Security (96%)
              </span>
            </div>
          </div>

          <div className="h-56 w-full flex flex-col justify-end">
            <div className="relative h-44 w-full">
              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                <div className="border-b border-[#EEF2F7] w-full" />
                <div className="border-b border-[#EEF2F7] w-full" />
                <div className="border-b border-[#EEF2F7] w-full" />
                <div className="border-b border-[#EEF2F7] w-full" />
              </div>

              <svg
                className="w-full h-full overflow-visible"
                viewBox="0 0 600 160"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="cobaltArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1D4ED8" stopOpacity="0.16" />
                    <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <path
                  d="M 0,112 Q 100,96 200,82 T 400,44 T 600,20 L 600,160 L 0,160 Z"
                  fill="url(#cobaltArea)"
                />
                <path
                  d="M 0,112 Q 100,96 200,82 T 400,44 T 600,20"
                  fill="none"
                  stroke="#1D4ED8"
                  strokeWidth="2.75"
                  strokeLinecap="round"
                />
                <path
                  d="M 0,130 Q 120,108 220,72 T 420,34 T 600,16"
                  fill="none"
                  stroke="#15803D"
                  strokeWidth="2.25"
                  strokeDasharray="5 4"
                />
              </svg>
            </div>

            <div className="flex justify-between text-[11px] font-mono text-[#64748B] mt-3 pt-2 border-t border-[#EEF2F7] tabular-nums">
              <span>Aug 01</span>
              <span>Aug 07</span>
              <span>Aug 14</span>
              <span>Aug 21</span>
              <span>Aug 29</span>
            </div>
          </div>
        </div>

        {/* Issue Severity Distribution */}
        <div className="lg:col-span-4 p-6 rounded-2xl bg-white border border-[#E2E8F0] flex flex-col justify-between">
          <div>
            <h2 className="font-display text-base font-bold text-[#0F172A] mb-1">
              Issue Distribution
            </h2>
            <p className="text-xs text-[#64748B] mb-6">
              Active findings grouped by severity level
            </p>

            <div className="space-y-4 font-mono text-xs tabular-nums">
              {[
                { label: "Critical", count: "14 (6%)", pct: "6%", color: "bg-[#DC2626]", text: "text-[#B91C1C]" },
                { label: "High", count: "42 (18%)", pct: "18%", color: "bg-[#D97706]", text: "text-[#B45309]" },
                { label: "Medium", count: "95 (41%)", pct: "41%", color: "bg-[#1D4ED8]", text: "text-[#1D4ED8]" },
                { label: "Low", count: "80 (35%)", pct: "35%", color: "bg-[#64748B]", text: "text-[#475569]" },
              ].map((row) => (
                <div key={row.label}>
                  <div className="flex justify-between mb-1.5">
                    <span className={`font-semibold ${row.text}`}>{row.label}</span>
                    <span className="text-[#475569]">{row.count}</span>
                  </div>
                  <div className="w-full h-2 bg-[#EEF2F7] rounded-full overflow-hidden">
                    <div className={`h-full ${row.color} rounded-full`} style={{ width: row.pct }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate("workspace")}
            className="w-full mt-6 py-2.5 px-4 rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] border border-[#BFDBFE] text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            Review All 231 Findings
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Recommendations & Recent Analyses */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Prioritized Recommendations */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-white border border-[#E2E8F0]">
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="font-display text-base font-bold text-[#0F172A]">
              Prioritized Remediations
            </h2>
            <span className="text-xs text-[#64748B]">Highest impact first</span>
          </div>

          <div className="divide-y divide-[#EEF2F7]">
            {recommendations.map((rec) => (
              <button
                key={rec.id}
                type="button"
                onClick={rec.action}
                className="w-full py-3.5 first:pt-1 last:pb-1 text-left hover:bg-[#F8FAFC] -mx-2 px-2 rounded-lg transition-colors cursor-pointer group"
              >
                <div className="flex items-start justify-between gap-2 mb-1">
                  <span className="text-sm font-semibold text-[#0F172A] group-hover:text-[#1D4ED8] transition-colors">
                    {rec.title}
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#1D4ED8] shrink-0 mt-0.5" />
                </div>
                <div className="text-xs font-mono text-[#64748B]">{rec.target}</div>
                <div
                  className={`text-xs font-medium mt-1 ${
                    rec.severity === "critical" ? "text-[#B91C1C]" : "text-[#B45309]"
                  }`}
                >
                  {rec.impact}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Recent Analyses Table */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-white border border-[#E2E8F0]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-bold text-[#0F172A]">
              Recent Analyses
            </h2>
            <button
              type="button"
              onClick={() => onNavigate("history")}
              className="text-xs text-[#1D4ED8] hover:text-[#1E40AF] font-semibold cursor-pointer"
            >
              View Full History →
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[#64748B] font-medium">
                  <th className="pb-2.5">Project & File</th>
                  <th className="pb-2.5">Language</th>
                  <th className="pb-2.5 text-right">Health</th>
                  <th className="pb-2.5 text-right">Security</th>
                  <th className="pb-2.5 text-right">Scanned</th>
                  <th className="pb-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F7]">
                {recentAnalyses.map((row) => (
                  <tr key={row.id} className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="py-3">
                      <div className="font-semibold text-[#0F172A]">{row.project}</div>
                      <div className="text-[11px] font-mono text-[#64748B]">{row.file}</div>
                    </td>
                    <td className="py-3 text-[#475569]">{row.language}</td>
                    <td className="py-3 text-right font-mono tabular-nums">
                      <span
                        className={`font-semibold ${
                          row.score >= 90 ? "text-[#15803D]" : "text-[#B45309]"
                        }`}
                      >
                        {row.score}%
                      </span>
                    </td>
                    <td className="py-3 text-right font-mono tabular-nums">
                      <span
                        className={`font-semibold ${
                          row.security >= 90 ? "text-[#15803D]" : "text-[#B91C1C]"
                        }`}
                      >
                        {row.security}%
                      </span>
                    </td>
                    <td className="py-3 text-right text-[#64748B] font-mono tabular-nums">
                      {row.time}
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onOpenProject(row.projectId)}
                        className="px-3 py-1 rounded-md bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] font-semibold transition-colors cursor-pointer"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
