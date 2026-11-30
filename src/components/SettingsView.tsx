import React, { useState } from "react";
import { User, Shield, Sparkles, Save, Check } from "lucide-react";

export const SettingsView: React.FC = () => {
  const [userName, setUserName] = useState("Alex Rivers");
  const [userEmail, setUserEmail] = useState("alex.rivers@engineering.dev");
  const [aiModel, setAiModel] = useState("gemini-2.5-flash");
  const [thinkingBudget, setThinkingBudget] = useState("standard");
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex items-end justify-between pb-6 border-b border-[#E2E8F0]">
        <div>
          <p className="text-xs font-medium text-[#1D4ED8] mb-1">
            Preferences
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
            Workspace Settings
          </h1>
          <p className="text-sm text-[#475569] mt-1">
            Configure AI reasoning models, analysis sensitivity, and privacy controls.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="px-4 py-2 rounded-lg font-semibold text-xs bg-[#1D4ED8] hover:bg-[#1E40AF] text-white transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          {saved ? "Saved" : "Save Preferences"}
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="p-6 rounded-2xl bg-white border border-[#E2E8F0] space-y-4">
          <div className="flex items-center gap-2 font-display font-bold text-[#0F172A] text-base">
            <User className="w-4 h-4 text-[#1D4ED8]" />
            <h2>Engineer Profile</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FAFC] border border-[#DCE3EE] text-xs text-[#0F172A] outline-none focus:border-[#1D4ED8] focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                value={userEmail}
                onChange={(e) => setUserEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FAFC] border border-[#DCE3EE] text-xs text-[#0F172A] outline-none focus:border-[#1D4ED8] focus:bg-white"
              />
            </div>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-white border border-[#E2E8F0] space-y-4">
          <div className="flex items-center gap-2 font-display font-bold text-[#0F172A] text-base">
            <Sparkles className="w-4 h-4 text-[#1D4ED8]" />
            <h2>Reasoning Model & Depth</h2>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <label className="block font-medium text-[#475569] mb-1.5">
                Default Reasoning Model
              </label>
              <select
                value={aiModel}
                onChange={(e) => setAiModel(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FAFC] border border-[#DCE3EE] text-[#0F172A] outline-none focus:border-[#1D4ED8] font-mono"
              >
                <option value="gemini-2.5-flash">
                  Gemini 2.5 Flash (Low latency, balanced reasoning)
                </option>
                <option value="gemini-2.5-pro">
                  Gemini 2.5 Pro (Deep architectural reasoning & complex refactoring)
                </option>
              </select>
            </div>

            <div>
              <label className="block font-medium text-[#475569] mb-1.5">
                Analysis Depth
              </label>
              <div className="grid grid-cols-3 gap-3 text-xs">
                {[
                  { id: "low", label: "Fast", desc: "Quick AST checks" },
                  { id: "standard", label: "Standard", desc: "Balanced refactoring" },
                  { id: "deep", label: "Deep Audit", desc: "Comprehensive scan" },
                ].map((th) => (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() => setThinkingBudget(th.id)}
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      thinkingBudget === th.id
                        ? "bg-[#EFF6FF] border-[#1D4ED8] text-[#1E3A8A]"
                        : "bg-[#F8FAFC] border-[#DCE3EE] text-[#475569] hover:border-[#94A3B8]"
                    }`}
                  >
                    <div className="font-semibold text-[#0F172A]">{th.label}</div>
                    <div className="text-[11px] text-[#64748B] mt-0.5">{th.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-white border border-[#E2E8F0] space-y-4">
          <div className="flex items-center gap-2 font-display font-bold text-[#0F172A] text-base">
            <Shield className="w-4 h-4 text-[#1D4ED8]" />
            <h2>Security & Data Retention</h2>
          </div>

          <div className="divide-y divide-[#EEF2F7] text-xs">
            <label className="flex items-center justify-between py-3 cursor-pointer">
              <div>
                <div className="font-semibold text-[#0F172A]">Zero Code Retention</div>
                <div className="text-xs text-[#64748B] mt-0.5">
                  Never store raw repository code or secrets on persistent cloud disks.
                </div>
              </div>
              <input type="checkbox" defaultChecked className="w-4 h-4 accent-[#1D4ED8]" />
            </label>

            <label className="flex items-center justify-between py-3 cursor-pointer">
              <div>
                <div className="font-semibold text-[#0F172A]">OWASP Strict Mode</div>
                <div className="text-xs text-[#64748B] mt-0.5">
                  Flag potential CWE vulnerabilities even at low confidence levels.
                </div>
              </div>
              <input type="checkbox" defaultChecked className="w-4 h-4 accent-[#1D4ED8]" />
            </label>
          </div>
        </div>
      </form>
    </div>
  );
};
