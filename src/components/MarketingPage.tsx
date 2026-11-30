import React, { useState } from "react";
import {
  ArrowRight,
  Search,
  Shield,
  Wrench,
  FileCheck,
  Layers,
  Code2,
  Check,
  Terminal,
} from "lucide-react";
import { SUPPORTED_LANGUAGES } from "../data/sampleProjects";
import heroStudioImg from "../assets/images/hero_engineering_studio_1795934192110.jpg";
import archFeatureImg from "../assets/images/feature_code_architecture_1795934192179.jpg";
import precisionFeatureImg from "../assets/images/feature_refactor_precision_1795934191119.jpg";

interface MarketingPageProps {
  onStartAnalyzing: () => void;
  onExploreDemo: () => void;
  onNavigate: (view: string) => void;
  onOpenSearch: () => void;
}

const PREVIEW_FILES = [
  {
    id: "payment",
    label: "src/payment.ts",
    project: "payment-service",
    language: "TypeScript",
    issueSummary: "SQL interpolation on line 46 · Hardcoded Stripe key on line 26 · O(N²) lookup on line 60",
    beforeCode: `const customerQuery = \`SELECT * FROM customers WHERE id = '\${customerId}'\`;
const customer = await db.query(customerQuery);

const matchedAudits = recentTransactions.map((tx) => {
  const matchedUser = allUsers.find((u) => u.id == tx.userId);
  return { ...tx, userEmail: matchedUser?.email ?? 'unknown' };
});`,
    afterCode: `const customer = await db.query(
  'SELECT * FROM customers WHERE id = $1',
  [customerId]
);

const userEmailById = new Map(allUsers.map((u) => [u.id, u.email]));
const matchedAudits = recentTransactions.map((tx) => ({
  ...tx,
  userEmail: userEmailById.get(tx.userId) ?? 'unknown',
}));`,
    gain: "Eliminates CWE-89 injection and reduces audit reconciliation from O(N²) to O(N).",
  },
  {
    id: "auth",
    label: "gateway/auth.py",
    project: "auth-gateway-api",
    language: "Python",
    issueSummary: "Weak MD5 hash on line 9 · Static salt on line 5 · SQL concatenation on line 16",
    beforeCode: `SALT = "static_insecure_salt"

def hash_password(password: str) -> str:
    hasher = hashlib.md5()
    hasher.update((password + SALT).encode('utf-8'))
    return hasher.hexdigest()`,
    afterCode: `import bcrypt

def hash_password(password: str) -> str:
    salt = bcrypt.gensalt(rounds=12)
    return bcrypt.hashpw(password.encode('utf-8'), salt).decode('utf-8')`,
    gain: "Replaces cracked MD5 digest with adaptive salted bcrypt hashing (CWE-327 resolved).",
  },
];

