import React, { useState } from "react";
import { GitCompare } from "lucide-react";

export const HistoryView: React.FC = () => {
  const [selectedAnalysisA, setSelectedAnalysisA] = useState<string>("a1");
  const [selectedAnalysisB, setSelectedAnalysisB] = useState<string>("a2");

  const historyItems = [
    {
      id: "a1",
      project: "payment-service",
      file: "src/payment.ts",
      language: "TypeScript",
      timestamp: "Aug 29, 2026 08:15 AM",
      healthScore: 87,
      securityScore: 88,
      issuesCount: 14,
      criticals: 3,
      label: "Initial Legacy Audit",
    },
    {
      id: "a2",
      project: "payment-service",
      file: "src/payment.ts",
      language: "TypeScript",
      timestamp: "Aug 29, 2026 08:30 AM",
      healthScore: 96,
      securityScore: 98,
      issuesCount: 2,
      criticals: 0,
      label: "Post-Refactor Revival (Clean)",
    },
    {
      id: "a3",
      project: "auth-gateway-api",
      file: "gateway/auth.py",
      language: "Python",
      timestamp: "Aug 28, 2026 04:20 PM",
      healthScore: 74,
      securityScore: 68,
      issuesCount: 8,
      criticals: 2,
      label: "JWT Auth Audit",
    },
    {
      id: "a4",
      project: "distributed-crawler",
      file: "src/worker.ts",
      language: "TypeScript",
      timestamp: "Aug 27, 2026 11:00 AM",
      healthScore: 95,
      securityScore: 98,
      issuesCount: 1,
      criticals: 0,
      label: "Concurrency & Lock Review",
    },
  ];

  const itemA = historyItems.find((h) => h.id === selectedAnalysisA) || historyItems[0];
  const itemB = historyItems.find((h) => h.id === selectedAnalysisB) || historyItems[1];

  const healthDelta = itemB.healthScore - itemA.healthScore;
  const secDelta = itemB.securityScore - itemA.securityScore;
  const issuesDelta = itemB.issuesCount - itemA.issuesCount;
  const critDelta = itemB.criticals - itemA.criticals;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="pb-6 border-b border-[#242C35]">
        <p className="text-xs font-medium text-[#34D399] mb-1">
          Audit Trail · {historyItems.length} snapshots
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F3F6F9] tracking-tight">
          Analysis History & Version Comparison
        </h1>
        <p className="text-sm text-[#B4C0CC] mt-1">
          Track code-health evolution and compare side-by-side delta metrics across revisions.
        </p>
      </div>

      {/* Comparison Mode */}
      <div className="p-6 rounded-2xl bg-[#13171C] border border-[#242C35] space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GitCompare className="w-5 h-5 text-[#34D399]" />
            <h2 className="font-display text-base font-bold text-[#F3F6F9]">
              Delta Comparison Mode
            </h2>
          </div>
          <span className="text-xs font-mono text-[#7D8B99]">
            Baseline A → Target B
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="text-[#B4C0CC] font-medium block mb-1.5">
              Baseline (Analysis A)
            </label>
            <select
              value={selectedAnalysisA}
              onChange={(e) => setSelectedAnalysisA(e.target.value)}
              className="w-full p-2.5 rounded-lg bg-[#0B0E11] border border-[#242C35] text-[#F3F6F9] font-mono outline-none focus:border-[#10B981]"
            >
              {historyItems.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.project} — {h.label} ({h.timestamp})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[#B4C0CC] font-medium block mb-1.5">
              Comparison (Analysis B)
            </label>
            <select
              value={selectedAnalysisB}
              onChange={(e) => setSelectedAnalysisB(e.target.value)}
              className="w-full p-2.5 rounded-lg bg-[#0B0E11] border border-[#242C35] text-[#F3F6F9] font-mono outline-none focus:border-[#10B981]"
            >
              {historyItems.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.project} — {h.label} ({h.timestamp})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-4 border-t border-[#1E252D] font-mono tabular-nums">
          <div>
            <div className="text-xs font-sans text-[#7D8B99]">Code Health</div>
            <div className="text-xl font-bold text-[#F3F6F9] mt-1 flex items-center gap-2">
              {itemA.healthScore} → {itemB.healthScore}
              <span
                className={`text-xs font-semibold ${
                  healthDelta >= 0 ? "text-[#4ADE80]" : "text-[#F87171]"
                }`}
              >
                ({healthDelta >= 0 ? `+${healthDelta}` : healthDelta})
              </span>
            </div>
          </div>

          <div>
            <div className="text-xs font-sans text-[#7D8B99]">Security Posture</div>
            <div className="text-xl font-bold text-[#F3F6F9] mt-1 flex items-center gap-2">
              {itemA.securityScore}% → {itemB.securityScore}%
              <span
                className={`text-xs font-semibold ${
                  secDelta >= 0 ? "text-[#4ADE80]" : "text-[#F87171]"
                }`}
              >
                ({secDelta >= 0 ? `+${secDelta}%` : `${secDelta}%`})
              </span>
            </div>
          </div>

          <div>
            <div className="text-xs font-sans text-[#7D8B99]">Total Findings</div>
            <div className="text-xl font-bold text-[#F3F6F9] mt-1 flex items-center gap-2">
              {itemA.issuesCount} → {itemB.issuesCount}
              <span
                className={`text-xs font-semibold ${
                  issuesDelta <= 0 ? "text-[#4ADE80]" : "text-[#F87171]"
                }`}
              >
                ({issuesDelta <= 0 ? `${issuesDelta}` : `+${issuesDelta}`})
              </span>
            </div>
          </div>

          <div>
            <div className="text-xs font-sans text-[#7D8B99]">Critical Findings</div>
            <div className="text-xl font-bold text-[#F3F6F9] mt-1 flex items-center gap-2">
              <span className="text-[#F87171]">{itemA.criticals}</span> →{" "}
              <span className="text-[#4ADE80]">{itemB.criticals}</span>
              <span
                className={`text-xs font-semibold ${
                  critDelta <= 0 ? "text-[#4ADE80]" : "text-[#F87171]"
                }`}
              >
                ({critDelta <= 0 ? `${critDelta}` : `+${critDelta}`})
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* History Table */}
      <div className="p-6 rounded-2xl bg-[#13171C] border border-[#242C35] space-y-4">
        <h2 className="font-display text-base font-bold text-[#F3F6F9]">
          Historical Audits
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#242C35] text-[#7D8B99] font-medium">
                <th className="pb-3">Timestamp</th>
                <th className="pb-3">Project & File</th>
                <th className="pb-3 text-right">Health</th>
                <th className="pb-3 text-right">Security</th>
                <th className="pb-3 text-right">Findings</th>
                <th className="pb-3 text-right">Audit Label</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E252D]">
              {historyItems.map((item) => (
                <tr key={item.id} className="hover:bg-[#1A2026] transition-colors">
                  <td className="py-3.5 text-[#7D8B99] font-mono tabular-nums">
                    {item.timestamp}
                  </td>
                  <td className="py-3.5">
                    <div className="font-semibold text-[#F3F6F9]">{item.project}</div>
                    <div className="text-[11px] font-mono text-[#7D8B99]">{item.file}</div>
                  </td>
                  <td className="py-3.5 text-right font-mono font-semibold text-[#34D399] tabular-nums">
                    {item.healthScore} / 100
                  </td>
                  <td className="py-3.5 text-right font-mono font-semibold text-[#F3F6F9] tabular-nums">
                    {item.securityScore}%
                  </td>
                  <td className="py-3.5 text-right font-mono tabular-nums">
                    <span className="text-[#B4C0CC]">{item.issuesCount} total</span>
                    {item.criticals > 0 && (
                      <span className="ml-2 text-[#F87171] font-semibold">
                        ({item.criticals} critical)
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 text-right text-[#B4C0CC]">{item.label}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
