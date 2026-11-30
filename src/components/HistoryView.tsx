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
      <div className="pb-6 border-b border-[#E2E8F0]">
        <p className="text-xs font-medium text-[#1D4ED8] mb-1">
          Audit Trail · {historyItems.length} snapshots
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
          Analysis History & Version Comparison
        </h1>
        <p className="text-sm text-[#475569] mt-1">
          Track code-health evolution and compare side-by-side delta metrics across revisions.
        </p>
      </div>

      {/* Comparison Mode */}
      <div className="p-6 rounded-2xl bg-white border border-[#E2E8F0] space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GitCompare className="w-5 h-5 text-[#1D4ED8]" />
            <h2 className="font-display text-base font-bold text-[#0F172A]">
              Delta Comparison Mode
            </h2>
          </div>
          <span className="text-xs font-mono text-[#64748B]">
            Baseline A → Target B
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="text-[#475569] font-medium block mb-1.5">
              Baseline (Analysis A)
            </label>
            <select
              value={selectedAnalysisA}
              onChange={(e) => setSelectedAnalysisA(e.target.value)}
              className="w-full p-2.5 rounded-lg bg-[#F8FAFC] border border-[#DCE3EE] text-[#0F172A] font-mono outline-none focus:border-[#1D4ED8]"
            >
              {historyItems.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.project} — {h.label} ({h.timestamp})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[#475569] font-medium block mb-1.5">
              Comparison (Analysis B)
            </label>
            <select
              value={selectedAnalysisB}
              onChange={(e) => setSelectedAnalysisB(e.target.value)}
              className="w-full p-2.5 rounded-lg bg-[#F8FAFC] border border-[#DCE3EE] text-[#0F172A] font-mono outline-none focus:border-[#1D4ED8]"
            >
              {historyItems.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.project} — {h.label} ({h.timestamp})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-4 border-t border-[#EEF2F7] font-mono tabular-nums">
          <div>
            <div className="text-xs font-sans text-[#64748B]">Code Health</div>
            <div className="text-xl font-bold text-[#0F172A] mt-1 flex items-center gap-2">
              {itemA.healthScore} → {itemB.healthScore}
              <span
                className={`text-xs font-semibold ${
                  healthDelta >= 0 ? "text-[#15803D]" : "text-[#B91C1C]"
                }`}
              >
                ({healthDelta >= 0 ? `+${healthDelta}` : healthDelta})
              </span>
            </div>
          </div>

          <div>
            <div className="text-xs font-sans text-[#64748B]">Security Posture</div>
            <div className="text-xl font-bold text-[#0F172A] mt-1 flex items-center gap-2">
              {itemA.securityScore}% → {itemB.securityScore}%
              <span
                className={`text-xs font-semibold ${
                  secDelta >= 0 ? "text-[#15803D]" : "text-[#B91C1C]"
                }`}
              >
                ({secDelta >= 0 ? `+${secDelta}%` : `${secDelta}%`})
              </span>
            </div>
          </div>

          <div>
            <div className="text-xs font-sans text-[#64748B]">Total Findings</div>
            <div className="text-xl font-bold text-[#0F172A] mt-1 flex items-center gap-2">
              {itemA.issuesCount} → {itemB.issuesCount}
              <span
                className={`text-xs font-semibold ${
                  issuesDelta <= 0 ? "text-[#15803D]" : "text-[#B91C1C]"
                }`}
              >
                ({issuesDelta <= 0 ? `${issuesDelta}` : `+${issuesDelta}`})
              </span>
            </div>
          </div>

          <div>
            <div className="text-xs font-sans text-[#64748B]">Critical Findings</div>
            <div className="text-xl font-bold text-[#0F172A] mt-1 flex items-center gap-2">
              <span className="text-[#B91C1C]">{itemA.criticals}</span> →{" "}
              <span className="text-[#15803D]">{itemB.criticals}</span>
              <span
                className={`text-xs font-semibold ${
                  critDelta <= 0 ? "text-[#15803D]" : "text-[#B91C1C]"
                }`}
              >
                ({critDelta <= 0 ? `${critDelta}` : `+${critDelta}`})
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* History Table */}
      <div className="p-6 rounded-2xl bg-white border border-[#E2E8F0] space-y-4">
        <h2 className="font-display text-base font-bold text-[#0F172A]">
          Historical Audits
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-[#64748B] font-medium">
                <th className="pb-3">Timestamp</th>
                <th className="pb-3">Project & File</th>
                <th className="pb-3 text-right">Health</th>
                <th className="pb-3 text-right">Security</th>
                <th className="pb-3 text-right">Findings</th>
                <th className="pb-3 text-right">Audit Label</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F7]">
              {historyItems.map((item) => (
                <tr key={item.id} className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="py-3.5 text-[#64748B] font-mono tabular-nums">
                    {item.timestamp}
                  </td>
                  <td className="py-3.5">
                    <div className="font-semibold text-[#0F172A]">{item.project}</div>
                    <div className="text-[11px] font-mono text-[#64748B]">{item.file}</div>
                  </td>
                  <td className="py-3.5 text-right font-mono font-semibold text-[#1D4ED8] tabular-nums">
                    {item.healthScore} / 100
                  </td>
                  <td className="py-3.5 text-right font-mono font-semibold text-[#0F172A] tabular-nums">
                    {item.securityScore}%
                  </td>
                  <td className="py-3.5 text-right font-mono tabular-nums">
                    <span className="text-[#334155]">{item.issuesCount} total</span>
                    {item.criticals > 0 && (
                      <span className="ml-2 text-[#B91C1C] font-semibold">
                        ({item.criticals} critical)
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 text-right text-[#475569]">{item.label}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