export const MarketingPage: React.FC<MarketingPageProps> = ({
  onStartAnalyzing,
  onExploreDemo,
  onNavigate,
  onOpenSearch,
}) => {
  const [selectedPreviewId, setSelectedPreviewId] = useState<string>("payment");
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [archImgFailed, setArchImgFailed] = useState(false);
  const [precisionImgFailed, setPrecisionImgFailed] = useState(false);
  const [selectedPricingCycle, setSelectedPricingCycle] = useState<"monthly" | "annual">("annual");

  const activePreview =
    PREVIEW_FILES.find((f) => f.id === selectedPreviewId) || PREVIEW_FILES[0];

  return (
    <div className="w-full bg-[#F6F8FB] text-[#0F172A]">
      {/* ----------------------------------------------------
          1. HERO SECTION — SPLIT ARCHITECTURAL EDITORIAL
      ---------------------------------------------------- */}
      <section className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Proposition Column */}
            <div className="lg:col-span-5 flex flex-col justify-center">
              <p className="text-xs font-medium text-[#1D4ED8] tracking-wide mb-4">
                Static Analysis · Security Auditing · Automated Refactoring
              </p>

              <h1 className="font-display text-[clamp(2.25rem,4vw,3.6rem)] font-bold tracking-tight text-[#0F172A] leading-[1.08] mb-6">
                Ship cleaner, safer code without slowing down delivery.
              </h1>

              <p className="text-base text-[#475569] leading-relaxed mb-8 max-w-xl">
                AI Code Reviver inspects multi-file repositories for hidden bugs, OWASP vulnerabilities, and quadratic bottlenecks, then generates review-ready refactors and unit tests in one workspace.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onStartAnalyzing}
                  className="px-6 py-3 rounded-lg font-semibold text-sm bg-[#1D4ED8] hover:bg-[#1E40AF] text-white transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
                >
                  Open Code Workspace
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={onExploreDemo}
                  className="px-5 py-3 rounded-lg font-semibold text-sm bg-[#F6F8FB] hover:bg-[#EEF2F7] text-[#0F172A] border border-[#DCE3EE] transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                >
                  View Health Dashboard
                </button>
              </div>

              <div className="mt-8 pt-6 border-t border-[#EEF2F7] flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#64748B]">
                <span>17+ languages supported</span>
                <span aria-hidden="true">·</span>
                <span>Zero code retention</span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onOpenSearch}
                  className="text-[#1D4ED8] hover:underline font-medium inline-flex items-center gap-1 cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5" />
                  Try global code search (⌘K)
                </button>
              </div>
            </div>

            {/* Right Dominant 16:9 Studio Hero Visual */}
            <div className="lg:col-span-7 flex">
              <div className="relative w-full min-h-[300px] lg:min-h-[460px] rounded-2xl overflow-hidden border border-[#DCE3EE] bg-gradient-to-br from-[#EFF6FF] via-[#F8FAFC] to-[#E2E8F0]">
                {!heroImgFailed ? (
                  <img
                    src={heroStudioImg}
                    alt="Sunlit modern software engineering studio with minimalist oak desk and code topology display"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-10 text-center">
                    <Code2 className="w-12 h-12 text-[#1D4ED8] mb-3" />
                    <p className="font-display text-lg font-bold text-[#0F172A]">
                      AI Code Reviver Studio
                    </p>
                    <p className="text-xs text-[#475569] mt-1">
                      Architectural code-health inspection workspace
                    </p>
                  </div>
                )}

                {/* Measured scrim caption at bottom-left */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0F172A]/85 via-[#0F172A]/45 to-transparent p-6 pt-16 text-white">
                  <p className="text-xs font-mono text-white/80">
                    payment-service / src/payment.ts · 3 critical risks resolved in 1.4s
                  </p>
                  <p className="text-sm font-medium text-white mt-1">
                    Unified static AST inspection, side-by-side refactoring diffs, and live repository search.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Full-width 4-column quantified metrics strip below hero split */}
          <div className="mt-12 pt-10 border-t border-[#E2E8F0] grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <div className="font-display text-3xl font-bold text-[#0F172A] tabular-nums">
                17+
              </div>
              <div className="text-sm font-medium text-[#0F172A] mt-1">
                Languages parsed
              </div>
              <div className="text-xs text-[#64748B] mt-0.5">
                TypeScript, Python, Go, Rust, Java, SQL, and more
              </div>
            </div>
            <div>
              <div className="font-display text-3xl font-bold text-[#0F172A] tabular-nums">
                9 presets
              </div>
              <div className="text-sm font-medium text-[#0F172A] mt-1">
                Automated refactorings
              </div>
              <div className="text-xs text-[#64748B] mt-0.5">
                From O(1) indexing to clean architecture extraction
              </div>
            </div>
            <div>
              <div className="font-display text-3xl font-bold text-[#0F172A] tabular-nums">
                OWASP Top 10
              </div>
              <div className="text-sm font-medium text-[#0F172A] mt-1">
                Built-in security audit
              </div>
              <div className="text-xs text-[#64748B] mt-0.5">
                CWE-89 injection, credential leaks, weak cryptography
              </div>
            </div>
            <div>
              <div className="font-display text-3xl font-bold text-[#0F172A] tabular-nums">
                &lt; 2s
              </div>
              <div className="text-sm font-medium text-[#0F172A] mt-1">
                Global codebase search
              </div>
              <div className="text-xs text-[#64748B] mt-0.5">
                Jump to exact file, line, and column across all projects
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------
          2. CORE CAPABILITIES — ASYMMETRIC EDITORIAL BENTO
      ---------------------------------------------------- */}
      <section className="py-20 lg:py-28 border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-14">
            <p className="text-xs font-medium text-[#1D4ED8] mb-3">
              Engineering Capabilities
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] mb-4">
              Every stage of code review and remediation in one place.
            </h2>
            <p className="text-base text-[#475569] leading-relaxed">
              Move directly from static vulnerability detection to clean, verified diffs without juggling disconnected linters, scanners, and test scripts.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Marquee Visual Card 1 (7 cols) */}
            <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden flex flex-col">
              <div className="p-7 pb-5">
                <p className="text-xs font-mono text-[#64748B] mb-2">
                  01. Security & Architecture
                </p>
                <h3 className="font-display text-2xl font-bold text-[#0F172A] mb-2">
                  Map service boundaries and eliminate critical CWE risks
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed max-w-xl">
                  Inspect how client layers, API gateways, authentication services, and relational stores interact—and catch SQL interpolation or leaked tokens before deployment.
                </p>
              </div>
              <div className="mt-auto px-7 pb-7">
                <div className="aspect-[16/9] rounded-xl overflow-hidden border border-[#E2E8F0] bg-[#EEF2F7]">
                  {!archImgFailed ? (
                    <img
                      src={archFeatureImg}
                      alt="Isometric architectural illustration of modular frosted glass and cobalt computing blocks"
                      referrerPolicy="no-referrer"
                      onError={() => setArchImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#475569] text-sm">
                      Modular Service Topology Visual
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Marquee Visual Card 2 (5 cols) */}
            <div className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden flex flex-col">
              <div className="p-7 pb-5">
                <p className="text-xs font-mono text-[#64748B] mb-2">
                  02. Precision Refactoring
                </p>
                <h3 className="font-display text-2xl font-bold text-[#0F172A] mb-2">
                  Targeted diffs with measurable complexity gains
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  Replace nested O(N²) loops with constant-time maps, extract clean helpers, and roll back cleanly with built-in version snapshots.
                </p>
              </div>
              <div className="mt-auto px-7 pb-7">
                <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#E2E8F0] bg-[#EEF2F7]">
                  {!precisionImgFailed ? (
                    <img
                      src={precisionFeatureImg}
                      alt="Precision anodized engineering drafting instruments with cobalt prism light on architectural grid paper"
                      referrerPolicy="no-referrer"
                      onError={() => setPrecisionImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#475569] text-sm">
                      Precision Refactoring Studio
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Secondary Capability List Row (clean typographic cards) */}
            <div className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-2xl p-7 flex flex-col justify-between">
              <div>
                <p className="text-xs font-mono text-[#64748B] mb-2">
                  03. Automated Testing
                </p>
                <h3 className="font-display text-lg font-bold text-[#0F172A] mb-2">
                  Generate unit & boundary test suites
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  Synthesize Vitest, Jest, or Pytest suites covering null inputs, authentication edge cases, and regression checks alongside your refactored code.
                </p>
              </div>
              <button
                type="button"
                onClick={onStartAnalyzing}
                className="mt-6 text-xs font-semibold text-[#1D4ED8] hover:text-[#1E40AF] inline-flex items-center gap-1.5 cursor-pointer self-start"
              >
                Try test generator <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-2xl p-7 flex flex-col justify-between">
              <div>
                <p className="text-xs font-mono text-[#64748B] mb-2">
                  04. Global Code Search
                </p>
                <h3 className="font-display text-lg font-bold text-[#0F172A] mb-2">
                  Search snippets across every project
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  Press ⌘K anywhere to run case-sensitive or regex search across all active repositories, preview surrounding lines, and jump straight to the editor line.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenSearch}
                className="mt-6 text-xs font-semibold text-[#1D4ED8] hover:text-[#1E40AF] inline-flex items-center gap-1.5 cursor-pointer self-start"
              >
                Open global search <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-2xl p-7 flex flex-col justify-between">
              <div>
                <p className="text-xs font-mono text-[#64748B] mb-2">
                  05. Developer REST API
                </p>
                <h3 className="font-display text-lg font-bold text-[#0F172A] mb-2">
                  Integrate into CI/CD pipelines
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  Invoke analysis, security scanning, and automated refactoring programmatically through typed JSON endpoints and interactive sandbox requests.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate("api")}
                className="mt-6 text-xs font-semibold text-[#1D4ED8] hover:text-[#1E40AF] inline-flex items-center gap-1.5 cursor-pointer self-start"
              >
                Explore API sandbox <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------
          3. INTERACTIVE BEFORE / AFTER CODE PROOF SECTION
      ---------------------------------------------------- */}
      <section className="py-20 lg:py-24 bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#1D4ED8] mb-3">
                Concrete Remediation Examples
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A]">
                See how vulnerable legacy code becomes production-ready.
              </h2>
            </div>

            {/* Interactive File Segmented Control */}
            <div className="inline-flex items-center p-1 bg-[#EEF2F7] rounded-lg border border-[#DCE3EE] self-start">
              {PREVIEW_FILES.map((file) => (
                <button
                  key={file.id}
                  type="button"
                  onClick={() => setSelectedPreviewId(file.id)}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-mono font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    selectedPreviewId === file.id
                      ? "bg-white text-[#0F172A] shadow-xs font-semibold"
                      : "text-[#475569] hover:text-[#0F172A]"
                  }`}
                >
                  {file.label}
                </button>
              ))}
            </div>
          </div>

          <div className="border border-[#E2E8F0] rounded-2xl overflow-hidden bg-[#F6F8FB]">
            {/* File Metadata Bar */}
            <div className="px-6 py-4 bg-white border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-2 font-mono text-[#0F172A] font-medium">
                <Terminal className="w-4 h-4 text-[#1D4ED8]" />
                <span>
                  {activePreview.project} / {activePreview.label}
                </span>
                <span className="text-[#94A3B8]">·</span>
                <span className="text-[#64748B]">{activePreview.language}</span>
              </div>
              <div className="text-[#B91C1C] font-medium">
                {activePreview.issueSummary}
              </div>
            </div>

            {/* Side-by-side Code Comparison */}
            <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[#E2E8F0]">
              <div className="p-6 bg-[#FFFDFD]">
                <div className="text-xs font-semibold text-[#B91C1C] mb-3">
                  Before — Flagged Source
                </div>
                <pre className="font-mono text-xs text-[#334155] leading-relaxed overflow-x-auto bg-[#FEF2F2]/60 border border-[#FECACA] rounded-xl p-4">
                  {activePreview.beforeCode}
                </pre>
              </div>
              <div className="p-6 bg-[#FCFFFD]">
                <div className="text-xs font-semibold text-[#15803D] mb-3">
                  After — Revived Output
                </div>
                <pre className="font-mono text-xs text-[#0F172A] leading-relaxed overflow-x-auto bg-[#F0FDF4]/70 border border-[#BBF7D0] rounded-xl p-4">
                  {activePreview.afterCode}
                </pre>
              </div>
            </div>

            {/* Verified Outcome Strip */}
            <div className="px-6 py-4 bg-white border-t border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-sm text-[#334155] font-medium">
                Outcome: {activePreview.gain}
              </p>
              <button
                type="button"
                onClick={onStartAnalyzing}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] hover:bg-[#1E40AF] text-white transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
              >
                Inspect This File Live
              </button>
            </div>
          </div>

          {/* Supported Languages Quiet Strip */}
          <div className="mt-14 pt-10 border-t border-[#E2E8F0]">
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-6">
              <h3 className="font-display text-lg font-bold text-[#0F172A]">
                Supported Languages
              </h3>
              <span className="text-xs text-[#64748B]">
                Multi-language AST and static security rule coverage
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-x-6 gap-y-3 text-xs">
              {SUPPORTED_LANGUAGES.slice(0, 12).map((lang) => (
                <div
                  key={lang.id}
                  className="flex items-center justify-between py-2 border-b border-[#EEF2F7]"
                >
                  <span className="font-medium text-[#0F172A]">{lang.name}</span>
                  <span className="font-mono text-[#64748B]">{lang.ext}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------
          4. PRICING PLANS
      ---------------------------------------------------- */}
      <section className="py-20 lg:py-24 bg-[#F6F8FB] border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-xl">
              <p className="text-xs font-medium text-[#1D4ED8] mb-3">
                Transparent Plans
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A]">
                Start free on personal codebases, scale across engineering orgs.
              </h2>
            </div>

            <div className="inline-flex items-center p-1 rounded-lg bg-[#E9EEF5] border border-[#DCE3EE] self-start">
              <button
                type="button"
                onClick={() => setSelectedPricingCycle("monthly")}
                className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  selectedPricingCycle === "monthly"
                    ? "bg-white text-[#0F172A] shadow-xs"
                    : "text-[#475569] hover:text-[#0F172A]"
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setSelectedPricingCycle("annual")}
                className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  selectedPricingCycle === "annual"
                    ? "bg-white text-[#0F172A] shadow-xs"
                    : "text-[#475569] hover:text-[#0F172A]"
                }`}
              >
                Annual (Save 20%)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Community */}
            <div className="p-8 rounded-2xl bg-white border border-[#E2E8F0] flex flex-col justify-between">
              <div>
                <div className="text-xs font-medium text-[#64748B] mb-2">
                  For individual developers
                </div>
                <h3 className="font-display text-xl font-bold text-[#0F172A] mb-3">
                  Community
                </h3>
                <div className="font-display text-4xl font-bold text-[#0F172A] tabular-nums mb-1">
                  $0
                </div>
                <p className="text-xs text-[#64748B] mb-6">
                  Free forever for personal repositories
                </p>
                <ul className="space-y-3 text-sm text-[#334155]">
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                    <span>Up to 100 static & AI analyses per month</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                    <span>Multi-file IDE workspace & global search</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                    <span>OWASP Top 10 rule scanner</span>
                  </li>
                </ul>
              </div>
              <button
                type="button"
                onClick={onStartAnalyzing}
                className="w-full mt-8 py-2.5 px-4 rounded-lg font-semibold text-sm bg-[#F6F8FB] hover:bg-[#EEF2F7] text-[#0F172A] border border-[#DCE3EE] transition-colors cursor-pointer"
              >
                Start Free Workspace
              </button>
            </div>

            {/* Pro */}
            <div className="p-8 rounded-2xl bg-white border-2 border-[#1D4ED8] flex flex-col justify-between">
              <div>
                <div className="text-xs font-semibold text-[#1D4ED8] mb-2">
                  Most popular · For shipping engineers
                </div>
                <h3 className="font-display text-xl font-bold text-[#0F172A] mb-3">
                  Pro Engineer
                </h3>
                <div className="font-display text-4xl font-bold text-[#0F172A] tabular-nums mb-1">
                  {selectedPricingCycle === "annual" ? "$19" : "$24"}
                  <span className="text-sm font-sans font-normal text-[#64748B]">
                    {" "}
                    / month
                  </span>
                </div>
                <p className="text-xs text-[#64748B] mb-6">
                  Billed {selectedPricingCycle === "annual" ? "annually" : "monthly"}
                </p>
                <ul className="space-y-3 text-sm text-[#334155]">
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                    <span>Unlimited repository analyses & refactors</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                    <span>Automated unit & edge-case test generation</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                    <span>Interactive architecture topology maps</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                    <span>Programmatic REST API key access</span>
                  </li>
                </ul>
              </div>
              <button
                type="button"
                onClick={onStartAnalyzing}
                className="w-full mt-8 py-2.5 px-4 rounded-lg font-semibold text-sm bg-[#1D4ED8] hover:bg-[#1E40AF] text-white transition-colors cursor-pointer"
              >
                Launch Pro Workspace
              </button>
            </div>

            {/* Enterprise */}
            <div className="p-8 rounded-2xl bg-white border border-[#E2E8F0] flex flex-col justify-between">
              <div>
                <div className="text-xs font-medium text-[#64748B] mb-2">
                  For scaling organizations
                </div>
                <h3 className="font-display text-xl font-bold text-[#0F172A] mb-3">
                  Enterprise Team
                </h3>
                <div className="font-display text-4xl font-bold text-[#0F172A] tabular-nums mb-1">
                  {selectedPricingCycle === "annual" ? "$49" : "$59"}
                  <span className="text-sm font-sans font-normal text-[#64748B]">
                    {" "}
                    / seat / mo
                  </span>
                </div>
                <p className="text-xs text-[#64748B] mb-6">
                  Centralized policies and zero-retention compliance
                </p>
                <ul className="space-y-3 text-sm text-[#334155]">
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                    <span>Everything in Pro Engineer</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                    <span>Historical delta audits & immutable logs</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                    <span>Custom OWASP & enterprise rule profiles</span>
                  </li>
                </ul>
              </div>
              <button
                type="button"
                onClick={() => onNavigate("api")}
                className="w-full mt-8 py-2.5 px-4 rounded-lg font-semibold text-sm bg-[#F6F8FB] hover:bg-[#EEF2F7] text-[#0F172A] border border-[#DCE3EE] transition-colors cursor-pointer"
              >
                Explore Developer API
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------
          5. QUIET EDITORIAL FOOTER
      ---------------------------------------------------- */}
      <footer className="bg-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="font-display text-base font-bold text-[#0F172A]">
              AI Code Reviver
            </div>
            <p className="text-xs text-[#64748B] mt-1">
              Static analysis, security remediation, and refactoring workspace.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#475569]">
            <button type="button" onClick={() => onNavigate("dashboard")} className="hover:text-[#1D4ED8] cursor-pointer">
              Dashboard
            </button>
            <button type="button" onClick={() => onNavigate("projects")} className="hover:text-[#1D4ED8] cursor-pointer">
              Projects
            </button>
            <button type="button" onClick={() => onNavigate("workspace")} className="hover:text-[#1D4ED8] cursor-pointer">
              Workspace
            </button>
            <button type="button" onClick={() => onNavigate("architecture")} className="hover:text-[#1D4ED8] cursor-pointer">
              Architecture
            </button>
            <button type="button" onClick={() => onNavigate("history")} className="hover:text-[#1D4ED8] cursor-pointer">
              History
            </button>
            <button type="button" onClick={() => onNavigate("api")} className="hover:text-[#1D4ED8] cursor-pointer">
              Developer API
            </button>
            <button type="button" onClick={() => onNavigate("settings")} className="hover:text-[#1D4ED8] cursor-pointer">
              Settings
            </button>
          </div>

          <div className="text-xs text-[#94A3B8]">
            © {new Date().getFullYear()} AI Code Reviver
          </div>
        </div>
      </footer>
    </div>
  );
};
